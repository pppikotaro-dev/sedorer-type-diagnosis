import {setupV43} from './v43-preview.js';
import {resultURL,resultFromHash} from './v43-result-link.js';
import {setupV43Sharing} from './v43-sharing.js';
import {setupResultImage} from './result-image.js';
import {scoreAnswers,validateQuestions,validateResult,axisExplanation,AXIS_KEYS,AXES,themeColor,lineMessage} from './scoring.js';
const q=s=>document.querySelector(s);
const node=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
const DRAFT='sedora.draft.v44.proposal1';
let answers=Array(15).fill(null),index=0,current=null,epoch=0,completed=false;
async function json(path){const r=await fetch(new URL(path,import.meta.url));if(!r.ok)throw new Error('必要なデータを読み込めません');return r.json();}
function status(text){q('#app-status').textContent=text;}
function saveDraft(){try{sessionStorage.setItem(DRAFT,JSON.stringify({answers,index,completed}));}catch{status('このブラウザでは回答を保存できません。再読み込みすると回答が消えます。');}}
let clearResultImage=()=>{},clearV43=()=>{};
function switchScreen(id){clearResultImage();clearV43();for(const name of ['start-screen','question-screen','result','missing-screen'])q('#'+name).hidden=name!==id;q('#load-status').hidden=true;window.scrollTo(0,0);}
function clearHash(){history.replaceState(null,'',location.pathname+location.search);}
function resetChecks(){document.querySelectorAll('#checks input').forEach(e=>e.checked=false);q('#count').textContent='0';}
async function start(){
 const [questions,original,explanations,layout,hints]=await Promise.all([json('./data/questions-v44.json'),json('./data/results.json'),json('./data/axis_explanations.json'),json('./data/image-layout.json'),json('./data/self_hints.json')]);
 validateQuestions(questions);
 const results=original;
 const sharing=setupV43Sharing(original);
 const v43=setupV43(await json('./data/v43-candidates.json'),original,layout,selected=>sharing.setPoints(selected));
 clearV43=()=>{sharing.reset();v43.reset();};
 clearResultImage=setupResultImage(()=>current,type=>results[type],layout);
 for(const [code,r] of Object.entries(results)){
  if(!original[code]||!r.name.endsWith('せどらー')||r.self_check?.length!==10||r.strengths?.length!==5)throw new Error('結果原稿が不正です');
 }
 const frame=node('div');frame.className='character-frame';q('#character').before(frame);frame.append(q('#character'));const earCover=node('span');earCover.className='ear-cover';earCover.setAttribute('aria-hidden','true');frame.append(earCover);
 function fitCharacter(){if(!current||q('#result').hidden)return;const {canvas,bounds:[l,t,r,b]}=layout[current.type];const scale=Math.min(frame.clientWidth/(r-l),frame.clientHeight/(b-t));Object.assign(q('#character').style,{width:`${canvas[0]*scale}px`,height:`${canvas[1]*scale}px`,left:`${(frame.clientWidth-(r+l)*scale)/2}px`,top:`${(frame.clientHeight-(b+t)*scale)/2}px`});earCover.hidden=current.type!=='EAC';Object.assign(earCover.style,{left:`${(frame.clientWidth-(r+l)*scale)/2+90*scale}px`,top:`${(frame.clientHeight-(b+t)*scale)/2+590*scale}px`,width:`${135*scale}px`,height:`${160*scale}px`});}
 new ResizeObserver(fitCharacter).observe(frame);
 function home(){epoch++;current=null;switchScreen('start-screen');q('#result-number').textContent='START';q('#resume').hidden=!answers.some(Boolean);document.title='あなたは何せどらー？';}
 function question(){epoch++;current=null;switchScreen('question-screen');const item=questions[index];q('#result-number').textContent='QUESTION';q('#question-counter').textContent=`QUESTION ${String(index+1).padStart(2,'0')} / 15`;q('#question-text').textContent=item.question;q('#progress').replaceChildren();q('#progress').setAttribute('aria-valuenow',answers.filter(Boolean).length);q('#progress').setAttribute('aria-valuetext',`${answers.filter(Boolean).length}問回答済み、全15問`);
  questions.forEach((_,i)=>{const seg=node('span');seg.className=[answers[i]?'answered':'',i===index?'current':''].join(' ');q('#progress').append(seg);});
  q('#left-idea').textContent=item.left;
  q('#right-idea').textContent=item.right;
  const scores=item.reverse?[-2,-1,1,2]:[2,1,-1,-2];
  const labels=['左に近い','どちらかといえば左','どちらかといえば右','右に近い'];
  q('#options').replaceChildren();
  scores.forEach((score,position)=>{
   const option=item.options.find(o=>o.score===score);
   const label=node('label'),input=node('input');
   input.type='radio';
   input.name='answer';
   input.value=option.id;
   input.checked=answers[index]===option.id;
   input.setAttribute('aria-label',labels[position]+'、'+(position<2?item.left:item.right));
   input.addEventListener('change',()=>{
    answers[index]=option.id;
    completed=false;
    saveDraft();
    q('#next').disabled=false;
    q('#progress').children[index].classList.add('answered');
    const count=answers.filter(Boolean).length;
    q('#progress').setAttribute('aria-valuenow',count);
    q('#progress').setAttribute('aria-valuetext',count+'問回答済み、全15問');
   });
   label.append(input,node('span'));
   q('#options').append(label);
  });
  q('#back').disabled=index===0;q('#next').disabled=!answers[index];q('#next').textContent=index===14?'診断結果を見る':'次へ';q('#question-text').focus({preventScroll:true});saveDraft();
 }
 function show(result,{shared=false}={}){epoch++;current=validateResult(result);switchScreen('result');const d=results[current.type];document.title=d.name+' | 診断結果';q('#result-number').textContent='';q('#type-code').textContent='YOUR TYPE / '+current.type;q('#character').src=original[current.type].image;q('#character').alt=d.name;fitCharacter();
  document.querySelectorAll('[data-field]').forEach(el=>{const value=d[el.dataset.field];el.textContent=Array.isArray(value)?value.join('・'):value;});
  document.querySelectorAll('[data-hint]').forEach(el=>{el.textContent=hints[current.type][el.dataset.hint];});
  q('#axis-summary').textContent=[current.type[0]==='L'?'根拠':'共感',current.type[1]==='P'?'計画':'実践',current.type[2]==='I'?'自考':'対話'].join(' × ');q('.hero').style.background=themeColor(current.percent[0]);q('.hero').style.color=current.percent[0]>=83?'#000000':'#192033';q('#axes').replaceChildren();
  AXES.forEach(([left,right],i)=>{const ends=node('div');ends.className='ends';ends.append(node('span',`${left} ${current.percent[i]}%`),node('span',`${right} ${100-current.percent[i]}%`));const bar=node('div');bar.className='bar';bar.setAttribute('aria-hidden','true');const fill=node('span');fill.style.width=current.percent[i]+'%';bar.append(fill);const explanation=node('p',axisExplanation(explanations,AXIS_KEYS[i],current.percent[i]));explanation.className='axis-explanation';q('#axes').append(ends,bar,explanation);});
  q('#check-title').textContent=d.name+'あるある';q('#checks').replaceChildren();d.self_check.forEach(text=>{const label=node('label'),input=node('input');input.type='checkbox';label.append(input,document.createTextNode(text));q('#checks').append(label);});resetChecks();q('#edit-answers').hidden=shared;q('#restart').textContent=shared?'自分も診断する':'もう一度診断する';q('#result-share-status').textContent='';q('#result-link-fallback').hidden=true;const v43Active=v43.render(current);sharing.setResult(current,v43Active);fitCharacter();q('[data-field="name"]').focus({preventScroll:true});
 }
 // Restore only validated option IDs; never score a partially answered draft.
 try{const draft=JSON.parse(sessionStorage.getItem(DRAFT)||'null');if(draft&&Array.isArray(draft.answers)&&draft.answers.length===15&&draft.answers.every((a,i)=>a===null||questions[i].options.some(o=>o.id===a))&&Number.isInteger(draft.index)&&draft.index>=0&&draft.index<15){answers=draft.answers;index=draft.index;completed=draft.completed===true&&answers.every(Boolean);}}catch{status('保存された回答を読み込めませんでした。新しく診断できます。');}
 q('#begin').onclick=()=>{answers=Array(15).fill(null);index=0;completed=false;clearHash();question();};q('#resume').onclick=()=>{clearHash();question();};q('#pause').onclick=home;
 q('#back').onclick=()=>{if(index>0){index--;question();}};
 q('#question-form').onsubmit=event=>{event.preventDefault();if(!answers[index])return;if(index<14){index++;question();}else{try{const result=scoreAnswers(questions,answers);completed=true;saveDraft();show(result);}catch(error){status(error.message);}}};
 q('#edit-answers').onclick=()=>{clearHash();index=0;question();};q('#restart').onclick=()=>{clearHash();answers=Array(15).fill(null);index=0;completed=false;saveDraft();home();};q('#missing-home').onclick=()=>{clearHash();home();};
 q('#checks').onchange=()=>{q('#count').textContent=String(document.querySelectorAll('#checks input:checked').length);};q('#reset-checks').onclick=resetChecks;
 function sharedRoute(){
  if(!location.hash){if(completed)show(scoreAnswers(questions,answers));else home();return;}
  try{show(resultFromHash(location.hash),{shared:true});}
  catch(error){epoch++;current=null;switchScreen('missing-screen');q('#missing-message').textContent=error.message;}
 }
 q('#copy-result-link').onclick=async()=>{
  if(!current)return;
  const url=resultURL(current,location.href,location.hash.startsWith('#r=v42.'));
  try{await navigator.clipboard.writeText(url);q('#result-share-status').textContent='結果URLをコピーしました。';}
  catch{q('#result-link-fallback').hidden=false;q('#result-link-fallback').value=url;q('#result-link-fallback').focus();q('#result-link-fallback').select();q('#result-share-status').textContent='選択されたURLをコピーしてください。';}
 };
 window.addEventListener('hashchange',sharedRoute);
 sharedRoute();

}
start().catch(error=>{for(const name of ['start-screen','question-screen','result','missing-screen'])q('#'+name).hidden=true;q('#load-status').hidden=false;q('#load-status').textContent='読み込みに失敗しました。通信環境を確認して再読み込みしてください。'+error.message;q('#load-status').setAttribute('role','alert');});
