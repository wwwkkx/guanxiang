/* Local PNGs only. QR payloads are fixed public education links, never chart URLs. */
(function(){
 'use strict';
 const VERSION='GX-share-2026.10.16',PUBLIC_HOME='https://lookelephant.site/';
 const dialog=typeof bwExportDialog!=='undefined'?bwExportDialog:document.body.appendChild(document.createElement('dialog'));
 dialog.classList.add('gx-share-dialog');dialog.setAttribute('aria-labelledby','gx-share-title');dialog.removeAttribute('aria-label');
 let url='',epoch=0,mode='compact',module={type:'overview',key:''},generatedKey='',returnFocus=null,lastMeta=null;
 function snapshot(){return window.GuanxiangOverview?.getSnapshot();}
 function safeModule(input={}){if(input.type==='persona'&&window.GuanxiangPlainModel)return {type:'persona',key:''};const type=['god','star'].includes(input.type)?input.type:'overview',allowed=type==='god'?Object.keys(window.GuanxiangOverview?.godTags||{}):type==='star'?Object.keys(window.GuanxiangOverview?.starTags||{}):[];return type!=='overview'&&allowed.includes(input.key)?{type,key:input.key}:{type:'overview',key:''};}
 function publicUrl(m){return ['overview','persona'].includes(m.type)?PUBLIC_HOME:PUBLIC_HOME+'learn.html?kind='+(m.type==='god'?'tenGods':'shenSha')+'&key='+encodeURIComponent(m.key);}
 function fingerprint(){if(typeof bwCurrent==='undefined'||!bwCurrent)return '';return JSON.stringify([VERSION,mode,module,document.documentElement.dataset.theme,birthSettings,bwCurrent.d,bwCurrent.ch.p,bwCurrent.temp,bwSelected,dialog.querySelector('#gx-share-identifiers')?.checked||false]);}
 function revoke(){if(url)URL.revokeObjectURL(url);url='';generatedKey='';const link=dialog.querySelector('#gx-share-download');if(link){link.removeAttribute('href');link.setAttribute('aria-disabled','true');link.tabIndex=-1;}}
 // The submitted copy is measured before painting; unlike the compact legacy cards,
 // a persona never discards a paragraph to fit an arbitrary two-line slot.
 function personaLines(c,value,width){
  const lines=[];for(const paragraph of String(value??'').split('\n')){let line='';for(const char of Array.from(paragraph)){if(line&&c.measureText(line+char).width>width){lines.push(line);line='';}line+=char;}lines.push(line);}return lines;
 }
 function personaCanvas(){
  const s=snapshot();if(!s)throw Error('请先展开一张命象。');
  const model=window.GuanxiangPlainModel.build(s),copy=window.GuanxiangPlainCopy||{},ui=copy.ui||{},A=window.GuanxiangShareArtwork,art=A.create(''),p=art.p;
  let c=art.c;const blocks=[],measure=(value,font,width,lineHeight)=>{c.font=font;return {lines:personaLines(c,value,width),font,lineHeight};},put=(value,font,x,y,width,lineHeight,color)=>{const block={...measure(value,font,width,lineHeight),x,y,color,width};blocks.push(block);return y+block.lines.length*lineHeight;};
  // Most authored labels are short. Fit the occasional longer label before
  // wrapping, so an 18-character title does not leave one lonely glyph below.
  let titleSize=52;c.font='600 '+titleSize+'px '+A.DISPLAY;while(titleSize>44&&c.measureText(model.archetype.title).width>856){titleSize--;c.font='600 '+titleSize+'px '+A.DISPLAY;}
  let y=put(model.archetype.title,'600 '+titleSize+'px '+A.DISPLAY,72,224,856,titleSize+14,p.ink);
  y=put(model.traits.map(item=>item.label).join(' · '),'25px '+A.FONT,72,y+13,856,38,p.accent);
  y=put(model.archetype.lead,'24px '+A.FONT,72,y+24,856,40,p.ink);
  const panels=[];const shareText=typeof model.combination?.share==='string'?model.combination.share.trim():'';
  if(shareText){const top=y+18;y=put(shareText,'600 29px '+A.DISPLAY,96,top+49,808,43,p.accent);panels.push({x:64,y:top,w:872,h:y-top-43+37,r:26});y=top+panels[panels.length-1].h;}
  for(const [label,item]of [[ui['TY-04']||'拿手好戏',model.strength],[ui['TY-05']||'容易卡住',model.friction]]){
   const top=y+20;let next=put(label,'20px '+A.FONT,88,top+37,824,30,p.accent);
   if(item.title)next=put(item.title,'600 28px '+A.FONT,88,next+10,824,38,p.ink);
   next=put(item.text,'23px '+A.FONT,88,next+12,824,37,p.ink);
   const height=Math.max(164,next-top-37+32);panels.push({x:64,y:top,w:872,h:height,r:26});y=top+height;
  }
  y=put('传统命理的娱乐画像，不是性格测评，也不预定人生。相同结构会有相近描述。','20px '+A.FONT,72,y+45,856,32,p.muted);
  const footerTop=y+36;let footerY=put(ui['TY-18']||'扫码，看看你的命盘人设','600 23px '+A.FONT,88,footerTop+48,560,34,p.ink);
  footerY=put('免费文化与娱乐内容，不等于专业测评，不代表价值评判，不作为现实决策依据。','20px '+A.FONT,88,footerY+11,560,31,p.muted);
  footerY=put('默认不含称呼、生日、时间和地点；画像仍由个人命盘生成，分享前请自行判断。','18px '+A.FONT,88,footerY+18,560,28,p.muted);
  const footerHeight=Math.max(320,footerY-footerTop+34);panels.push({x:64,y:footerTop,w:872,h:footerHeight,r:28});
  put('lookelephant.site · 图片在本机生成','18px '+A.FONT,88,footerTop+footerHeight-28,560,28,p.accent);
  const height=Math.ceil(footerTop+footerHeight+56);
  if(height>art.canvas.height){const expanded=document.createElement('canvas');expanded.width=1000;expanded.height=height;const context=expanded.getContext('2d');context.drawImage(art.canvas,0,0);art.canvas=expanded;art.c=context;c=context;}
  // Keep the eyebrow separate from the brand, even for a longer submitted title.
  let headerSize=18;c.font=headerSize+'px '+A.FONT;const header=ui['TY-17']||'我的命盘人设';while(headerSize>13&&c.measureText(header).width>510){headerSize--;c.font=headerSize+'px '+A.FONT;}c.fillStyle=p.muted;c.textAlign='right';c.fillText(header,928,103);c.textAlign='left';
  for(const panel of panels)A.panel(c,p,panel.x,panel.y,panel.w,panel.h,panel.r);
  for(const block of blocks){c.fillStyle=block.color;c.font=block.font;block.lines.forEach((line,index)=>c.fillText(line,block.x,block.y+index*block.lineHeight));}
  const code=A.qr(c,p,PUBLIC_HOME,688,footerTop+44,236);c.textAlign='center';c.fillStyle=p.muted;c.font='15px '+A.FONT;c.fillText('公开页面 · 不含个人链接',688+code.size/2,footerTop+footerHeight-18);c.textAlign='left';
  lastMeta={version:VERSION,copyVersion:copy.version||null,combinationId:model.combination?.id||null,shareText,theme:p.theme,type:'persona',key:'',qr:code,pixelSize:[1000,height],personalIdentifiers:false,personaTitle:model.archetype.title,textLayout:blocks.map(block=>({text:block.lines.join(''),x:block.x,y:block.y,width:block.width,lineHeight:block.lineHeight,lines:block.lines.length,bottom:block.y+(block.lines.length-1)*block.lineHeight})),panels:panels.map(panel=>({...panel}))};return A.finish(art,height);
 }
 function compactCanvas(){
  if(module.type==='persona')return personaCanvas();
  const s=snapshot();if(!s)throw Error('请先展开一张命象。');const A=window.GuanxiangShareArtwork,art=A.create(module.type==='overview'?'结构一览':'传统概念卡'),{c,p}=art;
  c.fillStyle=p.ink;c.font='600 44px '+A.DISPLAY;let y=A.text(c,s.dayMaster+'日主 · '+s.pattern,72,218,856,58,3);c.font='24px '+A.FONT;c.fillStyle=p.accent;y=A.text(c,'配合审查：'+s.formation,72,y+5,856,36,4);c.fillStyle=p.muted;c.font='21px '+A.FONT;y=A.text(c,'把传统符号变成可核对的观察问题。',72,y+13,856,32,2);
  if(module.type!=='overview'){
   const P=window.GuanxiangEditorialPolicy,name=module.key,tag=P?.tenGods?.[name]?.tag?.label||P?.starTags?.[name]?.label||window.GuanxiangOverview.godTags[name]||window.GuanxiangOverview.starTags[name]||'辅助观察',definition=module.type==='god'?(P?.tenGods?.[name]?.definition||godNotes[name]):(P?.starData?.[name]?.[0]||'神煞是按特定干支对应规则检出的传统辅助标签，不能单独判断现实事件。');
   A.panel(c,p,64,y+7,872,151,24);c.fillStyle=p.accent;c.font='600 27px '+A.FONT;c.fillText(name+' · '+tag,88,y+48);c.fillStyle=p.muted;c.font='21px '+A.FONT;A.text(c,definition,88,y+87,824,31,2);y+=184;
  }else y+=26;
  A.panel(c,p,64,y-20,872,401,28);c.fillStyle=p.ink;c.font='600 25px '+A.FONT;c.fillText('五行权重 · 模型占比',88,y+22);y+=58;
  s.elements.forEach(e=>{const color=typeof calendarElementColor==='function'?calendarElementColor(e.name):C[e.name];c.fillStyle=color;c.font='600 28px '+A.FONT;c.fillText(e.name,88,y+23);A.round(c,142,y+6,658,18,9);c.fillStyle=p.track;c.fill();if(e.percent>0){A.round(c,142,y+6,658*e.percent/100,18,9);c.fillStyle=color;c.fill();}c.fillStyle=p.ink;c.font='24px '+A.FONT;c.textAlign='right';c.fillText(e.percent+'%',912,y+23);c.textAlign='left';y+=52;});
  c.fillStyle=p.muted;c.font='18px '+A.FONT;y=A.text(c,'百分比采用本页月令、地支及藏干权重归一化，不是实测能量、能力或运势评分。',88,y+15,824,28,2);
  const footer=A.footer(c,p,y+45,{payload:publicUrl(module),title:module.type==='overview'?'扫码从公开首页开始':'扫码阅读这个概念'});lastMeta={version:VERSION,theme:p.theme,type:module.type,key:module.key,qr:footer.qr,pixelSize:[1000,footer.height],personalIdentifiers:false};return A.finish(art,footer.height);
 }
 function syncControls(){const compact=mode==='compact';dialog.querySelectorAll('[data-gx-share-mode]').forEach(b=>{b.setAttribute('aria-selected',String(b.dataset.gxShareMode===mode));b.tabIndex=b.dataset.gxShareMode===mode?0:-1;});dialog.querySelector('#gx-share-preview').setAttribute('aria-labelledby','gx-share-tab-'+mode);dialog.querySelector('#gx-share-advanced-options').hidden=compact;dialog.querySelector('#gx-share-compact-note').hidden=!compact;dialog.querySelector('#gx-share-module').hidden=!compact;const link=dialog.querySelector('#gx-share-download');link.download=compact?'观象-'+(module.type==='persona'?'命盘人设卡':module.type==='overview'?'结构分享卡':module.key+'概念卡')+'.png':'观象-完整生辰历.png';dialog.querySelector('#gx-share-image').alt=compact?(module.type==='persona'?'观象命盘人设卡预览，含娱乐画像、优势、盲点与公开首页二维码':'观象简洁分享卡预览，含格局、五行权重与公开知识链接二维码'):'完整生辰历预览，含四柱和历法参数';}
 async function update(){
  if(!dialog.open||!snapshot())return;const ticket=++epoch,key=fingerprint();revoke();const link=dialog.querySelector('#gx-share-download'),image=dialog.querySelector('#gx-share-image'),status=dialog.querySelector('#gx-share-status');image.removeAttribute('src');status.textContent='正在本机生成图片…';link.textContent='图片生成中';
  try{
   const canvas=mode==='compact'?compactCanvas():bwExportCanvas(dialog.querySelector('#gx-share-identifiers').checked);if(mode==='advanced')lastMeta={version:VERSION,type:'advanced',...bwExportCanvas.lastMetadata};const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
   if(ticket!==epoch||!dialog.open||key!==fingerprint())return;if(!blob)throw Error('浏览器没有生成图片，请重试。');url=URL.createObjectURL(blob);generatedKey=key;image.src=url;link.href=url;link.removeAttribute('aria-disabled');link.tabIndex=0;link.textContent='下载 PNG 图片';status.textContent='图片已生成；只有点击下载才会保存到你的设备。';
  }catch(error){if(ticket!==epoch)return;status.textContent=error.message||'图片生成失败，请重试。';link.textContent='图片暂未生成';}
 }
 function open(input={}){
  if(!snapshot())return;returnFocus=document.activeElement;module=safeModule(input);mode=input.mode==='advanced'?'advanced':'compact';if(dialog.open)dialog.close();
  dialog.innerHTML='<div class="gx-share-header"><div><small>保留此刻的结构</small><h3 id="gx-share-title">分享图片</h3></div><button type="button" id="gx-share-close" aria-label="关闭分享预览">关闭</button></div><div class="gx-share-scroll" tabindex="0" aria-label="分享设置与图片预览"><div class="gx-share-tabs" role="tablist" aria-label="图片样式"><button type="button" role="tab" id="gx-share-tab-compact" data-gx-share-mode="compact" aria-controls="gx-share-preview">简洁卡片</button><button type="button" role="tab" id="gx-share-tab-advanced" data-gx-share-mode="advanced" aria-controls="gx-share-preview">完整生辰历</button></div><p class="gx-share-privacy">图片在本机生成。不会上传、自动分享或创建公开个人链接。</p><div id="gx-share-module"><label for="gx-share-module-select">简洁卡内容</label><select id="gx-share-module-select"><option value="overview:">格局与五行概览</option>'+Object.keys(window.GuanxiangOverview.godTags).map(n=>'<option value="god:'+n+'">十神概念 · '+n+'</option>').join('')+Object.keys(window.GuanxiangOverview.starTags).map(n=>'<option value="star:'+n+'">神煞概念 · '+n+'</option>').join('')+'</select></div><p id="gx-share-compact-note" class="gx-share-warning">默认隐藏称呼、生日、时间和地点；格局与五行图仍可能透露个人信息，分享前请自行判断。二维码只打开公开知识内容。</p><div id="gx-share-advanced-options"><p class="gx-share-warning">完整图包含四柱、藏干等历法信息，即使隐藏生日也不等于匿名。</p><label class="gx-share-checkbox"><input type="checkbox" id="gx-share-identifiers"> 加入称呼与出生日期时间（可选）</label></div><div id="gx-share-preview" role="tabpanel"><img id="gx-share-image"></div></div><div class="gx-share-footer"><p id="gx-share-status" role="status" aria-live="polite"></p><div class="gx-share-bottom"><button type="button" id="gx-share-retry">重新生成</button><a id="gx-share-download" aria-disabled="true" tabindex="-1">图片生成中</a></div></div>';
  if(window.GuanxiangPlainModel){const option=document.createElement('option');option.value='persona:';option.textContent='我的命盘人设';dialog.querySelector('#gx-share-module-select').prepend(option);}
  dialog.querySelector('#gx-share-module-select').value=module.type+':'+module.key;
  dialog.querySelector('#gx-share-compact-note').textContent='默认隐藏称呼、生日、时间和地点。人设、格局与五行图仍来自个人命盘，分享前请自行判断。二维码只打开公开页面，不含个人资料。';
  dialog.querySelector('#gx-share-close').onclick=()=>dialog.close();dialog.querySelector('#gx-share-retry').onclick=update;dialog.querySelector('#gx-share-identifiers').onchange=update;
  dialog.querySelector('#gx-share-module-select').onchange=e=>{const [type,key]=e.target.value.split(':');module=safeModule({type,key});syncControls();update();};
  const tabs=[...dialog.querySelectorAll('[data-gx-share-mode]')];tabs.forEach((b,i)=>{b.onclick=()=>{mode=b.dataset.gxShareMode;syncControls();update();};b.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[next].click();tabs[next].focus();}};});
  dialog.querySelector('#gx-share-download').onclick=e=>{if(!url||generatedKey!==fingerprint()){e.preventDefault();update();}};
  syncControls();dialog.showModal();document.body.classList.add('gx-share-open');dialog.querySelector('#gx-share-preview').setAttribute('aria-labelledby','gx-share-tab-'+mode);dialog.querySelector('#gx-share-close').focus();update();
 }
 dialog.addEventListener('close',()=>{if(dialog.open)return;epoch++;revoke();document.body.classList.remove('gx-share-open');dialog.querySelector('#gx-share-image')?.removeAttribute('src');returnFocus?.focus?.({preventScroll:true});});
 window.addEventListener('gx-theme-change',()=>{if(dialog.open)update();});window.addEventListener('gx-period-changed',()=>{if(dialog.open)update();});window.addEventListener('gx-overview-updated',()=>{if(dialog.open)update();});
 const exportButton=document.getElementById('bw-export');if(exportButton){exportButton.textContent='分享卡 / 完整生辰历';exportButton.onclick=()=>open();}
 window.GuanxiangShare={version:VERSION,open,publicUrl:input=>publicUrl(safeModule(input)),getMetadata:()=>lastMeta};
})();
