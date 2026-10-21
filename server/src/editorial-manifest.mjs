/* A public catalog describes available names and data shapes, never the raw copy. */
export const EDITORIAL_MODULES = Object.freeze([
  'tone','tenGods','placements','statusModifiers','tenGodPairs','dayMasters',
  'monthCommands','dayMasterMonthPairs','elementStates','elementFlows','patterns',
  'timeScales','periodGods','stemBranchRelations','climatePatterns','lifeTopics',
  'evidenceLevels','eventTemplates','hiddenStemBranches','exposureStates',
  'shenSha','shenShaRules','glossary','languageRules'
]);

const plain = value => value && typeof value === 'object' && !Array.isArray(value);
function shape(value){
  if(Array.isArray(value))return [];
  if(!plain(value))return typeof value === 'number' ? 0 : typeof value === 'boolean' ? false : '';
  return Object.fromEntries(Object.entries(value).filter(([key])=>!['__proto__','constructor','prototype'].includes(key)).map(([key,item])=>[key,shape(item)]));
}
function union(target,value){
  if(!plain(target)||!plain(value))return target;
  for(const [key,item] of Object.entries(value)){
    if(['__proto__','constructor','prototype'].includes(key))continue;
    if(!Object.hasOwn(target,key))target[key]=shape(item);
    else if(plain(target[key])&&plain(item))union(target[key],item);
  }
  return target;
}

export function buildEditorialManifest(library,version=library.version){
  const catalogs={},schemas={},metadata={tenGodPairs:{},hiddenStemBranches:{}};
  for(const module of EDITORIAL_MODULES){
    const source=library[module];
    if(!plain(source))throw Error(`Editorial module is missing: ${module}`);
    catalogs[module]=Object.keys(source);
    const values=Object.values(source);
    schemas[module]=values.reduce((schema,item)=>union(schema,item),shape(values[0]));
  }
  for(const [key,item] of Object.entries(library.tenGodPairs))metadata.tenGodPairs[key]={grade:item.grade,gods:item.gods};
  for(const [key,item] of Object.entries(library.hiddenStemBranches))metadata.hiddenStemBranches[key]={stems:item.stems};
  return {version,catalogs,schemas,metadata,limits:{keysPerRequest:8,queryBytes:4096},delivery:'selected-entries'};
}
