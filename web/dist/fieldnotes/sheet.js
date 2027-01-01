/* The downloaded teaching sheet is an inert, self-contained two-page HTML
 * document. The caller must re-evaluate permission immediately before calling.
 */
(function(scope){
  'use strict';
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function sheet(r) {
    if(r?.type!=='gx.practice.prep.v1'||r.status!=='FICTIONAL_EXERCISE_ONLY')throw Error('Unexpected record');
    const [open,ask,reply]=r.sequence.map(row=>esc(row.text));
    const more=r.sequence.length>3;
    const second=more?`<h2>Q2　再問一句</h2><p>${esc(r.sequence[3].text)}</p><h2>C　講者補充</h2><blockquote>${esc(r.sequence[4].text)}</blockquote>`:'';
    const dense=more||r.sequence.reduce((n,x)=>n+x.text.length,0)>300;
    const limit=esc(new Date(r.until).toISOString().replace('T',' ').slice(0,19));
    const foot=`<footer>${esc(r.scope)}<br>演練期限至 ${limit}（UTC，以核准記錄時刻為準）。撤回時請停止使用並刪除副本。</footer>`;
    const header=n=>`<header><b>觀象</b>　口述校讀室<span>虛構案例　修訂 ${esc(r.revision)}　${n} / 2</span></header>`;
    const ref=r.comparator;
    const example=ref?`<h2>對照工具的輸出</h2>
      <table><thead><tr><th>鐘表時</th><th>時柱</th><th>本格</th><th>主格</th></tr></thead>
      <tbody>${ref.rows.map(v=>`<tr><td>${esc(v.time)}</td><td>${esc(v.hour)}</td><td>${esc(v.base)}</td><td>${esc(v.main)}</td></tr>`).join('')}</tbody></table>
      <small>固定公開示例　${esc(ref.day)}（${esc(ref.zone)}）　${esc(ref.same)}<br>依照 ${esc(ref.version)}，僅作換例提示。此表沒有記錄講者的規則。${ref.conflict?'講者和例盤用詞有別，核稿時已保留兩說。':''}</small>`:'';
    return `<!doctype html><html lang="zh-HK"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
    <title>觀象　教學備課演練</title><style>
    *{box-sizing:border-box}body{background:#e9e7e0;margin:0;padding:24px;font:17px/1.72 system-ui,"Noto Sans CJK TC",sans-serif;color:#202728}
    article{background:white;max-width:760px;min-height:900px;margin:0 auto 24px;padding:48px;display:flex;flex-direction:column;gap:12px}
    header{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px;border-bottom:1px solid #b4b5ae;padding:0 0 18px;margin-bottom:8px;color:#744923}
    header span{margin-left:auto;font-size:14px}header b{font-size:22px}h1,h2,blockquote,p{margin:0}h1,blockquote,header b{font-family:"Noto Serif CJK TC","Songti TC","STSong",serif}
    h1{font-size:1.8rem;line-height:1.42}h2{margin-top:.8rem;color:#135343;font-size:1.08rem}blockquote{font-size:1.22rem;white-space:pre-line;overflow-wrap:anywhere}
    p{overflow-wrap:anywhere}.worksheet{margin-top:4px}.worksheet div{border-bottom:1px solid #ddd9cf;min-height:2.3em}
    table{width:100%;border-collapse:collapse;text-align:left}
    th,td{padding:5px 0;border-bottom:1px solid #c5c5c5}small,footer{font-size:.88rem;color:#505b5a}
    footer{border-top:1px solid #b4b5ae;padding-top:12px;margin-top:auto} .extra{padding:8px 0 20px}
    @media(max-width:630px){body{padding:0}article{padding:24px;min-height:auto}h1{font-size:1.55rem}blockquote{font-size:1.1rem}}
    @page{size:A4;margin:17mm 18mm}
    @media print{body{padding:0;background:white;font-size:11.5pt;line-height:1.55}article{padding:0;min-height:250mm;max-width:none;gap:6px;margin:0;break-after:page}
    article:last-child{break-after:auto}blockquote{font-size:12.5pt;white-space:normal}h1{font-size:21pt}h2{font-size:12pt}footer,small{font-size:9.5pt}header{padding-bottom:10px}}
    @media print{body.dense article:first-child{gap:4px;font-size:10pt;line-height:1.33}body.dense article:first-child blockquote{font-size:10.5pt;line-height:1.45}
      body.dense article:first-child h2{font-size:10.5pt;margin-top:.25rem}body.dense .extra{padding:0}
      article{break-inside:avoid}blockquote,p{line-break:anywhere}}
    </style><body class="${dense?'dense':''}"><article>${header(1)}
    <h1>先聽原話，再讀追答</h1>
    <h2>A　講者原話</h2><blockquote>${open}</blockquote>
    <h2>Q　訪談提問</h2><p>${ask}</p>
    <h2>B　講者追答</h2><blockquote>${reply}</blockquote>${second}
    <h2>備課練習</h2><p>${esc(r.task)}</p>
    ${dense?'':'<section class="worksheet"><h2>我的筆記</h2><small>請用 A 和 B 的原句，指出教學中需要多問的一步。</small><div></div><div></div><div></div></section>'}
    ${foot}</article>
    <article>${header(2)}<h1>核對教學筆記</h1>
    <h2>整理提示（編寫的教學文字）</h2><p>${esc(r.reminder)}</p>
    ${example}
    <h2>尚未交代</h2><p>${esc(r.gap)}</p>
    <h2>給備課老師</h2><p class="extra">逐句標出原話 A、追答 B${more?' 或補充 C':''} 的依據。標不出的部分留待下一次追問。記下說話者、用詞和講授次序，保留異說。不要用本練習推論個人命運。</p>
    <section class="worksheet"><h2>下一次想問講者的話</h2><div></div><div></div></section>
    ${foot}</article></body></html>`;
  }
  const api={sheet,esc};
  if(typeof module==='object'&&module.exports)module.exports=api;else scope.GXFieldOutput=api;
})(globalThis);
