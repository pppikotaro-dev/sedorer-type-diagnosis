import {validateResult, VERSION} from './scoring.js';
const PREFIX='#r=v42.';
export function resultURL(result, base) {
  const r=validateResult(result),url=new URL(base);
  if(!['http:','https:'].includes(url.protocol))throw new Error('共有URLの形式が不正です');
  url.search='';url.hash=PREFIX+r.type+'.'+r.scores.join('.');
  return url.href;
}
export function resultFromHash(hash) {
  const match=/^#r=v42\.([LE][PA][IC])\.(-?(?:[0-9]|10))\.(-?(?:[0-9]|10))\.(-?(?:[0-9]|10))$/.exec(hash);
  if(!match)throw new Error('この結果URLは形式が正しくないか、対応していないバージョンです。');
  return validateResult({version:VERSION,type:match[1],scores:match.slice(2).map(Number)});
}
