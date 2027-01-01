// node tools/fieldnotes/package.cjs <empty directory outside this repository>
// Builds portable HTML, static hosting, and non-destructive add-on assets.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const root=path.resolve(__dirname,'../..');
const web=path.join(root,'web/dist');
const read=(name)=>fs.readFileSync(path.resolve(web,name),'utf8').replace(/\r\n?/g,'\n');
const uri=(name,type)=>'data:'+type+';base64,'+fs.readFileSync(path.resolve(web,name)).toString('base64');
const hash=s=>"'sha256-"+createHash('sha256').update(s,'utf8').digest('base64')+"'";
const home='https://lookelephant.site/';
const doc=read('field.html');
const img='fieldnotes/teaching.jpg',ico='icon-192.png',theme='gx-design.css';
const styles=[...doc.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(x=>x[1]);
const scripts=[...doc.matchAll(/<script defer src="([^"]+)"><\/script>/g)].map(x=>x[1]);
const notice=['../../LICENSE','../../NOTICE','lunar-LICENSE.txt'].map(read).join('\n\n');
function outside(s) {
  return s.replace('href="/" aria-label="回到觀象主站"','href="'+home+'" aria-label="回到觀象主站"')
          .replace('href="learn.html"','href="'+home+'learn.html"');
}
function build(dir){
  if(!dir)throw new Error('Provide an empty output directory');
  const out=path.resolve(dir);
  fs.mkdirSync(out,{recursive:true});
  if(fs.readdirSync(out).length||fs.realpathSync(out).startsWith(root+path.sep))throw new Error('Use a new empty directory outside the project');
  const write=(rel,data)=>{
    const target=path.join(out,rel);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.writeFileSync(target,data,{flag:'wx'});
  };
  if(!scripts.includes('fieldnotes/desk.js')||styles.length!==2)throw new Error('Check application manifest');
  for(const [kind,isSite] of [['site/',true],['extension/',false]]){
    let html=doc;
    for(const resource of new Set([...styles,...scripts,img,ico])){
      const dest=resource===theme||resource===ico?'fieldnotes/'+resource:resource;
      if(dest!==resource)html=html.replaceAll('"'+resource+'"','"'+dest+'"');
      write(kind+dest,fs.readFileSync(path.join(web,resource)));
    }
    write(kind+'fieldnotes/NOTICE.txt',notice);
    write(kind+(isSite?'index.html':'field.html'),isSite?outside(html):html);
  }
  const js=scripts.map(read).join('\n;\n').replaceAll(img,uri(img,'image/jpeg'));
  const css=styles.map(read).join('\n');
  if(/<\/script/i.test(js)||/<\/style/i.test(css))throw new Error('Embedded source has HTML closing tags; revise the bundler');
  const credit=notice.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  let html=outside(doc).replace(/\s*<script defer src="[^"]+"><\/script>/g,'')
    .replace(/\s*<link rel="stylesheet" href="[^"]+">/g,'')
    .replaceAll(ico,uri(ico,'image/png'))
    .replace("script-src 'self'; style-src 'self'",'script-src '+hash(js)+'; style-src '+hash(css))
    .replace("img-src 'self' data:; font-src 'self'; connect-src 'none'; media-src 'self'","img-src data:; font-src 'none'; connect-src 'none'; media-src 'none'")
    .replace('</head>',()=>'<style>'+css+'</style>\n</head>')
    .replace('</body>',()=>'<template id="license">'+credit+'</template>\n<script>'+js+'</script></body>');
  write('Guanxiang.html',html);
  return {scripts:scripts.length,styles:styles.length,portableBytes:Buffer.byteLength(html)};
}
if(require.main===module)console.log(build(process.argv[2]));
module.exports={build};
