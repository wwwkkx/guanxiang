/* One visual language for both local PNG exports. No network or private URLs. */
(function(){
 'use strict';
 const FONT='"Microsoft YaHei", "PingFang SC", sans-serif',DISPLAY='"Songti SC", SimSun, serif';
 function palette(){return document.documentElement.dataset.theme==='light'
  ?{theme:'light',bg:'#f4f0e7',surface:'#fffdf9',raised:'#f5f0e6',ink:'#28313b',muted:'#657080',accent:'#956923',line:'#d7cbb7',track:'#e6e0d3',qrBg:'#f1e4c9',qrInk:'#28313b'}
  :{theme:'dark',bg:'#0b1320',surface:'#142131',raised:'#1b2b3e',ink:'#f5f2e9',muted:'#adb9c9',accent:'#d5b176',line:'#425063',track:'#2b3b50',qrBg:'#ead5ab',qrInk:'#152231'};}
 function round(c,x,y,w,h,r=24){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
 function panel(c,p,x,y,w,h,r=24){round(c,x,y,w,h,r);c.fillStyle=p.raised;c.fill();}
 function text(c,value,x,y,width,lineHeight,maxLines=20){
  const chars=Array.from(String(value??''));let line='',lines=0;
  for(let i=0;i<chars.length;i++){const char=chars[i];if(char==='\n'||(line&&c.measureText(line+char).width>width)){if(lines===maxLines-1){while(line&&c.measureText(line+'…').width>width)line=line.slice(0,-1);c.fillText(line+'…',x,y);return y+lineHeight;}c.fillText(line,x,y);y+=lineHeight;lines++;line='';}if(char!=='\n')line+=char;}
  if(line){c.fillText(line,x,y);y+=lineHeight;}return y;
 }
 function create(label){const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=4000;const c=canvas.getContext('2d'),p=palette();c.fillStyle=p.accent;c.font='600 40px '+DISPLAY;c.fillText('观象',72,104);c.font='16px '+FONT;c.fillText('LOOK ELEPHANT · 传统文化数字体验',72,137);c.textAlign='right';c.fillStyle=p.muted;c.font='18px '+FONT;c.fillText(label,928,103);c.textAlign='left';return {canvas,c,p};}
 function qr(c,p,payload,x,y,maxSize=204){
  if(typeof qrcodegen==='undefined')throw Error('二维码组件未就绪，请刷新后重试。');
  const code=qrcodegen.QrCode.encodeText(payload,qrcodegen.QrCode.Ecc.MEDIUM),quiet=4,scale=Math.max(1,Math.floor(maxSize/(code.size+quiet*2))),size=(code.size+quiet*2)*scale;
  // Only the plaque is rounded. Every QR module and its four-module quiet zone stay intact.
  round(c,x-8,y-8,size+16,size+16,20);c.fillStyle=p.qrBg;c.fill();c.fillStyle=p.qrInk;
  for(let row=0;row<code.size;row++)for(let col=0;col<code.size;col++)if(code.getModule(col,row))c.fillRect(x+(col+quiet)*scale,y+(row+quiet)*scale,scale,scale);
  return {x,y,size,version:code.version,payload,quietZone:quiet,background:p.qrBg,foreground:p.qrInk};
 }
 function footer(c,p,y,{payload='https://lookelephant.site/',title='扫码从公开首页开始',privacy='已隐藏称呼、生日与地点；格局及五行图仍可能透露个人信息，请自行决定是否分享。'}={}){
  panel(c,p,64,y,872,320,28);c.fillStyle=p.ink;c.font='600 23px '+FONT;c.fillText(title,88,y+48);c.fillStyle=p.muted;c.font='20px '+FONT;text(c,'免费文化与娱乐内容，不等于专业测评，不代表价值评判，不作为现实决策依据。',88,y+89,560,31,3);c.font='18px '+FONT;text(c,privacy,88,y+187,560,28,3);c.fillStyle=p.accent;c.font='18px '+FONT;c.fillText('lookelephant.site · 图片在本机生成',88,y+292);
  const code=qr(c,p,payload,688,y+44,236);c.textAlign='center';c.fillStyle=p.muted;c.font='15px '+FONT;c.fillText('公开页面 · 不含个人链接',688+code.size/2,y+302);c.textAlign='left';return {height:y+360,qr:code};
 }
 function finish(art,height){const {c,canvas,p}=art;c.save();c.globalCompositeOperation='destination-over';round(c,24,24,952,height-48,44);c.fillStyle=p.surface;c.fill();c.fillStyle=p.bg;c.fillRect(0,0,1000,height);c.restore();round(c,40,40,920,height-80,32);c.strokeStyle=p.line;c.lineWidth=1.5;c.stroke();const result=document.createElement('canvas');result.width=1000;result.height=height;result.getContext('2d').drawImage(canvas,0,0,1000,height,0,0,1000,height);return result;}
 window.GuanxiangShareArtwork={FONT,DISPLAY,palette,round,panel,text,create,qr,footer,finish};
})();
