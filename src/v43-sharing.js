import {lineMessage} from './scoring.js';
import {resultURL} from './v43-result-link.js';

export function setupV43Sharing(originals){
 const q=s=>document.querySelector(s),panel=document.createElement('div');panel.id='v43-share-options';panel.hidden=true;
 panel.innerHTML=`<fieldset><legend>LINEで共有する内容</legend>
 <label><input type="radio" name="point-share-mode" value="result" checked>診断結果のみ</label>
 <label><input type="radio" name="point-share-mode" value="points">診断結果＋チェックしたつまずきポイント</label>
 </fieldset><p class="note" id="point-share-help">チェック内容は、追加する方を選んだ場合だけ共有文に入ります。結果URLには含まれません。</p>
 <h3>送信前に内容を確認</h3><pre id="line-share-preview" aria-live="polite"></pre>`;
 q('#line-share').before(panel);
 const only=panel.querySelector('[value="result"]'),include=panel.querySelector('[value="points"]'),preview=q('#line-share-preview');
 let result=null,active=false,points=[];
 function update(){
  if(!result)return;
  include.disabled=points.length===0;
  if(include.disabled)only.checked=true;
  let message=lineMessage(originals[result.type].name,resultURL(result,location.href,!active));
  if(active&&include.checked&&points.length)message+='\n\n今のあなたが気になっているポイント\n'+points.map(p=>'・'+p.title).join('\n');
  preview.textContent=message;
  q('#line-share').href='https://line.me/R/share?text='+encodeURIComponent(message);
 }
 panel.addEventListener('change',update);
 function reset(){result=null;active=false;points=[];only.checked=true;include.disabled=true;panel.hidden=true;preview.textContent='';q('#line-share').removeAttribute('href');}
 return {
  reset,
  setResult(value,isActive){reset();result=value;active=isActive;panel.hidden=!active;update();},
  setPoints(selected){points=selected.slice();update();}
 };
}
