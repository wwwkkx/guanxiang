"""Build a small interface-only script conversion table; never convert citations."""
from pathlib import Path
import json, re
from opencc import OpenCC
w=Path(__file__).resolve().parents[2]/'web/dist'
cc=OpenCC('t2s')
text=''.join(p.read_text()for p in [w/'field.html',*[w/'fieldnotes'/f for f in ['desk.js','agent.js','samples.js']]])
pairs={c:cc.convert(c)for c in sorted(set(re.findall('[\u3400-\u9fff]',text)))if cc.convert(c)!=c}
(w/'fieldnotes/copy.js').write_text('// Interface character forms only. Quotations keep the original script.\nwindow.GXFieldCopy=Object.freeze('+json.dumps(pairs,ensure_ascii=False,separators=(',',':'))+');\n')
