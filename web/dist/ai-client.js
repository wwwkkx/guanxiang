/* Cookie-only account UI. No bearer token or password stored in browser storage. */
const aiEscape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const AI_BASE=''; // All private APIs use the same origin as accounts, profiles and journal.
let aiToken='',aiUser=null,latestAiContext=null,aiGeneration=0,aiPending=false,aiSessionEpoch=0,aiView=0,aiAuthRequest=0,aiAvailable=false;
const aiTab=document.querySelector('[data-tab="ai-reading"], #tab-ai')||document.createElement('button');aiTab.type='button';aiTab.classList.add('tab');aiTab.dataset.tab='ai-reading';aiTab.textContent='AI 解读（暂未开放）';aiTab.disabled=true;aiTab.title='AI 解读暂未开放，基础排盘与账号功能可正常使用';if(!aiTab.isConnected)document.querySelector('.tabs').appendChild(aiTab);
const aiPanel=document.getElementById('ai-reading')||document.getElementById('ai')||document.createElement('div');aiPanel.id='ai-reading';aiPanel.classList.add('tab-panel');if(!aiPanel.isConnected)document.querySelector('#result').appendChild(aiPanel);
$$('.tab').forEach(b=>b.onclick=()=>{const panel=$('#'+b.dataset.tab);if(b.disabled||!panel)return;$$('.tab,.tab-panel').forEach(x=>x.classList.remove('active'));b.classList.add('active');panel.classList.add('active')});
window.gxAccountState=Object.freeze({loggedIn:false,ready:false,user:null});
function aiPublishAccount(loggedIn){window.gxAccountState=Object.freeze({loggedIn,ready:true,user:loggedIn?aiUser:null});window.dispatchEvent(new CustomEvent('gx-account-state',{detail:window.gxAccountState}));}
function renderAiUnavailable(){aiPanel.innerHTML='<div class="ai-box"><h3>AI 深度解读暂未开放</h3><p>基础排盘、规则解读与生辰工作台可以正常使用。AI 服务开放后，可在这里生成深度解读。</p></div>';}
fetch('/api/health',{credentials:'same-origin'}).then(r=>r.json()).then(x=>{aiAvailable=Boolean(x.aiEnabled&&x.aiConfigured);if(aiAvailable){aiTab.disabled=false;aiTab.textContent='AI 深度解读';aiTab.title='';aiUser?renderAiReady():renderAiLogin();}else renderAiUnavailable();}).catch(()=>renderAiUnavailable());
function aiHeaders(){return {'Content-Type':'application/json'};}
function aiClearSession(message='请先登录'){
 aiSessionEpoch++;aiView++;aiUser=null;aiToken='';window.dispatchEvent(new Event('gx-session-cleared'));renderAiLogin(message);
 aiPublishAccount(false);
}
function renderAiLogin(message=''){if(!aiAvailable)return renderAiUnavailable();aiPanel.innerHTML='<div class="ai-box"><h3>登录后生成 AI 深度解读</h3><p>普通排盘无需账号。AI 只解释已计算的命盘，点击生成才会调用服务。</p><p><a class="account-entry" href="/account.html">注册 / 登录账号中心</a></p><p class="ai-status"></p></div>';aiPanel.querySelector('.ai-status').textContent=message;}
async function aiApi(path,method='GET',data){
 const response=await fetch('/api/'+path,{method,credentials:'same-origin',headers:aiHeaders(),...(data===undefined?{}:{body:JSON.stringify(data)})});
 let value;try{value=await response.json();}catch{throw Error('服务器返回异常，请稍后重试');}
 if(response.status===401){aiClearSession('登录已失效，请重新登录');throw Error('请先登录');}
 if(!response.ok)throw Error(value.error||'请求失败');return value;
}
async function aiRefreshSession(){
 const ticket=++aiAuthRequest;
 try{const response=await fetch('/api/users/me',{credentials:'same-origin'});if(ticket!==aiAuthRequest)return;
 if(response.status===401){if(aiUser)aiClearSession('登录已失效，请重新登录');else aiPublishAccount(false);return;}
 if(!response.ok)return;const x=await response.json();if(ticket!==aiAuthRequest)return;
 if(aiUser?.id!==x.user.id){if(aiUser)aiClearSession();aiUser=x.user;aiToken='cookie';renderAiReady(x.user);}
 aiPublishAccount(true);
 }catch{/* A network interruption is not proof of logout; next explicit action reports errors. */}
}
function aiReportMarkup(a){
 if(!a||!Array.isArray(a.life_topics)||!Array.isArray(a.cautions))throw Error('这份历史报告格式不完整，请重新生成');
 return '<h3>'+aiEscape(a.headline)+'</h3><p>'+aiEscape(a.summary)+'</p>'+[['命格',a.pattern],['出生地与调候',a.climate]].map(([h,p])=>'<article><h4>'+h+'</h4><p>'+aiEscape(p)+'</p></article>').join('')+a.life_topics.map(t=>'<article><h4>'+aiEscape(t.title)+'</h4><p>'+aiEscape(t.reading)+'</p><p><b>能走顺的关键：</b>'+aiEscape(t.supporting_case)+'</p><p><b>最容易踩的坑：</b>'+aiEscape(t.constraining_case)+'</p><p><b>核对自己的经历：</b>'+aiEscape(t.practical_question)+'</p></article>').join('')+'<article><h4>大运语境</h4><p>'+aiEscape(a.decade_context)+'</p></article><article><h4>阅读边界</h4><ul>'+a.cautions.map(c=>'<li>'+aiEscape(c)+'</li>').join('')+'</ul></article>';
}
function aiReportLabel(snapshot){const p=snapshot?.selectedPeriod;return p?'查询时段 '+p.date+' '+p.time+' · '+p.timezone:'本次命盘综合解读';}
function renderAiReady(user=aiUser){
 if(!user)return renderAiLogin();aiView++;aiUser=user;aiToken='cookie';if(!aiAvailable)return renderAiUnavailable();
 aiPanel.innerHTML='<div class="ai-box"><div class="ai-account"><b>'+aiEscape(user.displayName||user.display_name||user.email)+'</b><button id="ai-generate" type="button">生成本次 AI 深度解读</button><a href="/account.html">管理账号</a></div><label for="ai-focus">希望重点解读什么？（选填）</label><input id="ai-focus" maxlength="200" placeholder="例如：重点解释当前大运与原局的关系"><label class="ai-consent"><input id="ai-consent" type="checkbox"><span>我同意将本次出生资料、命盘上下文及提问发送至 <b id="ai-recipient">正在读取接收方…</b> 生成解读，并在本站保存报告。阅读<a href="/privacy" target="_blank" rel="noopener">隐私政策</a>；每次生成均需单独确认。</span></label><p id="ai-status" class="ai-status" role="status">每次点击只生成一条记录。切换命盘或查询日期后，请重新生成。</p><div id="ai-result" class="ai-result"></div><section class="ai-history"><h3>我的历史解读</h3><p>保存的报告独立于当前命盘。历史记录保留生成时的资料与时段。</p><button type="button" id="ai-history-refresh">加载历史解读</button><div id="ai-history-list" aria-live="polite"></div></section></div>';
 fetch('/api/legal/config',{credentials:'same-origin'}).then(r=>r.json()).then(x=>{const box=$('#ai-consent'),label=$('#ai-recipient');if(!box||!label)return;box.dataset.version=x.version;label.textContent=x.aiProvider+'（'+x.aiHost+'）';}).catch(()=>{if($('#ai-recipient'))$('#ai-recipient').textContent='接收方暂不可用，请稍后重试';});
 $('#ai-generate').disabled=aiPending;$('#ai-generate').onclick=generateAi;$('#ai-history-refresh').onclick=aiLoadHistory;
}
async function aiLoadHistory(){
 const epoch=aiSessionEpoch,host=$('#ai-history-list');if(!host)return;host.textContent='正在加载…';
 try{const x=await aiApi('analyses');if(epoch!==aiSessionEpoch||!host.isConnected)return;
 host.innerHTML=x.items.map(item=>'<article><span>'+aiEscape(item.createdAt||item.created_at||'')+' · '+aiEscape(item.model||'')+' · '+({completed:'已完成',pending:'生成中',failed:'生成失败'}[item.status]||'未知状态')+'</span><div><button type="button" data-ai-open="'+aiEscape(item.id)+'">查看</button><button type="button" data-ai-delete="'+aiEscape(item.id)+'">删除</button></div></article>').join('')||'<p>还没有保存的报告。</p>';
 host.querySelectorAll('[data-ai-open]').forEach(b=>b.onclick=()=>aiOpenHistory(b.dataset.aiOpen));
 host.querySelectorAll('[data-ai-delete]').forEach(b=>b.onclick=async()=>{if(!confirm('删除这份 AI 解读？不会删除生辰档案或观察簿。'))return;b.disabled=true;try{await aiApi('analyses/'+b.dataset.aiDelete,'DELETE');if(epoch!==aiSessionEpoch)return;if($('#ai-result')?.dataset.recordId===b.dataset.aiDelete){$('#ai-result').innerHTML='';aiView++;}await aiLoadHistory();}catch(e){if(host.isConnected)host.textContent=e.message;}});
 }catch(e){if(host.isConnected)host.textContent=e.message;}
}
async function aiOpenHistory(id){
 const epoch=aiSessionEpoch,view=++aiView;$('#ai-status').textContent='正在读取历史报告…';
 try{const x=await aiApi('analyses/'+id);if(epoch!==aiSessionEpoch||view!==aiView)return;
 const result=$('#ai-result');result.dataset.recordId=id;
 if(x.status!=='completed'){result.textContent=x.status==='pending'?'这份报告仍在生成，请稍后重新加载。':'这份报告生成失败：'+(x.error||'未提供原因');return;}
 result.innerHTML='<p class="ai-report-context">历史报告 · '+aiEscape(aiReportLabel(x.chart))+' · 不代表当前页面所选时段</p>'+aiReportMarkup(x.analysis);$('#ai-status').textContent='正在查看已保存的历史报告。';result.scrollIntoView({behavior:'smooth',block:'start'});
 }catch(e){if(epoch===aiSessionEpoch&&$('#ai-status'))$('#ai-status').textContent=e.message;}
}
async function generateAi(){
 if(aiPending)return;const status=$('#ai-status');if(!latestAiContext)return status.textContent='请先完成一次排盘。';
 const consent=$('#ai-consent');if(!consent?.checked)return status.textContent='请先主动勾选本次 AI 数据发送同意。';if(!consent.dataset.version)return status.textContent='尚未读取到 AI 接收方与政策版本，请稍后重试。';
 const payload=JSON.parse(JSON.stringify({...latestAiContext,requestedFocus:$('#ai-focus').value,aiConsent:true,legalVersion:consent.dataset.version})),stamp=JSON.stringify(latestAiContext),generation=aiGeneration,epoch=aiSessionEpoch,view=++aiView;
 aiPending=true;$('#ai-generate').disabled=true;status.textContent='正在生成 '+aiReportLabel(payload.chartSnapshot)+'…';
 try{const x=await aiApi('analyses','POST',payload);if(epoch!==aiSessionEpoch)return;
 if(generation!==aiGeneration||stamp!==JSON.stringify(latestAiContext)||view!==aiView){if($('#ai-status'))$('#ai-status').textContent='此前时段的报告已保存，可在历史解读查看；没有覆盖当前选择。';return;}
 const result=$('#ai-result');result.dataset.recordId=x.id;result.innerHTML='<p class="ai-report-context">'+aiEscape(aiReportLabel(payload.chartSnapshot))+'</p>'+aiReportMarkup(x.analysis);$('#ai-status').textContent='已生成并保存，可通过历史解读重新打开。';
 }catch(e){if(epoch===aiSessionEpoch&&$('#ai-status'))$('#ai-status').textContent=e.message;}
 finally{aiPending=false;if($('#ai-generate'))$('#ai-generate').disabled=false;}
}
const beforeAiRender=render;render=function(d,ch,w,temp){
 aiGeneration++;const answer=beforeAiRender(d,ch,w,temp);
 const editorialSignals=typeof window.editorialSnapshot==='function'?window.editorialSnapshot(ch):null;
 latestAiContext={birthData:{date:d.date,time:d.time,latitude:d.lat,longitude:d.lon,timezone:d.timezone,gender:d.gender,climate:d.climate},chartSnapshot:{pattern:classifyPattern(ch),pillars:ch.p.map(([g,z],i)=>({name:pillarNames[i],stem:G[g],branch:Z[z],stemGod:i===2?'日主':god(ch.p[2][0],g),hidden:H[z].map(h=>({stem:h,god:god(ch.p[2][0],GI[h])}))})),trueSolarTime:String(ch.s.h).padStart(2,'0')+':'+String(ch.s.m).padStart(2,'0'),temperature:Number.isFinite(w.temp)?w.temp:null,effectiveTemperature:temp,climateSource:w.source,gender:d.gender,analysisDate:new Date().toISOString().slice(0,10),fortunes:ch.ec.getYun(Number(d.gender),2).getDaYun(10).map(c=>({ganZhi:c.getGanZhi(),startYear:c.getStartYear(),endYear:c.getEndYear(),startAge:c.getStartAge(),endAge:c.getEndAge(),years:c.getLiuNian().map(y=>({year:y.getYear(),ganZhi:y.getGanZhi(),age:y.getAge()}))})),editorialSignals,ruleBasedReading:$('#reading').innerText.slice(0,8000)}};
 if(window.gxSelectedPeriodSnapshot){latestAiContext.chartSnapshot.selectedPeriod=window.gxSelectedPeriodSnapshot;if(editorialSignals)editorialSignals.selectedPeriods=window.gxSelectedPeriodSnapshot.periods;}
 aiUser?renderAiReady():renderAiLogin();return answer;
};
renderAiLogin();
window.addEventListener('gx-period-changed',()=>{if($('#ai-result')?.textContent.trim())$('#ai-status').textContent='查询时段已改变。下方是先前生成的报告，以报告顶部时段为准；需要当前时段请重新生成。';});
