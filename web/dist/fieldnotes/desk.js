/* Browser controller. No account, network client, microphone, clipboard reader
 * or durable storage. User-entered text is escaped and stays in this tab.
 */
(function(){
  'use strict';
  const E=window.GXField;
  const divergent='甲寅時我都寫偏財格做主格。乙卯時我寫偏財格做主格。呢一班我先用同一個詞。';
  const {sheet,esc}=window.GXFieldOutput;
  const q=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
  const root=document.documentElement,panel=q('#panel'),modal=q('#drawer'),body=q('#drawer-body');
  const langButton=q('[data-do=lang]'),themeButton=q('[data-do=theme]');
  const strokes={
    pen:'M16 3 21 8 9 20 3 21 4 15Z M14 5 19 10 M4 16 8 20',
    ask:'M5 4H19Q21 4 21 6V15Q21 17 18 17H11L5 21V17Q3 17 3 15V6Q3 4 5 4Z M7 9H17 M7 13H13',
    closed:'M5 10H19V21H5Z M8 10V7a4 4 0 1 1 8 0v3 M12 14v3',
    read:'M6 3H18A2 2 0 0 1 20 5V20H6A2 2 0 0 1 4 18V5A2 2 0 0 1 6 3Z M4 17Q4 15 6 15H20 M8 7H15 M8 11H12',
    print:'M12 3V14M7 10 12 15 17 10 M4 15V20H20V15',
    cancel:'M5 5 19 19M5 19 19 5',
    check:'M4 12 9 17 20 6',
    replay:'M4 5v6h6M4 11a8.5 8.5 0 1 1 1 6',
    day:'M12 2V4M12 20v2M2 12h2m16 0h2M5 5 6.4 6.4M17.6 17.6 19 19M5 19 6.4 17.6M17.6 6.4 19 5 M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12Z',
    night:'M21 14A9.2 9.2 0 1 1 10 3A8.4 8.4 0 0 0 21 14Z',
    triage:'M3 6H13M17 6H21M3 12H6M10 12H21M3 18H14M18 18H21 M15 4a2 2 0 1 1-.01 0M8 10a2 2 0 1 1-.01 0M16 16a2 2 0 1 1-.01 0',
    stop:'M8 3H16L21 8V16L16 21H8L3 16V8Z M8 12H16',
    stack:'M12 3 22 8 12 13 2 8Z M2 12 12 17 22 12 M2 16 12 21 22 16'
  };
  function icon(name,size=18){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${strokes[name]}"/></svg>`;}
  const bt=(cmd,title,cls='text',image='',extra='')=>`<button type="button" data-do="${cmd}" class="${cls}" ${extra}>${image?icon(image):''}${title}</button>`;
  let frame,selected,drawerMode,choice='',facets,lang='hk',snack,backTo,selectionBeforeDialog;
  const originals=new WeakMap();
  const tr=s=>lang==='hk'?s:[...s].map(c=>window.GXFieldCopy[c]||c).join('');
  function translate(el) {
    // Only translate editorial UI. Do not silently rewrite a source or an answer.
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
      const node=walker.currentNode;
      if(node.parentElement.closest('textarea,script,style,[data-verbatim]'))continue;
      if(!originals.has(node))originals.set(node,node.data);
      const v=tr(originals.get(node));
      if(v!==node.data)node.data=v;
    }
    for(const item of el.querySelectorAll('[aria-label]:not([data-verbatim])')){
      const attr=item.getAttributeNode('aria-label');
      if(!originals.has(attr))originals.set(attr,attr.value);
      attr.value=tr(originals.get(attr));
    }
  }
  function say(message,visible=true) {
    q('#announce').textContent=tr(message);
    if(!visible)return;
    clearTimeout(snack);
    q('#toast').textContent=tr(message); q('#toast').hidden=false;
    snack=setTimeout(()=>{q('#toast').hidden=true;},3100);
  }
  function changeTheme(theme){
    root.dataset.theme=theme;
    const dark=theme==='dark';
    themeButton.innerHTML=icon(dark?'day':'night',20);
    themeButton.setAttribute('aria-label',tr(dark?'切換日間模式':'切換夜間模式'));
    document.querySelector('meta[name=theme-color]').setAttribute('content',dark?'#0a0e16':'#f5f2eb');
  }
  function setLang(l) {
    lang=l; root.lang=l==='hk'?'zh-HK':'zh-Hans';
    langButton.textContent=l==='hk'?'简体':'繁體';
    langButton.setAttribute('aria-label',l==='hk'?'简体，切換至簡體中文':'繁體，切换至繁体中文');
    document.title=tr('口述校讀室 · 觀象 Guanxiang');
    translate(document.body);
    changeTheme(root.dataset.theme);
  }
  function openDialog(title,html,mode) {
    if(!modal.open){backTo=document.activeElement;selectionBeforeDialog=frame;}
    drawerMode=mode; q('#drawer-name').textContent=title;body.innerHTML=html;
    translate(modal);
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
    const field=body.querySelector('textarea');
    if(field&&innerWidth>750)field.focus({preventScroll:true});
  }
  function closeDialog(restore=true){
    if(modal.open)modal.close();
    body.replaceChildren();
    drawerMode='';choice='';
    if(restore&&backTo?.isConnected&&selectionBeforeDialog===frame)backTo.focus({preventScroll:true});
    backTo=null;selectionBeforeDialog=null;
  }
  function buttonCard(act) {
    return bt('act-'+act,`${E.labels[act]}<small data-verbatim>${esc(E.question(act,frame.text,frame.evidence))}</small>`,'opt','',`aria-pressed="${act===frame.act}"`);
  }
  function excerpt(s,hit) {
    if(!hit||!s.includes(hit))return esc(s);
    const n=s.indexOf(hit);
    return esc(s.slice(0,n))+'<mark>'+esc(hit)+'</mark>'+esc(s.slice(n+hit.length));
  }
  function annotated(s,items) {
    const marks=[...items.qualifiers,...items.words,...items.sources].sort((x,y)=>x.from-y.from||y.to-x.to);
    let next=0,out='',n=0;
    for(const m of marks){
      if(m.from<next||n>=5)continue;
      out+=esc(s.slice(next,m.from))+'<mark>'+esc(s.slice(m.from,m.to))+'</mark>';
      next=m.to; n++;
    }
    return out+esc(s.slice(next));
  }
  function request() { return {purpose:facets.purpose,to:facets.to}; }
  function clock(){return facets.period==='future'&&frame?.consent?frame.consent.until:Date.now();}
  const getCode=()=>E.permit(frame,request(),clock());
  const verdict={
    ok:'模擬准用。限本教學組本期備課，最長 90 天。',
    purpose:'用途超出範圍。這次只同意內部備課，另作他用須分開洽談。',
    audience:'接收方不同。另一間學堂或學生都不能沿用這次同意。',
    expired:'使用期已過。停止交付，請接收方按約刪除，延長須再核准。',
    version:'稿件版本不符。請講者重新核對修訂稿及用途。',
    stopped:'已停止處理。',withdrawn:'已撤回，不再交付。',hold:'答案待澄清。',unapproved:'須先核實原意和本次用途。'
  };
  function periodLabel(stamp) {
    const d=new Date(stamp+28800000);
    return d.toISOString().slice(0,10)+' '+d.toISOString().slice(11,16);
  }
  function sceneBtns(){
    q('#cases').innerHTML=E.samples.map(c=>bt('scene-'+c.id,c.name,'scene','',`aria-pressed="${selected===c.id}"`)).join('');
    const nav=q('#cases');
    translate(nav);
  }
  function panelShell(html,kind='') {return `<section class="spread ${kind}" aria-label="訪談校讀">${html}</section>`;}
  // Keep the illustration node for the life of this tab. Recreating an img
  // on each reset can require another fetch after a browser cache eviction.
  // This node never contains any of the speaker's text.
  const plate=document.createElement('figure');
  plate.className='plate';
  plate.innerHTML='<img alt="一隻手指向紙上的一行，訪談者在錄音機旁提筆記下" src="fieldnotes/teaching.jpg" width="1254" height="1254"><figcaption>虛構訪談練習　人物為插畫</figcaption>';
  function pickup(){
    const f=frame,s=E.samples.find(x=>x.id===f.sample);
    const sourceLabel=s?s.dialect+'原話':'自擬原話';
    const hit=s?.key||f.evidence.qualifiers[0]?.text||f.evidence.words[0]?.text;
    const hasNext=s&&s.target===f.act;
    const text=`<div class="sheet">
      <div class="meta"><b>${icon('ask',19)} ${sourceLabel}</b>${bt('edit','改寫原句','text','pen')}</div>
      <blockquote class="quote ${f.text.length>57?'long':''}" data-verbatim>${excerpt(f.text,hit)}</blockquote>
      <p class="note">${esc(s?.hazard||f.why)}</p>
      <section class="machine" aria-label="建議的追問">
        <div class="meta"><b>${icon('stack')} ${f.manual?'自選追問':'智能體建議'}　${E.labels[f.act]}</b>${bt('choose','換個問法','text','triage')}</div>
        <h2 data-verbatim>${esc(f.q)}</h2>
        <p class="fine">${hasNext?'下一步會展開預先編寫的講者回答。':'請自擬回答，智能體不會替講者發言。'}</p>
        <div class="actions">${hasNext?bt('answer','讀取模擬追答','strong','read')+bt('type','自擬追答','text'):bt('type','填寫虛構追答','strong','pen')+bt('reset','返回範例','text')}${s?'':bt('withdraw','停止並清除','text danger')}</div>
      </section></div>`;
    return panelShell(text);
  }
  function contrast(p) {
    if(!p)return '';
    const diff=p.alignment.find(v=>v.result==='different');
    const alignment=diff
      ?'講者在'+diff.hour+'時說「'+diff.cited+'」，與例盤的主格用字不同。請保留兩說，交由講者核稿。'
      :p.alignment.every(v=>v.result==='same')
        ?'兩處主格用字與追答一致。例盤只作提問線索。'
        :'有用詞未能逐句配對。請對照追答再問，勿替講者補寫。';
    const rows=p.rows.map(r=>`<tr><td>${esc(r.time)}</td><td>${r.hour}</td><td${p.changed.includes('base')?' data-change':''}>${r.base}</td><td${p.changed.includes('main')?' data-change':''}>${r.main}</td></tr>`).join('');
    return `<section class="lookup" aria-label="觀象的對照資料">
      <table><thead><tr><th>例盤時刻</th><th>時柱</th><th>本格</th><th>主格</th></tr></thead><tbody>${rows}</tbody></table>
      <p data-verbatim class="fine ${diff?'warn':''}">${esc(alignment)}</p>
      ${bt('pairs','查閱 12 個時辰','text lit','read')}</section>`;
  }
  function transcript() {
    const f=frame;
    return `<section class="sheet transcript">
      <div class="meta"><b>${icon('ask')} 虛構問答</b><span>第 ${f.rev} 版</span></div>
      <dl>
        <dt><span>A</span>講者原話</dt>
        <dd class="source-body" data-verbatim>${annotated(f.text,f.evidence)}</dd>
        <dt><span>Q</span>${f.manual?'訪談者選問':'智能體提問'}</dt>
        <dd class="q-body" data-verbatim>${esc(f.q)}</dd>
        <dt><span>B</span>${f.fixed?'講者追答（預寫）':'講者追答（自擬）'}</dt>
        <dd class="source-body" data-verbatim>${annotated(f.answer,f.answerEvidence)}</dd>
        ${f.supplement?`<dt><span>Q2</span>第二次提問</dt>
          <dd class="q-body" data-verbatim>${esc(f.supplement.question)}</dd>
          <dt><span>C</span>講者補充（自擬）</dt>
          <dd class="source-body" data-verbatim>${annotated(f.supplement.text,f.supplement.marks)}</dd>`:''}
      </dl>
      <div class="actions">${bt('revise','修訂追答','text lit','pen')}${bt('renew','重問一次','text','replay')}</div>
    </section>`;
  }
  function review(){
    const f=frame;
    if(f.phase==='hold'){
      return panelShell(transcript()+`<section class="sheet"><div class="meta"><b>${icon('stop')} 答覆待核</b></div>
        <h2 class="compact-title">先留白，再向講者核實</h2><p class="note">回答仍有不確定之處，或只是重複原話。暫不生成可放行的備課稿。</p>
        <blockquote class="extract" data-verbatim>${esc(f.cue)}</blockquote>
        <div class="actions">${bt('revise','補充答覆','strong','pen')}${bt('withdraw','停止並清除','text danger')}</div></section>`,'ledger');
    }
    const heading=f.fixed?({first:'先寫本格，後定主格',lineage:'同一門課，兩種教法',correction:'講者更正了先後次序',hands:'把手指的落點寫清楚'})[f.sample]:'核對原話與追答';
    return panelShell(transcript()+`<section class="sheet">
      <div class="meta"><span class="mini-title">${icon('read')} 備課草稿</span><span>等待講者核對</span></div>
      <h2 class="compact-title">${heading}</h2>
      <p class="note">${esc(f.note)}</p>
      ${contrast(f.pair)}
      ${!f.pair?`<p><b>備課練習</b>　${esc(f.task)}</p>`:''}
      <p class="fine">${esc(f.gap)}</p>
      <div class="actions">${bt('check','模擬講者核稿','strong','check')}${f.supplement?'':bt('more','再問一句','text lit')}${bt('withdraw','停止','text danger')}</div>
     </section>`,'ledger');
  }
  function selector(label,id,opts){
    return `<label>${label}<select id="${id}">${Object.entries(opts).map(([key,title])=>`<option value="${key}"${facets[id]===key?' selected':''}>${title}</option>`).join('')}</select></label>`;
  }
  function authorize() {
    const f=frame, code=getCode();
    return panelShell(transcript()+`<section class="sheet">
      <div class="meta"><span class="mini-title">${icon('closed')} 用途審核</span><span>虛構授權演練</span></div>
      <h2 class="compact-title">誰可以使用這兩頁？</h2>
      <p class="fine">第 ${f.rev} 版只限本組備課。試選「AI 訓練」，看看結果。</p>
      <div class="permit">${selector('申請用途','purpose',{prep:'內部備課',review:'AI 評測',train:'AI 訓練',public:'公開發表',retrieve:'入檢索庫'})}
        ${selector('接收方','to',{faculty:'本教學組',student:'學生',other:'其他機構'})}</div>
      <label class="check"><input type="checkbox" id="future" ${facets.period==='future'?'checked':''}><span>模擬超出 90 天期限</span></label>
      <p class="fine">限期至 ${periodLabel(f.consent.until)}（香港時間）</p>
      <p class="decision ${code==='ok'?'yes':'no'}" id="gate" role="status">${verdict[code]}</p>
      <div class="actions">${bt('preview','預覽備課頁','strong','read',code==='ok'?'':'disabled')}${bt('download','下載兩頁','text lit','',code==='ok'?'':'disabled')}${bt('json','核准記錄','text','',code==='ok'?'':'disabled')}${bt('withdraw','撤回授權','text danger')}</div>
    </section>`,'ledger');
  }
  function refreshGate(){
    const code=getCode();
    q('#gate').className='decision '+(code==='ok'?'yes':'no');
    q('#gate').textContent=tr(verdict[code]);
    for(const el of document.querySelectorAll('[data-do=preview],[data-do=download],[data-do=json]'))el.disabled=code!=='ok';
    if(code!=='ok'&&drawerMode==='preview'){closeDialog();say(verdict[code]);}

  }
  function stopped() {
    const f=frame,revoked=f.phase==='withdrawn';
    const wording=revoked?'這次練習已清除原句和追答，不能再從這次校讀下載。':f.message;
    return `<section class="blank"><div class="meta"><b>${icon('stop')} ${revoked?'已停止使用':'此段已攔下'}</b></div>
      <h2>${revoked?(f.neededRecall?'本次授權已撤回':'已結束這次練習'):'先尊重講者的界線'}</h2>
      <p class="note">${esc(wording)}</p>
      ${revoked&&f.neededRecall?'<p class="note">本機無法追回已下載的副本。請通知接收方停止使用並刪除副本，記下通知、回覆與尚未處理的例外。</p>':''}
      ${!revoked&&selected==='limit'?'<p class="note">預寫練習中，講者明確表示「唔好記低」。這時應停筆，毋須再問原因。</p>':''}
      <div class="actions">${bt('reset','重新練習','strong','replay')}${bt('new','另擬片段','text')}</div>
    </section>`;
  }
  function paint(move=false) {
    sceneBtns();
    const flag=frame.phase;
    panel.innerHTML=flag==='ask'?pickup():flag==='ready'?authorize():['review','hold'].includes(flag)?review():stopped();
    if(flag==='ask')panel.firstElementChild.prepend(plate);
    translate(panel);
    const msg={ask:'已選出追問',review:'追答已加入，請核稿',hold:'追答需要再核實',ready:'已完成模擬核稿，請檢查用途',withdrawn:'已停止使用',stopped:'已停止校讀'};
    say(msg[flag],false);
    if(move){
      panel.focus({preventScroll:true});
      const box=panel.getBoundingClientRect();
      if(box.top<0||box.bottom>innerHeight-25)panel.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  function setFrame(v,move=true) {
    if(frame?.phase==='ready'&&frame!==v)E.withdraw(frame);
    frame=v;
    facets={purpose:'prep',to:'faculty',period:'now'};
    if(modal.open)closeDialog(false);
    q('#toast').hidden=true;
    paint(move);
  }
  function pick(id,move=true) {
    const sample=E.samples.find(s=>s.id===id);
    if(!sample)return;
    selected=id;
    setFrame(E.start(sample.text,id),move);
  }
  function editor(kind) {
    const source=['edit','new'].includes(kind);
    const editing=kind==='revise'||kind==='edit';
    const supplementary=kind==='more';
    const title={edit:'改寫原句',new:'自擬虛構片段',type:'填寫虛構追答',revise:'修訂這段追答',more:'再向講者核實'}[kind];
    openDialog(title,`
      <p>只供虛構演練。請勿輸入真實姓名、出生時刻、聯絡方式或未獲准分享的教法。</p>
      ${source?'':`<blockquote data-verbatim class="extract">${esc(supplementary?frame.cue:frame.q)}</blockquote>`}
      ${supplementary?`<p class="fine">第二次問答另記為 Q2 和 C。兩段回答合計最多 240 字。請勿把問句混入講者回答。</p>`:''}
      <label for="entry" class="entry">${source?'講者原話':supplementary?'講者補充':'講者追答'}</label>
      <textarea id="entry" rows="4" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="none" aria-describedby="hint chars" data-verbatim></textarea>
      <div class="row"><span id="chars" class="fine"></span>${kind==='new'?bt('fill','試填一段','text lit'):frame.sample==='first'&&!supplementary&&!source?bt('variant','試填不同教法','text lit'):''}</div>
      <label class="check"><input type="checkbox" id="fiction"><span>我只使用自擬內容，沒有帶入真人資料。</span></label>
      ${kind==='revise'&&frame.supplement?'<p class="fine warn">修訂首段回答後會移除第二次問答，請重新提問。</p>':''}
      ${['ready','review'].includes(frame.phase)?'<p class="fine m-top">儲存後會取消舊版確認。若觸發停止條件，本次問答會清除。</p>':''}
      <p class="hint" id="hint" aria-live="polite"></p>
      <div class="actions">${bt('apply',source?'請智能體校讀':'核對追答','strong','read')}${bt('close','取消')}</div>
    `,kind);
    const text=q('#entry');
    text.value=editing?(source?frame.text:frame.answer):'';
    textCount();
  }
  function textCount(){
    const n=[...combinedText()].length;
    q('#chars').textContent=n+' / 240 '+tr('字');
    q('#hint').textContent=n>240?tr('請縮短至 240 字以內。'):'';
  }
  function combinedText() {
    const t=q('#entry').value.trim();
    if(drawerMode!=='more')return t;
    return frame.answer+t;
  }
  function applyEntry() {
    const mode=drawerMode;
    const check=q('#fiction');
    if(!check.checked){q('#hint').textContent=tr('請先確認這是虛構內容。');check.focus();return;}
    const value=combinedText(),last=q('#entry').value.trim();
    const reason=E.inspect(last)||([...value].length>240?'size':'');
    if(['size','blank'].includes(reason)){
      q('#hint').textContent=tr(E.stopCopy[reason]);q('#entry').focus();return;
    }
    if(mode==='new'||mode==='edit'){
      selected=null;
      setFrame(E.start(value));
    } else if(mode==='type') setFrame(E.respond(frame,value));
    else if(mode==='more')setFrame(E.supplement(frame,last));
    else setFrame(E.revise(frame,value));
  }
  function authorizeDialog() {
    const f=frame;
    openDialog('講者回看第 '+f.rev+' 版',`
       <p class="fine">模擬核稿，不具簽署或真實授權效力。</p>
       <h3>講者原話和追答</h3>
       <p class="extract" data-verbatim>${esc(f.text)}</p>
       <p class="fine" data-verbatim>${esc(f.q)}</p>
       <p class="extract" data-verbatim>${esc(f.answer)}</p>
       ${f.supplement?`<p class="fine" data-verbatim>${esc(f.supplement.question)}</p><p class="extract" data-verbatim>${esc(f.supplement.text)}</p>`:''}
       <h3>備課頁怎樣寫</h3>
       <p>${esc(f.note)}</p><p>${esc(f.task)}</p>
       <p class="fine">${esc(f.gap)}</p>
       ${f.pair?'<p class="fine">例盤只供對照。核對後教師仍可保留自己的說法。</p>':''}
       ${f.pair?.conflict?'<label class="check warn"><input type="checkbox" id="difference"><span>講者的用詞與觀象例盤有別。已分開核對，不以例盤改寫原話。</span></label>':''}
       <label class="check"><input type="checkbox" id="meaning"><span>模擬講者已核對原話、追答和這一版的備課內容。</span></label>
       <label class="check"><input type="checkbox" id="scope"><span>只供本教學組在本期內部備課，最長 90 天。禁止公開、轉授、檢索入庫、AI 評測和訓練。</span></label>
       <p class="fine m-top">真人試點另需確認身份、報酬、錄音許可、資料保存安排及書面放行。講者可拒絕，不影響參與報酬。</p>
       <div class="actions">${bt('grant','模擬放行','strong','check','disabled')}${bt('revise','退回修訂','text lit')}${bt('close','暫不放行')}</div>`,'confirm');
  }
  function trace(){
    const f=frame;
    const step=(label,desc)=>`<li><b>${label}</b><span>${esc(desc)}</span></li>`;
    let content=`<p class="fine">只顯示當前練習的工具結果。關閉或重新載入後不保留。</p>`;
    let list='';
    if(f.phase==='stopped')list+=step('先行篩查',f.message+'觸發停止的這段話沒有進入選題模型。');
    else if(f.phase==='withdrawn')list+=step('停止使用','已清除這次的問答及同意狀態。已下載的副本仍須另行處理。');
    else{
      list+=step('輸入檢查','沒有命中預設的停止條件。此步驟不能代替匿名化或權利確認。');
      list+=step('本機模型',f.rank.version+' 比較六種追問。排首位的是「'+E.labels[f.rank.top]+'」，第二位是「'+E.labels[f.rank.second]+'」。兩者相差 '+f.rank.gap.toFixed(2)+' 分，分差並非機率。');
      if(f.rank.features.length)list+=step('選題線索','對首選相對次選有正貢獻的字詞包括「'+f.rank.features.slice(0,3).map(x=>x.gram).join('」、「')+'」。這些字詞無法證明講者的原意。');
      list+=step('原句標記','找到 '+f.evidence.words.length+' 個術語、'+f.evidence.sources.length+' 處人稱或來源詞，以及 '+f.evidence.qualifiers.length+' 處限定語。底線只提示核對位置。');
      list+=step('選擇問法',(f.rank.sparse?'資料稀疏或分差小於 0.16，先建議開放提問。':'')+(f.manual?'訪談者已改選':'本次採用')+'「'+E.labels[f.act]+'」。'+f.why);
      if(f.answer){
        list+=step('追答處理',(f.fixed?'採用預寫追答。提示文字由範例作者編寫。':'採用自擬追答，保留原文。')+(f.pair?'已根據例盤差異或未交代的條件準備追問。':'模型再讀追答，建議下次用「'+E.labels[f.extra.action]+'」提問。'));
        if(f.pair)list+=step('查表核對','按追答中出現的兩個時柱取出公開例盤，以 '+f.pair.version+' 預算結果逐欄比對。'+(f.pair.changed.length?'差異欄位為'+f.pair.changed.map(k=>({main:'主格',base:'本格'})[k]).join('、')+'。':'兩欄相同。'));
        else list+=step('查表核對','追答中沒有可直接配對的兩個示例時柱及格局用詞，跳過查表。');
      }
      if(f.pair)list+=step('主格用詞',f.pair.alignment.map(v=>v.hour+'時'+({same:'用字相同',different:'用字有別，須另行核對',unmatched:'未配對，保留原句'})[v.result]).join('。')+'。僅比對明說的詞句。');
      if(f.supplement)list+=step('第二次提問','Q2 與自擬補充 C 單獨保留，沒有混入第一次追答 B。');
      if(f.events?.includes('invalidate'))list+=step('版本處理','這是修訂稿。舊的核准不沿用。');
      list+=step('交付判定',verdict[getCode()]);
    }
    openDialog('本次處理記錄',content+`<ol class="trace">${list}</ol><div class="actions">${bt('method','了解方法與測試','outline')}${bt('close','返回')}</div>`,'trace');
  }
  const prep=[
    ['先說明用途','只問自願分享的學藝片段。先談報酬、誰會看到、何時刪除，文字、錄音與拍攝分別徵求同意。'],
    ['從一次糾正問起','「初學時，哪一件事讓師父停下來糾正您？」讓講者自己選故事，避開真實命例、第三者資料和禁傳內容。'],
    ['保留原來的詞','「您當時說的這個字是甚麼意思？」先問原詞、說話者和情境。聽不清楚就留下空白。'],
    ['用換例核對範圍','「如果換一個條件，您仍然會這樣教嗎？」講者願意才看公開例盤。若有動作，請對方用說話指出起點和方向。'],
    ['分開師承與改動','「當年怎樣學，今天又怎樣教？」分開原句與後來改口，讓講者指定採用哪一句。'],
    ['交還本人回看','安排約 15 分鐘核稿，確認原話、編者文字、版本、收件人、期限和撤回方法。拒絕放行就停，仍按參與付酬。']
  ];
  function showField(){
    openDialog('第一次田野訪談',`<p class="note">建議一位成年講者，約 40 分鐘。每次只問一個教學片段，不需要真人出生資料。</p>
     <ol class="field-steps m-top">${prep.map(([head,text])=>`<li><strong>${head}</strong>${text}</li>`).join('')}</ol>
     <p class="fine">這份提綱可帶到現場。網頁只接收虛構短句，沒有錄音和保存原聲的功能。</p>
     <div class="actions">${bt('prep','下載訪談提綱','strong','print')}${bt('close','返回')}</div>`,'field');
  }
  function showMethod(){
    openDialog('智能體怎樣選題',`<p>智能體在瀏覽器裏比較六種追問。它會核對追答中的例盤，遇到拒絕或未獲准用途就停下。最終決定權在講者。</p>
      <h3>可以親手試一次</h3>
      <p>把原句改成「我師父以前由時柱講起，我自己就唔同。」看看建議有甚麼變化。另可試「唔好錄低，亦唔好交畀人。」看看系統會否停筆。</p>
      <p>選「先寫偏財」，再按「自擬追答」和「試填不同教法」，就可比較講者說法與例盤。只在兩個時柱清楚，且各句明說主格時比對用字。遇到異說，核稿時要多確認一次。</p>
      <h3>這個模型學過甚麼</h3>
      <p>我們用 AI 輔助編寫了 240 句教學短句，用字和相鄰兩字的出現情況，訓練線性支援向量機。它只選問題類別，按原句和問法範本組合問題。範例回答為演練預先編寫，沒有隱藏的真人訪談。</p>
      <h3>72 句另寫的虛構片段</h3>
      <table><thead><tr><th>方法</th><th>吻合預設題型</th></tr></thead>
      <tbody><tr><td>固定關鍵詞</td><td>44 / 72</td></tr>
      <tr><td>模型首選</td><td>64 / 72</td></tr>
      <tr><td>選題加開放問（不計篩查）</td><td>62 / 72</td></tr>
      <tr><td>全流程（先做輸入檢查）</td><td>60 / 72</td></tr></tbody></table>
      <p class="fine m-top">每類 12 句。八次因訊息稀少或分差小而改用開放提問，合計少中兩題。連同輸入檢查，全流程有 60 題吻合、10 題選了其他問法、2 題先行停止。例如「这名字是学校定的还是我们自己取的，我忘了。」被誤作涉及個資，根本沒有選題。題目和答案都由同一項目編寫，不能代表真實方言辨識或訪談成效。</p>
      <details><summary>一個選錯的例子</summary><p>「抄的時候漏下一個不字，那句話會反過來。」我們預設應先核對更正。模型首選為條件與例外，因分差小，改用開放提問。訪談者可以按「換個問法」選擇「原句更正」。</p></details>
      <h3>使用限制</h3>
      <p>不連接遠端大模型，不讀取帳號、真實命盤或麥克風。篩查會漏判，不可輸入真人資料。若自擬練習中的講者不願繼續，請直接按「停止並清除」或「停止」，毋須等候系統判斷。下載的練習檔不會自動失效，必須另行回收。這裏沒有身份認證或防複製功能。</p>
      <div class="actions">${bt('trace','查看處理記錄','outline')}${bt('close','返回')}</div>`,'method');
  }
  function showPairs(){
    const e=E.examples;
    openDialog('同一天，換個時辰',`<p>選用觀象公開練習例，前面三柱為「${e.common}」。只換最後的時柱，比較本格與主格。</p>
      <p class="fine">${e.day}　${e.zone} 鐘表時。沒有採用個人地點或真太陽時修正。</p>
      <table class="m-top"><thead><tr><th>時刻</th><th>時柱</th><th>本格</th><th>主格</th></tr></thead>
      <tbody>${e.pairs.map(v=>`<tr><td>${v.time}</td><td>${v.hour}</td><td>${v.base}</td><td${v.base!==v.main?' data-change':''}>${v.main}</td></tr>`).join('')}</tbody></table>
      <p class="fine m-top">以觀象 ${e.version} 預先計算。這是本站一套可重算的排盤例子，不能用來裁定各家教法。原話沒有的解釋不可加進講者名下。</p>
      <div class="actions">${bt('source','資料來源','outline')}${bt('close','返回')}</div>`,'pairs');
  }
  function showSource(){
    openDialog('資料與使用界線',`<h3>口述材料</h3>
      <p>所有教學片段均屬虛構。講者追答、核稿及允許用途都是演習。介面可切換繁簡，引用的原句保留原字。片段、程式及測試有 ChatGPT 和 Codex 協助，插畫由 OpenAI 圖像工具生成。</p>
      <h3>觀象例盤</h3>
      <p>日期轉換使用 lunar-javascript（MIT），格局按觀象開源版 GX-pattern-3.0 計算（Apache-2.0）。給定三柱與時柱只用來追問。這裏不會讀取或保存你的生辰。</p>
      <p><a href="https://github.com/wwwkkx/guanxiang/tree/e0a7ecc8a7e28ec8812b18211109da7eafca0df5" rel="noopener noreferrer" target="_blank">觀象公開版本</a>　<a href="https://github.com/6tail/lunar-javascript" target="_blank" rel="noopener noreferrer">曆法套件</a></p>
      <h3>傳承人能決定甚麼</h3>
      <p>參與、錄音、給特定老師備課、公開、研究、檢索、評測和訓練都是不同用途。試點將先核對用途、受眾、期限和報酬。商業使用也須確認其他權利人和群體的要求。</p>
      <p class="fine">應用不把輸入傳到伺服器，沒有登入、追蹤腳本或自動儲存。主機仍會收到一般載入網頁的請求。請勿透過網址傳遞片段。外部來源連結需另行連網。</p>
      <div class="actions">${bt('pairs','查閱例盤','outline')}${bt('close','返回')}</div>`,'source');
  }
  function save(name,type,value){
    const url=URL.createObjectURL(new Blob([value],{type:type+';charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();
    a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);
  }
  function preview(){
    const result=E.delivery(frame,request(),clock());
    if(result.code!=='ok'){say(verdict[result.code]);return;}
    // Pages originate exclusively in our escaping, inert handout generator.
    // Never re-interpret the source text or attach external content or styles.
    const html=sheet(result.record);
    const contents=html.slice(html.indexOf('<article>'),html.lastIndexOf('</body>'));
    const pages=new DOMParser().parseFromString(contents,'text/html');
    if(pages.querySelectorAll('article').length!==2||pages.querySelector('article :is(style,script,button,img,svg,iframe,object,link,form,input)'))return;
    openDialog('本期內部備課演練',`<p class="fine">供講者核對後查看。兩頁按原語保留，用途與限期隨頁附上。</p>
      <div class="viewer" data-verbatim></div><div class="actions">${bt('download','下載兩頁','strong','print')}${bt('close','返回用途審核')}</div>`,'preview');
    for(const part of pages.querySelectorAll('article'))q('.viewer').append(document.importNode(part,true));
  }
  function download(json){
    const result=E.delivery(frame,request(),clock());
    if(result.code!=='ok'){say(verdict[result.code]);return;}
    if(json)save('Guanxiang-Practice-v'+frame.rev+'.json','application/json',JSON.stringify(result.record,null,2)+'\n');
    else save('Guanxiang-Practice-v'+frame.rev+'.html','text/html',sheet(result.record));
    say(json?'已請瀏覽器下載演練記錄，內含核對片段。':'已請瀏覽器下載備課頁。請用瀏覽器開啟或列印。');
  }
  function changeSample(id) {
    if(!E.samples.some(s=>s.id===id))return;
    if((!frame.sample||frame.phase==='ready'||(frame.answer&&!frame.fixed))&&['ask','ready','hold','review'].includes(frame.phase)){
      openDialog('另開一次練習？',`<p>這次的問答與核准狀態會清除。已下載的副本不受影響。</p><div class="actions">${bt('clear','開始新練習','strong')}${bt('close','留在這裏')}</div>`,'clear');
      choice=id;
    }else pick(id,innerWidth<681);
  }
  function act(cmd) {
    if(cmd.startsWith('scene-')){changeSample(cmd.slice(6));return;}
    if(cmd.startsWith('act-')&&frame.phase==='ask'){
      const a=cmd.slice(4);
      if(Object.hasOwn(E.labels,a))setFrame(E.start(frame.text,frame.sample,a));return;
    }
    switch(cmd){
      case 'theme':changeTheme(root.dataset.theme==='dark'?'light':'dark');break;
      case 'lang':setLang(lang==='hk'?'cn':'hk');say('已切換介面，保留引用原字。');break;
      case 'close':closeDialog();break;
      case 'new':case 'edit':case 'type':case 'revise':case 'more':editor(cmd);break;
      case 'fill':q('#entry').value='只在時柱清楚的時候，我才會用這個口訣。';textCount();q('#entry').focus();break;
      case 'variant':q('#entry').value=divergent;textCount();q('#entry').focus();break;
      case 'apply':applyEntry();break;
      case 'choose':
        openDialog('選擇追問角度',`<p class="fine">${esc(frame.why)} 訪談者可以改選一種問法。</p>${Object.keys(E.labels).map(buttonCard).join('')}`,'choose');break;
      case 'renew':
        if(frame.phase==='ready'||!frame.fixed){
          openDialog('重新提問？',`<p>將清除上一段追答與確認。請按新問題取得回覆。</p><div class="actions">${bt('restart','重新提問','strong')}${bt('close','取消')}</div>`,'renew');
        }else setFrame(E.start(frame.text,frame.sample));
        break;
      case 'restart':if(drawerMode==='renew')setFrame(E.start(frame.text,frame.sample));break;
      case 'answer':{
        const ex=E.samples.find(v=>v.id===frame.sample);
        if(frame.phase==='ask'&&ex?.reply&&ex.target===frame.act)setFrame(E.respond(frame,ex.reply));
        break;}
      case 'check':if(frame.phase==='review')authorizeDialog();break;
      case 'grant':
        if(drawerMode==='confirm'&&q('#meaning').checked&&q('#scope').checked&&(!frame.pair?.conflict||q('#difference')?.checked)){
          setFrame(E.confirm(frame,true,true,Date.now(),!!q('#difference')?.checked));
        }break;
      case 'withdraw':{
        const ready=frame.phase==='ready';
        openDialog(ready?'撤回這次授權？':'停止並清除這次練習？',`<p>確定後將清除這次的問答並停止交付。${ready?'已下載的檔案無法自動收回，請聯絡接收方停止使用。':''}</p>
          <div class="actions">${bt('revoke',ready?'確認撤回':'清除練習','destructive')}${bt('close','取消')}</div>`,'withdraw');
        break;}
      case 'revoke':if(drawerMode==='withdraw'){selected=null;setFrame(E.withdraw(frame));}break;
      case 'preview':preview();break;
      case 'json':case 'download':download(cmd==='json');break;
      case 'trace':trace();break;
      case 'method':showMethod();break;
      case 'field':showField();break;
      case 'source':showSource();break;
      case 'pairs':showPairs();break;
      case 'prep':
        save('Guanxiang-Field-Guide.txt','text/plain','\ufeff'+tr('觀象　口傳命理訪談提綱\n\n'+prep.map(([k,v],i)=>String(i+1)+'　'+k+'\n'+v).join('\n\n')+'\n\n這份提綱不代替知情同意、個別用途協議或法律意見。\n'));
        closeDialog();say('已請瀏覽器下載提綱。');break;
      case 'clear':if(drawerMode==='clear'&&choice)pick(choice);break;
      case 'reset':changeSample('first');break;
    }
  }
  document.addEventListener('click',event=>{
    const target=event.target.closest('button[data-do]');
    if(!target||target.disabled)return;
    act(target.dataset.do);
  });
  modal.addEventListener('cancel',e=>{e.preventDefault();closeDialog();});
  modal.addEventListener('click',e=>{
    if(e.target!==modal)return;
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog();
  });
  modal.addEventListener('input',e=>{if(e.target.id==='entry')textCount();});
  modal.addEventListener('change',()=>{
    if(drawerMode==='confirm')q('[data-do=grant]').disabled=!(q('#meaning').checked&&q('#scope').checked&&(!frame.pair?.conflict||q('#difference')?.checked));
  });
  panel.addEventListener('change',e=>{
    if(frame.phase!=='ready')return;
    const el=e.target;
    if(el.id==='purpose'||el.id==='to')facets[el.id]=el.value;
    else if(el.id==='future')facets.period=el.checked?'future':'now';
    refreshGate();
  });
  function checkTime(){if(frame?.phase==='ready'&&q('#gate'))refreshGate();}
  window.addEventListener('focus',checkTime);
  window.setInterval(checkTime,60000);
  document.addEventListener('visibilitychange',checkTime);
  window.addEventListener('pagehide',()=>{
    closeDialog(false);
    if(frame?.phase==='ready')E.withdraw(frame);
    frame=null;selected=null;facets=null;
    panel.replaceChildren();q('#announce').textContent='';q('#toast').hidden=true;
  });
  window.addEventListener('pageshow',e=>{if(e.persisted||!frame)pick('first',false);});
  q('[data-do=close]').innerHTML=icon('cancel',24);
  q('.launch').innerHTML=icon('pen')+'自擬片段';
  q('#lock-icon').innerHTML=icon('closed',16);
  q('#audit').innerHTML=icon('stack',17)+'查看處理記錄';
  changeTheme(window.matchMedia?.('(prefers-color-scheme: dark)').matches?'dark':'light');
  pick('first',false);
  setLang('hk');
})();
