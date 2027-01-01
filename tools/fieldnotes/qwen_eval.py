"""Optional Qwen comparison for synthetic calibration only.
Run with a *local* licensed Qwen3 Q4_K_M file, using the pinned snapshot.
Generates predictions only for the exact public challenge file. No real data.
"""
import argparse, sys, time, hashlib, json, csv, random
from pathlib import Path
from collections import Counter
h=Path(__file__).resolve().parent
repo="Qwen/Qwen3-8B-GGUF"
rev="7c41481f57cb95916b40956ab2f0b139b296d974"
digest="d98cdcbd03e17ce47681435b5150e34c1417f50b5c0019dd560e4882c5745785"
SEED=20270101
labels=dict(term='釐清字眼所指的層次、名稱或步驟',source='分開本人、師長、書本或同門所說的話',
            change='核實更正、口誤或收回舊說',case='追問適用的條件、例外或換例後有何變化',
            gesture='口述沒有交代指向、動作或位置',open='一般學藝回憶或不足以選其他項，開放提問')
def hashfile(p):
    with p.open('rb')as f:return hashlib.file_digest(f,'sha256').hexdigest()
def records(shift):
    alphabet='ABCDEF'
    order=list(labels.items())
    order=order[shift:]+order[:shift]
    options='\n'.join(k+' '+txt for k,(_,txt)in zip(alphabet,order))
    system='你是田野訪談助手。只閱讀一段獨立虛構教學片段，選最值得優先追問的一項。明顯口誤先核正，手勢不清先問動作。不要以外部命理知識判斷，只輸出一個大寫英文字母。\n'+options
    rows=list(csv.DictReader((h/'holdout.tsv').open(),delimiter='\t'))
    assert len(rows)==72 and set(Counter(r['action']for r in rows).values())=={12}
    random.Random(SEED).shuffle(rows)
    for row in rows:
        p=f"<|im_start|>system\n{system}<|im_end|>\n<|im_start|>user\n{row['utterance']}<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n"
        yield row['id'],p,{ch:k for ch,(k,_)in zip(alphabet,order)}
def run(model_path,dest,shift):
    import llama_cpp
    assert hashfile(model_path)==digest
    ctx=llama_cpp.Llama(model_path=str(model_path),n_ctx=512,n_threads=3,n_threads_batch=3,n_batch=256,seed=SEED,verbose=False)
    pred=dest/('qwen-%d.jsonl'%shift)
    assert not pred.exists()
    start=time.monotonic()
    with pred.open('x',encoding='utf8') as f:
        for j,(case,p,lookup) in enumerate(records(shift),1):
            ids=ctx.tokenize(p.encode(),add_bos=False,special=True)
            assert len(ids)<505
            # One constrained discrete choice, not free text. Never ask for reasoning.
            grammar=llama_cpp.LlamaGrammar.from_string('root ::= [A-F]',verbose=False)
            r=ctx.create_completion(prompt=ids, temperature=0,seed=SEED,max_tokens=1,grammar=grammar,echo=False)
            letter=r['choices'][0]['text'].strip()
            f.write(json.dumps(dict(id=case,prompt_sha256=hashlib.sha256(p.encode()).hexdigest(),tokens=len(ids),letter=letter,prediction=lookup.get(letter,'invalid')))+'\n')
            f.flush()
            if j%12==0: print(shift,j,round(time.monotonic()-start,2),flush=True)
    info=dict(source=repo,rev=rev,model_sha256=digest,holdout_sha256=hashfile(h/'holdout.tsv'),version=llama_cpp.__version__,seed=SEED,threads=3,seconds=round(time.monotonic()-start,3))
    (dest/f'qwen-{shift}.json').write_text(json.dumps(info,indent=2)+'\n')
def verify(dest,shift):
    pred=dest/f'qwen-{shift}.jsonl'
    info=json.loads((dest/f'qwen-{shift}.json').read_text())
    assert info['model_sha256']==digest and info['holdout_sha256']==hashfile(h/'holdout.tsv')
    lines=[json.loads(s)for s in pred.read_text().splitlines()]
    for out,(case,p,lookup)in zip(lines,records(shift),strict=True):
        assert out['id']==case and out['prompt_sha256']==hashlib.sha256(p.encode()).hexdigest()
        assert out['prediction']==lookup.get(out['letter'],'invalid')
    print('Verified',len(lines),'predictions, order',shift)
if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--model',type=Path,help='Generate new results with this local GGUF. Omit for verification only.')
    ap.add_argument('--out',type=Path,default=h/'results')
    ap.add_argument('--order',type=int,choices=[0,3],default=0)
    args=ap.parse_args()
    if args.model:
        args.out.mkdir(exist_ok=True,parents=True)
        run(args.model,args.out,args.order)
    verify(args.out,args.order)
