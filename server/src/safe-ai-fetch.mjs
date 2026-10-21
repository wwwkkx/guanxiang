import {lookup} from 'node:dns/promises';
import {isIP} from 'node:net';
import {request} from 'node:https';

const trusted=new Set(['api.openai.com','api.anthropic.com','generativelanguage.googleapis.com','api.deepseek.com','dashscope.aliyuncs.com','api.x.ai']);
export function isPublicAddress(address){
  const host=String(address).replace(/^\[|\]$/g,'');
  if(isIP(host)===4){const [a,b,c]=host.split('.').map(Number);return !(a===0||a===10||a===127||a>=224||a===100&&b>=64&&b<=127||a===169&&b===254||a===172&&b>=16&&b<=31||a===192&&(b===168||b===0||b===2)||a===198&&(b===18||b===19||b===51&&c===100)||a===203&&b===0&&c===113);}
  if(isIP(host)===6){const normalized=new URL('https://['+host+']/').hostname.slice(1,-1);return /^[23]/.test(normalized)&&!/^2001:(db8|0):/.test(normalized)&&!normalized.startsWith('2001::')&&!normalized.startsWith('2002:');}
  return false;
}
export function validAiUrl(value){
  try{
    const u=new URL(value),host=u.hostname.toLowerCase().replace(/^\[|\]$/g,'');
    if(u.protocol!=='https:'||u.username||u.password||u.hash||u.search||u.port&&u.port!=='443')return false;
    if(isIP(host)){if(!isPublicAddress(host))return false;}
    else if(!/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/.test(host)||!host.includes('.')||host.endsWith('.local')||host.endsWith('.localhost')||host.endsWith('.internal'))return false;
    const extra=(process.env.AI_COMPATIBLE_HOSTS||'').split(',').map(v=>v.trim().toLowerCase()).filter(Boolean);
    return process.env.NODE_ENV!=='production'||trusted.has(host)||extra.includes(host);
  }catch{return false;}
}
// Resolve once, reject non-public records, then pin those exact addresses to the
// TLS request. A second DNS lookup or a redirect must not bypass the validation.
export async function safeAiFetch(value,options={}){
  if(!validAiUrl(value))throw Error('AI 接口地址不安全；生产环境的自定义域名须加入 AI_COMPATIBLE_HOSTS');
  const url=new URL(value),host=url.hostname.replace(/^\[|\]$/g,''),signal=options.signal;
  if(signal?.aborted)throw Object.assign(Error('请求已取消'),{name:'AbortError'});
  let addresses;
  try{
    addresses=isIP(host)?[{address:host,family:isIP(host)}]:await new Promise((resolve,reject)=>{
      // dns.lookup has no AbortSignal support. Stop waiting immediately when the
      // caller cancels; any eventual lookup result is ignored, never requested.
      let settled=false;
      const finish=(error,value)=>{if(settled)return;settled=true;signal?.removeEventListener('abort',abort);error?reject(error):resolve(value);};
      const abort=()=>finish(Object.assign(Error('请求已取消'),{name:'AbortError'}));
      signal?.addEventListener('abort',abort,{once:true});
      if(signal?.aborted){abort();return;}
      Promise.resolve().then(()=>lookup(host,{all:true})).then(value=>finish(null,value),error=>finish(error));
    });
  }catch(error){if(error.name==='AbortError')throw error;throw Error('无法解析 AI 服务地址');}
  if(signal?.aborted)throw Object.assign(Error('请求已取消'),{name:'AbortError'});
  if(!addresses.length||addresses.some(x=>!isPublicAddress(x.address)))throw Error('AI 服务地址解析到了非公网网络，已阻止请求');
  return new Promise((resolve,reject)=>{
    let done=false;const finish=(error,result)=>{if(done)return;done=true;signal?.removeEventListener('abort',abort);error?reject(error):resolve(result);};
    const req=request(url,{method:options.method||'GET',headers:options.headers,agent:false,lookup:(_host,opts,cb)=>opts.all?cb(null,addresses):cb(null,addresses[0].address,addresses[0].family)},res=>{
      if(res.statusCode>=300&&res.statusCode<400){finish(Error('AI 接口不允许重定向，请填写最终 HTTPS 地址'));res.destroy();req.destroy();return;}
      const chunks=[];let size=0;
      res.on('data',chunk=>{size+=chunk.length;if(size>2_000_000){finish(Error('AI 返回内容过大'));res.destroy();req.destroy();}else chunks.push(chunk);});
      res.on('end',()=>{const text=Buffer.concat(chunks).toString('utf8');finish(null,{ok:res.statusCode>=200&&res.statusCode<300,status:res.statusCode,text:async()=>text});});
      res.on('error',()=>finish(Error('读取 AI 响应失败')));
    });
    const abort=()=>{const error=Object.assign(Error('请求已取消'),{name:'AbortError'});finish(error);req.destroy(error);};
    signal?.addEventListener('abort',abort,{once:true});
    req.on('error',()=>finish(Error('AI 服务连接失败，请检查网络或服务商地址')));
    req.setTimeout(180000,abort);if(signal?.aborted){abort();return;}if(options.body)req.write(options.body);req.end();
  });
}
