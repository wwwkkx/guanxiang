// One policy implementation is used by server delivery and the browser fallback.
import '../../web/dist/editorial-policy.js';
const policy=globalThis.GuanxiangEditorialPolicy;
export const EDITORIAL_POLICY_VERSION=policy.version;
export const EDITORIAL_AUTHOR=policy.author;
export const EDITORIAL_DISCLAIMER=policy.disclaimer;
export const sanitizeEditorialEntry=(module,key,value)=>policy.sanitizeEntry(module,key,value);
export const editorialTextAllowed=value=>policy.isSafeText(value);
export const conditionalEditorialReading=(name,context)=>policy.conditionalReading(name,context);
export {policy as editorialPolicy};
