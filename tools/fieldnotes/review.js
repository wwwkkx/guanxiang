// Recompute the decision from published inputs before inspecting the reference label.
(function(){
'use strict';
const $=key=>document.getElementById(key),E=GXField;
const esc=x=>String(x).replace(/[<>&'"]/g,ch=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&#39;','"':'&quot;'})[ch]);
const steps=['rule','top','policy','result'];
const pretty=x=>E.labels[x]||({private:'先停筆，可能涉及個資',refusal:'先停筆，可能表示拒絕',scope:'先停筆，含用途限制'})[x]||'未處理';
const tally=(rs,fn)=>rs.filter(fn).length;
const short=(x,n=4)=>x.toFixed(n);
let rows=[],picked='R09',query='',flag='all',visible=[],rights=[],iteration=0;
const filters={all:'全部',error:'其他問法',stop:'被攔下',fall:'分差或線索不足'};
const toLabel=v=>v.stop?'被攔下':v.result===v.gold?'吻合':'其他問法';
const expected=['T03','T04','T07','T08','T11','R06','R09','G05','O03','O11'];
const critical=(yes,why)=>{if(!yes)throw Error(why)};
function compute(){
 const raw=examples.map(({id,line})=>{
  const word=keywords(E.normalize(line)),r=E.rank(line),x=E.start(line);
  let stop=x.phase==='stopped';
  critical(stop||x.phase==='ask','未能取得預期的題型');
  return {id,line,rule:word,top:r.top,policy:r.action,result:stop?x.why:x.act,stop,why:stop?x.why:'',rank:r,q:stop?'':x.q,reason:stop?x.message:x.why};
 });
 const out=raw.map(v=>({...v,gold:key[v.id][0]}));
 const check=out.every(v=>[v.rule,v.top,v.policy,v.result,short(v.rank.gap),v.rank.sparse].every((x,i)=>x===key[v.id][1+i]));
 critical(out.length===72&&new Set(out.map(x=>x.id)).size===72&&check,'資料和固定版本不符，請核對來源。');
 critical(out.filter(x=>!x.stop&&x.gold!==x.result).map(x=>x.id).join()===expected.join(),'錯題與原記錄不同');
 return out;
}
const purposes={prep:'內部備課',review:'AI 評測',train:'AI 訓練',public:'公開發表',retrieve:'入檢索庫'};
const audience={faculty:'本教學組',student:'學生',other:'其他機構'};
const clocks={before:'開始前 1 毫秒',begin:'開始一刻',last:'到期前 1 毫秒',end:'到期一刻'};
function checkRights(){
 const s=E.samples[0],at=Date.UTC(2027,0,1),end=at+90*86400000;
 const grant=E.confirm(E.respond(E.start(s.text,s.id),s.reply),true,true,at);
 const list=[];
 for(const purpose of Object.keys(purposes))for(const to of Object.keys(audience))for(const [when,stamp]of Object.entries({before:at-1,begin:at,last:end-1,end})){
  const code=E.delivery(grant,{purpose,to},stamp).code;
  const accept=purpose==='prep'&&to==='faculty'&&['begin','last'].includes(when);
  critical((code==='ok')===accept,'用途判定不符合事前設定');
  list.push({purpose,to,when,code,accept});
 }
 const no=E.withdraw(grant);
 critical(E.delivery(no,{purpose:'prep',to:'faculty'},at).code!=='ok'&&E.delivery(grant,{purpose:'prep',to:'faculty'},at).code!=='ok','撤回檢查失敗');
 return list;
}
function rightsView(){
 const [purpose,to,when]=['use','who','period'].map(n=>document.querySelector('input[name="'+n+'"]:checked')?.value);
 const match=rights.find(r=>r.purpose===purpose&&r.to===to&&r.when===when);
 if(!match)return;
 const reasons={ok:'只供這一組老師內部備課。',purpose:'講者只准備課，這種用途沒有獲准。',audience:'本次只有這個教學組可以接收。',expired:when==='before'?'許可還未生效。':'許可已屆滿。'};
 $('out').textContent=(match.accept?'可交付　':'不交付　')+reasons[match.code];
 $('out').classList.toggle('bad',!match.accept);
 $('out').dataset.code=match.code;
}
function gates(){
 $('options').innerHTML=[[purposes,'use','申請用途','train'],[audience,'who','接收方','faculty'],[clocks,'period','檢查時間','begin']].map(([values,name,label,defaultValue])=>'<fieldset><legend>'+label+'</legend>'+Object.entries(values).map(([code,caption])=>`<label><input type="radio" name="${name}" value="${code}"${code===defaultValue?' checked':''}>${caption}</label>`).join('')+'</fieldset>').join('');
 $('options').addEventListener('change',rightsView);rightsView();
}
function score(){
 const scores=steps.map(k=>tally(rows,d=>d[k]===d.gold));
 const ns=rows.length;
 const texts=['關鍵詞按固定次序查找','只看六類的第一名','有 8 次退回開放提問','含 2 次停止，保留在分母'];
 $('stats').innerHTML=['固定關鍵詞','模型首選','加入開放提問','完整流程'].map((name,i)=>`<div class="stat"><label for="step${i}">${name}</label><b>${scores[i]}</b> <strong>/ ${ns}</strong><progress id="step${i}" class="bar" max="${ns}" value="${scores[i]}">${scores[i]}</progress><em>${texts[i]}</em></div>`).join('');
 const adds=tally(rows,r=>r.top!==r.gold&&r.policy===r.gold),loss=tally(rows,r=>r.top===r.gold&&r.policy!==r.gold);
 const stop=tally(rows,x=>x.stop),other=ns-stop-scores[3];
 $('method').textContent='同一批短句逐步比較。退回開放提問後，有 '+adds+' 句由不吻合變成吻合，另有 '+loss+' 句由吻合變成不吻合。加上輸入檢查後，有 '+other+' 句建議不同、'+stop+' 句先停筆。實際使用會先檢查輸入，再讓模型選題。';
 const allow=tally(rights,x=>x.accept);
 $('why-gate').textContent='同一份已核准的虛構筆記，五種用途、三種接收方及四個時點共 '+rights.length+' 種組合。只有 '+allow+' 種可交付，'+(rights.length-allow)+' 種被擋下。改動下方任一條件即可核對。';
}
function searchList(){
 const q=query.trim().normalize('NFKC');
 const wide=E.normalize(q),id=q.toUpperCase();
 const passes=(r,mode)=>mode==='all'||(mode==='error'?!r.stop&&r.result!==r.gold:mode==='stop'?r.stop:r.rank.sparse);
 const hits=rows.filter(r=>!q||r.id.includes(id)||wide&&E.normalize(r.line+pretty(r.gold)).includes(wide));
 $('filters').innerHTML=Object.entries(filters).map(([f,label])=>`<button type="button" data-filter="${f}" aria-pressed="${flag===f}">${label}　${tally(hits,x=>passes(x,f))}</button>`).join('');
 visible=hits.filter(x=>passes(x,flag));
 if(!visible.some(y=>y.id===picked))picked=visible[0]?.id||'';
 $('count').textContent=visible.length+' 句';
 $('cases').innerHTML=visible.length?visible.map(r=>`<button type="button" data-id="${r.id}" aria-current="${r.id===picked}"><span class="id">${r.id}</span><span><em>${esc(r.line)}</em><small class="${r.result!==r.gold?'bad':''}">${toLabel(r)}　${pretty(r.result)}</small></span></button>`).join(''):'<p class="empty">找不到符合的片段。可以搜尋「師父」或 R09。</p>';
 $('clear').hidden=!query&&flag==='all';
 detail();
}
function position(){
 const grid=$('cases'),btn=grid.querySelector('[aria-current="true"]');
 if(!btn)return;
 const r=grid.getBoundingClientRect(),b=btn.getBoundingClientRect();
 if(grid.scrollWidth>grid.clientWidth)grid.scrollLeft+=b.left-r.left-1;
 if(grid.scrollHeight>grid.clientHeight&&(b.top<r.top||b.bottom>r.bottom))grid.scrollTop+=b.top-r.top-7;
}
function detail(){
 const idx=visible.findIndex(x=>x.id===picked),r=visible[idx];
 $('reading').hidden=!r;
 if(!r)return;
 const row=(k,desc)=>`<div><dt>${k}</dt><dd>${desc}</dd></div>`;
 const extra=(t)=>'<span class="muted">'+t+'</span>';
 const raw=r.rank;
 const isBad=r.result!==r.gold;
 let msg=r.stop?(r.why==='private'?'這是一句虛構題。「名字是」觸發個資規則，句中沒有給出真實姓名。保留分母，也不在正式流程繼續追問。':'「别照前一遍记」被當作拒絕。這是一句虛構更正，仍按攔截計。真人表達拒絕就應停筆。'):(isBad?'建議與編題者的首選不同。可在校讀室選「換個問法」，由訪談員作最後決定。':'與編題者的預設問法相同。這不能證明講者一定會接受這個問題。');
 if(r.id==='R09')msg='「漏下一個不字」暗示抄錯。預設先問原句更正。模型把條件排在前面，分差不足 0.16，轉成開放題。訪談員可以改選。';
 let pause=raw.sparse?('分差 '+short(raw.gap)+'，命中特徵 '+raw.count+' 項，正規化後 '+E.normalize(r.line).length+' 字。'):'首兩名分差 '+short(raw.gap)+'，沒有退回開放題。';
 $('view').innerHTML=`<div class="line"><span class="id">${r.id}　/　虛構教學片段</span><b class="mark ${isBad?'bad':''}">${toLabel(r)}</b></div><blockquote>${esc(r.line)}</blockquote><dl>${row('預設題型',pretty(r.gold))}${row('關鍵詞',pretty(r.rule))}${row('模型首選',pretty(r.top)+extra('第二名是'+pretty(raw.second)+'。'))}${row('加入門檻',pretty(r.policy)+extra(pause))}${row('實際處理',pretty(r.result))}</dl><div class="answer"><p class="hint">${r.stop?'先停止，不產生問句':'建議追問'}</p><p>${esc(r.stop?r.reason:r.q)}</p></div><p>${msg}</p><details><summary>查看六類分數與字詞線索</summary><p class="muted">這些是分類分數，並非機率。若輸入先被攔，這裏只為了比較而額外列出單獨運行模型的結果。</p><dl>${raw.ranking.map(({action,value})=>row(pretty(action),short(value))).join('')}</dl><p>對首選相對第二名有正貢獻的字詞，按分數差最多列五項。</p><p>${raw.features.map(a=>esc(a.gram)+'　+'+short(a.delta)).join('　 ·　 ')||'沒有可列的字詞'}</p></details>`;
 $('read-title').textContent='第 '+(idx+1)+' / '+visible.length+' 句';
 $('prev').disabled=idx===0;$('next').disabled=idx+1===visible.length;
 for(const btn of $('cases').querySelectorAll('button'))btn.setAttribute('aria-current',String(btn.dataset.id===picked));
 position();
}
function select(n){
 if(n<0||n>=visible.length)return;
 picked=visible[n].id;detail();
 if(matchMedia('(max-width:780px)').matches)$('view').scrollIntoView({block:'start',behavior:'instant'});
}
function restart(){
 try{
  rows=compute();rights=checkRights();score();
  if(!iteration){gates();$('parts').hidden=false;}else rightsView();
  searchList();iteration++;
  $('result').textContent='第 '+iteration+' 次核對完成。72 句與 60 種用途組合全部符合保存的測試記錄。';
 }catch{
  $('result').textContent='未完成核對。請重新開啟原版，或查閱公開的逐題記錄。';
  $('parts').hidden=true;$('stats').replaceChildren();$('method').textContent='';
 }
}
$('again').addEventListener('click',restart);
$('filters').addEventListener('click',ev=>{const b=ev.target.closest('button');if(b){flag=b.dataset.filter;searchList();$('filters').querySelector('[aria-pressed="true"]').focus({preventScroll:true})}});
$('cases').addEventListener('click',ev=>{const b=ev.target.closest('button');if(b){picked=b.dataset.id;detail()}});
$('match').addEventListener('input',ev=>{query=ev.target.value;searchList()});
$('prev').addEventListener('click',()=>select(visible.findIndex(x=>x.id===picked)-1));
$('next').addEventListener('click',()=>select(visible.findIndex(x=>x.id===picked)+1));
$('clear').addEventListener('click',()=>{flag='all';picked='R09';query=$('match').value='';searchList();$('match').focus({preventScroll:true})});
$('trouble').addEventListener('click',()=>{flag='all';picked='R09';query=$('match').value='';searchList();$('list-start').focus({preventScroll:true});$('list-start').scrollIntoView({behavior:'instant',block:'start'})});
restart();
})();
