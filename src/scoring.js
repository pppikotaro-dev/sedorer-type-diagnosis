export const VERSION = '4.1';
export const AXIS_KEYS = ['LE','PA','IC'];
export const CODES = ['LPI','LPC','LAI','LAC','EPI','EPC','EAI','EAC'];
export const AXES = [['ロジック','共感'],['計画','実践'],['自考','対話']];
export function validateQuestions(questions) {
  if (!Array.isArray(questions) || questions.length !== 15) throw new Error('15問の正本が必要です');
  questions.forEach((q,i) => {
    if (q.id !== i+1 || q.axis !== AXIS_KEYS[i%3] || typeof q.question !== 'string' || !q.question || q.options?.length !== 4) throw new Error('質問正本の構造が不正です');
    if (q.options.map(o=>o.id).join('')!=='ABCD' || q.options.some(o=>typeof o.text!=='string'||!o.text) || q.options.map(o=>o.score).sort((a,b)=>a-b).join(',')!=='-2,-1,1,2') throw new Error('選択肢が不正です');
  });
}
export function scoreAnswers(questions, answers) {
  validateQuestions(questions);
  if (!Array.isArray(answers) || answers.length !== 15) throw new Error('15問すべてに回答してください');
  const scores=[0,0,0], first=[0,0,0];
  for(let i=0;i<15;i++) {
    const option=questions[i].options.find(o=>o.id===answers[i]);
    if(!option) throw new Error('未回答または不正な回答があります');
    scores[i%3]+=option.score;
    if(i<3) first[i]=option.score;
  }
  return {version:VERSION,type:scores.map((s,i)=>AXIS_KEYS[i][(s===0?first[i]:s)>0?0:1]).join(''),scores,percent:scores.map(s=>50+5*s)};
}
export function validateResult(result) {
  if (!result || result.version!==VERSION || !CODES.includes(result.type) || !Array.isArray(result.scores) || result.scores.length!==3) throw new Error('結果データが不正です');
  result.scores.forEach((s,i)=>{
    if(!Number.isInteger(s)||s < -10||s > 10 || (s!==0 && result.type[i]!==AXIS_KEYS[i][s>0?0:1])) throw new Error('得点とタイプが一致しません');
  });
  // A zero score permits either axis letter: the authoritative answer scorer uses Q1/Q2/Q3.
  return {...result,percent:result.scores.map(s=>50+5*s)};
}
export function axisExplanation(explanations, axis, percentage) {
  if(!Number.isInteger(percentage)||percentage<0||percentage>100||percentage%5!==0) throw new Error('割合が不正です');
  const matches=explanations[axis]?.filter(x=>percentage>=x.min&&percentage<=x.max);
  if(matches?.length!==1) throw new Error('該当する軸解説がありません');
  return matches[0].text;
}
export function themeColor(logic) {
  return logic>=83?'#4975CB':logic>=67?'#79A7F5':logic>=34?'#F3E46B':logic>=18?'#F1ABCA':'#E56B9A';
}
export function lineMessage(name,url) { return `私の診断結果は『${name}』でした！🐈\n${url}`; }
