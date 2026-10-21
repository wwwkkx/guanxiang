/* Lightweight motion and a data-linked twelve-hour dial. No external assets. */
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
let motionPaused=motionPreference.matches;
function setMotion(paused){motionPaused=paused;document.body.classList.toggle('motion-paused',paused);}
motionPreference.addEventListener('change',e=>setMotion(e.matches));setMotion(motionPaused);
document.addEventListener('visibilitychange',()=>document.body.classList.toggle('page-away',document.hidden));
const stars=document.createElement('div');stars.className='star-field';stars.setAttribute('aria-hidden','true');
for(let i=0;i<38;i++){const star=document.createElement('i');star.style.cssText=`left:${(i*37.73)%100}%;top:${(i*23.61)%100}%;animation-delay:-${i%9}s;animation-duration:${5+i%5}s`;stars.appendChild(star);}document.body.prepend(stars);
const dial=document.createElement('div');dial.className='celestial-dial';
const marks=Z.map((z,i)=>{const r=i*Math.PI/6-Math.PI/2,x=160+125*Math.cos(r),y=160+125*Math.sin(r);return `<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" text-anchor="middle" dominant-baseline="central" data-branch="${i}">${z}</text>`}).join('');
dial.innerHTML=`<div class="dial-aura" aria-hidden="true"></div><svg class="time-orbit" viewBox="0 0 320 320" role="img" aria-label="十二时辰示意盘"><circle class="orbit-edge" cx="160" cy="160" r="153"/><circle class="orbit-ticks" cx="160" cy="160" r="143"/><circle class="orbit-inner" cx="160" cy="160" r="101"/>${marks}<g id="gx-clock-pointer" opacity=".3" hidden><line x1="160" y1="76" x2="160" y2="40" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/></g><g id="hour-pointer"><line x1="160" y1="72" x2="160" y2="47"/><circle cx="160" cy="60" r="4"/></g></svg><div class="dial-readout"><small id="dial-mode">钟表时辰预览</small><b id="dial-branch">待输入</b><span id="dial-clock">--:--</span></div><div class="dial-caption">十二时辰 · 测算后按真太阳时定位</div>`;
document.querySelector('.hero').appendChild(dial);
function updateDial(h,m,calculated=false,clockTime=null){
 const valid=Number.isInteger(h)&&h>=0&&h<24&&Number.isInteger(m)&&m>=0&&m<60;
 dial.dataset.state=valid?'ready':'invalid';
 const pointer=$('#hour-pointer'),ghost=$('#gx-clock-pointer');pointer.style.visibility=valid?'visible':'hidden';
 if(ghost){ghost.removeAttribute('hidden');ghost.style.visibility=clockTime?'visible':'hidden';}
 if(!valid){dial.querySelectorAll('[data-branch]').forEach(t=>t.classList.remove('current'));$('#dial-mode').textContent='请先补全钟表时刻';$('#dial-branch').textContent='核对时刻';$('#dial-clock').textContent='—';dial.querySelector('.dial-caption').textContent='补全出生时间后显示时辰预览';return;}
 const i=mod(Math.floor((h+1)/2),12),angle=(h*60+m)/4;
 pointer.setAttribute('transform','rotate('+angle+' 160 160)');
 if(ghost&&clockTime)ghost.setAttribute('transform','rotate('+(clockTime[0]*60+clockTime[1])/4+' 160 160)');
 dial.querySelectorAll('[data-branch]').forEach(t=>t.classList.toggle('current',+t.dataset.branch===i));
 $('#dial-branch').textContent=Z[i]+'时';$('#dial-clock').textContent=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');
 $('#dial-mode').textContent=calculated?'真太阳时 · 金针':'钟表时刻预览';
 dial.querySelector('.dial-caption').textContent=calculated?'虚线为钟表时刻 · 金针为校正时刻':'出生时刻预览 · 尚未排盘';
}
function updateDialFromInput(){
 const value=typeof normalizeBirthTime==='function'?normalizeBirthTime($('#time').value):$('#time').value;
 if(!value){if($('#time').value){updateDial(NaN,NaN);return;}const now=new Date();updateDial(now.getHours(),now.getMinutes());$('#dial-mode').textContent='当前设备时刻';dial.querySelector('.dial-caption').textContent='当前设备时间 · 不是预填生辰';return;}
 const [h,m]=value.split(':').map(Number);
 const date=typeof normalizeBirthDate==='function'?normalizeBirthDate($('#date').value):$('#date').value;
 if(date&&$('#lat').value!==''&&$('#lon').value!==''&&$('#tz').value){
  try{const d={date,time:value,lat:+$('#lat').value,lon:+$('#lon').value,timezone:$('#tz').value},corrected=solar(d);updateDial(corrected.h,corrected.m,true,[h,m]);$('#dial-mode').textContent='真太阳时预览';return;}catch{}
 }
 updateDial(h,m);
}
for(const id of ['#time','#date','#lat','#lon','#tz'])$(id).addEventListener('input',updateDialFromInput);
window.addEventListener('gx-location-changed',updateDialFromInput);updateDialFromInput();
setInterval(()=>{if(!$('#time').value&&$('#dial-mode').textContent==='当前设备时刻')updateDialFromInput();},60000);
const beforeCelestialRender=render;
render=function(d,ch,w,temp){const answer=beforeCelestialRender(d,ch,w,temp);updateDial(ch.s.h,ch.s.m,true,d.time.split(':').map(Number));const colors=['var(--gx-element-wood, #83dcb2)','var(--gx-element-fire, #ffa48a)','var(--gx-element-earth, #f5cc80)','var(--gx-element-metal, #dbe7fb)','var(--gx-element-water, #8fc7ff)'];$$('.pillar').forEach((p,i)=>{p.style.setProperty('--pillar-glow',colors[E.indexOf(GE[ch.p[i][0]])]);p.style.setProperty('--order',i);});return answer;};
