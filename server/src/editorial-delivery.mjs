import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { buildEditorialManifest, EDITORIAL_MODULES } from './editorial-manifest.mjs';
import { sanitizeEditorialEntry, EDITORIAL_POLICY_VERSION } from './editorial-policy.mjs';

const raw=JSON.parse(readFileSync(new URL('../content/editorial-copy.json',import.meta.url),'utf8'));
const moduleNames=new Set(EDITORIAL_MODULES);
const version=`${raw.version}/${EDITORIAL_POLICY_VERSION||'conditional-v1'}`;
const manifest=buildEditorialManifest(raw,version);
const responseCache=new Map();
const MAX_KEYS=manifest.limits.keysPerRequest;
const tag=body=>'"'+createHash('sha256').update(body).digest('base64url').slice(0,24)+'"';
const manifestBody=JSON.stringify(manifest),manifestEtag=tag(manifestBody);

// A lossless wire dictionary shares repeated text fragments and property names.
// The canonical policy schema stays complete for AI, learning and UI consumers.
export function packEditorialEntries(entries){
  const strings=[],indexes=new Map();
  const index=value=>{if(!indexes.has(value)){indexes.set(value,strings.length);strings.push(value);}return indexes.get(value);};
  const encode=value=>{
    if(typeof value==='string')return [0,...value.split(/([，。！？；：、\s]+)/u).filter(Boolean).map(index)];
    if(Array.isArray(value))return [1,...value.map(encode)];
    if(value&&typeof value==='object')return [2,...Object.entries(value).flatMap(([key,item])=>[index(key),encode(item)])];
    return value;
  };
  const packed=encode(entries);
  return {wire:'dict-v1',strings,entries:packed};
}

function reply(req,res,status,data,headers={}){
  const body=typeof data==='string'?data:JSON.stringify(data);
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff','Cache-Control':'no-store',...headers});
  res.end(req.method==='HEAD'||status===304?undefined:body);
  return true;
}

/** Public, bounded and rate-limited. It makes bulk scraping harder, not impossible. */
export async function editorialDelivery(req,res,path,{rate}={}){
  if(path!=='/api/editorial')return false;
  if(!['GET','HEAD'].includes(req.method))return reply(req,res,405,{error:'文案接口仅支持 GET 或 HEAD'},{Allow:'GET, HEAD'});
  if(typeof rate!=='function'||!rate(req,'editorial-delivery',180,60_000))return reply(req,res,429,{error:'文案加载过于频繁，请稍后重试'},{'Retry-After':'60'});
  let url;
  try{url=new URL(req.url,'http://localhost');}catch{return reply(req,res,400,{error:'请求地址无效'});}
  if(Buffer.byteLength(url.search)>manifest.limits.queryBytes)return reply(req,res,414,{error:'文案查询过长'});
  const allowed=new Set(['module','keys','wire']);
  if([...url.searchParams.keys()].some(name=>!allowed.has(name))||url.searchParams.getAll('module').length!==1||url.searchParams.getAll('keys').length>1||url.searchParams.getAll('wire').length>1)return reply(req,res,400,{error:'请明确指定一个文案模块及条目'});
  const wire=url.searchParams.get('wire');
  if(wire!==null&&wire!=='dict-v1')return reply(req,res,400,{error:'不支持这个文案传输格式'});
  const module=url.searchParams.get('module');
  let body,etag;
  if(module==='manifest'){
    if(url.searchParams.has('keys')||wire!==null)return reply(req,res,400,{error:'目录请求不接受文案条目或编码'});
    body=manifestBody;etag=manifestEtag;
  }else{
    if(!moduleNames.has(module))return reply(req,res,404,{error:'文案模块不存在'});
    const keyText=url.searchParams.get('keys')||'';
    const keys=keyText.split(',');
    if(!keyText||keys.some(key=>!key||key.length>80)||keys.length>MAX_KEYS||new Set(keys).size!==keys.length)return reply(req,res,400,{error:`每次需指定 1–${MAX_KEYS} 个不同的文案条目`});
    const paths=keys.map(key=>key.split('/'));
    if(paths.some(([key,child,...rest])=>rest.length||!Object.hasOwn(raw[module],key)||(child!==undefined&&(!['placements','periodGods'].includes(module)||!child||!Object.hasOwn(raw[module][key],child)))))return reply(req,res,404,{error:'文案条目不存在'});
    const cacheKey=(wire||'plain')+'\0'+module+'\0'+[...keys].sort().join('\0');
    const cached=responseCache.get(cacheKey);
    if(cached){body=cached.body;etag=cached.etag;}
    else{
      const entries={};
      for(const [key,child] of paths){
        if(child===undefined)entries[key]=sanitizeEditorialEntry(module,key,raw[module][key]);
        else{
          const selected=sanitizeEditorialEntry(module,key,{[child]:raw[module][key][child]});
          entries[key]={...entries[key],...selected};
        }
      }
      body=JSON.stringify({version,module,keys,...wire?packEditorialEntries(entries):{entries}});etag=tag(body);
      // Bound the process cache; requests cannot accumulate every possible subset.
      if(responseCache.size>=256)responseCache.delete(responseCache.keys().next().value);
      responseCache.set(cacheKey,{body,etag});
    }
  }
  const headers={'Cache-Control':'public, max-age=300, stale-while-revalidate=600',ETag:etag,Vary:'Accept-Encoding, Origin'};
  if(String(req.headers?.['if-none-match']||'').split(',').map(value=>value.trim().replace(/^W\//,'')).includes(etag))return reply(req,res,304,'',headers);
  return reply(req,res,200,body,headers);
}
