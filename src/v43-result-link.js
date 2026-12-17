import {resultURL as legacyURL,resultFromHash as legacyResult} from './result-link.js';

// Version the copy separately from the unchanged V4.1 score model.
// A URL includes only the type and three scores, never point selections.
export function resultURL(result, base, legacy=false){
 const page=new URL('./',base);
 const url=legacyURL(result,page.href);
 return legacy?url:url.replace('#r=v42.','#r=v44.');
}
export function resultFromHash(hash){
 if(/^#r=v4[34]\./.test(hash))return legacyResult(hash.replace(/^#r=v4[34]\./,'#r=v42.'));
 return legacyResult(hash);
}
export function isV43View(hash){return !hash||/^#r=v4[34]\./.test(hash);}
