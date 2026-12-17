import {isV43View} from './v43-result-link.js';
// Candidate-only composition. Baseline v42 copy and result URLs remain unchanged.
export function setupV43(copies,originals,layouts,onPointsChange=()=>{}){
 const q=s=>document.querySelector(s);
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
 const originalAbout=q('[data-field="description"]').closest('section'),originalHints=q('[data-hint="information"]').closest('section');
 const hero=q('.hero'),character=q('#character'),characterNext=character.nextElementSibling;
 const overview=el('div',null,'hero-overview'),compactAxes=el('div',null,'hero-axes');
 compactAxes.setAttribute('aria-label','3軸の回答割合');overview.hidden=true;overview.append(compactAxes);q('#axis-summary').before(overview);
 const axisNote=q('#axes').nextElementSibling,self=q('#self-check'),oldKicker=self.querySelector('.kicker').textContent;
 const section=(id,kicker,title)=>{const s=el('section');s.id=id;s.hidden=true;s.append(el('div',kicker,'kicker'),el('h2',title));return s;};
 const about=section('v43-about','02 / ABOUT YOU','あなたはこんな人');
 const description=el('p'),reference=el('p',null,'note'),balanced=el('p',null,'balanced-note');about.append(description,reference,balanced);
 const points=section('v43-points','03 / YOUR POINTS','あなたのつまずきポイント'),intro=el('p'),pointCards=el('div');const prompt=el('p',null,'check-prompt'),checkNote=el('p',null,'note');
 const selectedBox=el('div',null,'selected-points');selectedBox.id='selected-points';selectedBox.hidden=true;selectedBox.setAttribute('aria-live','polite');
 const selectedList=el('ul');selectedBox.append(el('h3','今のあなたが気になっているポイント'),selectedList);
 points.append(intro,prompt,checkNote,pointCards,selectedBox);
 let visibleCopy=null;
 function updateSelection(){
  const ids=[...pointCards.querySelectorAll('input:checked')].map(i=>i.value);
  const selected=visibleCopy?visibleCopy.points.filter(p=>ids.includes(p.id)):[];
  selectedList.replaceChildren(...selected.map(p=>el('li',p.title)));selectedBox.hidden=selected.length===0;onPointsChange(selected);
 }
 function resetPointChecks(){pointCards.querySelectorAll('input').forEach(i=>i.checked=false);updateSelection();}
 pointCards.addEventListener('change',updateSelection);
 const hints=section('v43-hints','04 / YOUR HINTS','つまずきを乗り越えるヒント'),hintCards=el('div');hints.append(hintCards);
 const strengths=section('v43-strengths','05 / YOUR STRENGTHS','あなたが活かせる強み'),strengthIntro=el('p'),list=el('ul',null,'strength-list');strengths.append(strengthIntro,list);
 const closing=section('v43-closing','07 / NEXT STEP','次の一歩に'),closingText=el('p');closing.append(closingText);
 for(const s of [about,points,hints,strengths])self.before(s);self.after(closing);
 const sections=[about,points,hints,strengths,closing];
 const render=result=>{
  const copy=copies[result.type];
  // A legacy #r=v42 link always shows the legacy copy, even on this preview page.
  const active=Boolean(copy)&&isV43View(location.hash);
  visibleCopy=active?copy:null;
  q('#result').classList.toggle('v43-compact-result',active);
  hero.classList.toggle('long-type',active&&originals[result.type].name.length>9);
  overview.hidden=!active;axisNote.hidden=active;
  const frame=q('.character-frame'),catchphrase=q('[data-field="catchphrase"]');
  if(active){
   overview.prepend(frame);frame.after(catchphrase);compactAxes.replaceChildren();
   const [l,t,r,b]=layouts[result.type].bounds;frame.style.aspectRatio=`${r-l} / ${b-t}`;
   for(const item of q('#axes').children)if(item.classList.contains('ends')||item.classList.contains('bar'))compactAxes.append(item.cloneNode(true));
   q('#axes').querySelectorAll('.axis-explanation').forEach((p,i)=>p.before(el('h3',copy.topics[i],'axis-topic')));
   description.textContent=copy.description;reference.textContent=copy.reference;balanced.textContent=copy.balanced;balanced.hidden=!result.percent.includes(50);
   intro.textContent=copy.intro;prompt.textContent=copy.checkPrompt;checkNote.textContent=copy.checkNote;pointCards.replaceChildren();hintCards.replaceChildren();
   for(const p of copy.points){
    const card=el('article',null,'point-card');card.id='point-'+p.id;const label=el('label',null,'point-check-label'),input=el('input');input.type='checkbox';input.name='stumble-point';input.value=p.id;input.id='check-point-'+p.id;input.setAttribute('aria-label','POINT '+p.id+' '+p.title);label.htmlFor=input.id;
    const title=el('h3',p.title);label.append(input,title);card.append(el('div','POINT '+p.id,'card-label'),label,el('p',p.scene));
    const jump=el('a','HINT '+p.id+'を見る →');jump.href='#hint-'+p.id;
    jump.onclick=e=>{e.preventDefault();const target=q('#hint-'+p.id);target.scrollIntoView({block:'start'});target.focus({preventScroll:true});};card.append(jump);pointCards.append(card);
    const hint=el('article',null,'hint-card');hint.id='hint-'+p.id;hint.tabIndex=-1;hint.append(el('div','HINT '+p.id+' / POINT '+p.id+'に対応','card-label'),el('h3',p.hintTitle),el('p',p.hint));hintCards.append(hint);
   }
   strengthIntro.textContent=copy.strengthIntro;list.replaceChildren(...originals[result.type].strengths.map(t=>el('li',t)));closingText.textContent=copy.closing;
  }else{hero.insertBefore(frame,characterNext);hero.insertBefore(catchphrase,overview);frame.style.aspectRatio='';compactAxes.replaceChildren();}
  originalAbout.hidden=active;originalHints.hidden=active;for(const s of sections)s.hidden=!active;
  self.querySelector('.kicker').textContent=active?'06 / SELF CHECK':oldKicker;
  resetPointChecks();
  return active;
 };
 return {render,reset:resetPointChecks};
}
