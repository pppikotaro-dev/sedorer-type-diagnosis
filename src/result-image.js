import {validateResult,AXES,themeColor} from './scoring.js';

// Render a data-driven summary locally; no upload, external font or image service.
export async function resultImage(result, copy, layout) {
  const valid=validateResult(result);
  await document.fonts.ready;
  const image=new Image();image.src=copy.image;await image.decode();
  const canvas=document.createElement('canvas');canvas.width=900;canvas.height=1200;
  const c=canvas.getContext('2d');if(!c)throw new Error('Canvas unavailable');
  const ink='#192033';
  const box=(x,y,w,h,r,fill,stroke=false)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=ink;c.lineWidth=3;c.stroke();}};
  const text=(value,x,y,size=30,align='center',weight=800,max=760)=>{
    c.textAlign=align;c.fillStyle=ink;
    do{c.font=`${weight} ${size}px system-ui, sans-serif`;if(c.measureText(value).width<=max)break;size--;}while(size>16);
    c.fillText(value,x,y);
  };
  c.fillStyle='#f5f5f5';c.fillRect(0,0,900,1200);
  text('あなたは何せどらー？',450,70,32);
  box(48,108,810,555,30,ink);box(40,100,810,555,30,themeColor(valid.percent[0]),true);
  text('YOUR TYPE / '+valid.type,450,150,22);
  const {bounds:[l,t,r,b]}=layout;
  const scale=Math.min(390/(r-l),310/(b-t));
  const x=450-(r-l)*scale/2,y=180+(310-(b-t)*scale)/2;
  c.drawImage(image,l,t,r-l,b-t,x,y,(r-l)*scale,(b-t)*scale);
  // Match the approved web display: plain ear cup, without the former paw mark.
  if(valid.type==='EAC'){
    const left=x+(90-l)*scale,top=y+(590-t)*scale,w=135*scale,h=160*scale;
    const fill=c.createLinearGradient(left,top,left+w,top+h);fill.addColorStop(0,'#9697a7');fill.addColorStop(1,'#8c8d9e');
    c.beginPath();c.ellipse(left+w/2,top+h/2,w/2,h/2,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
  }
  text(copy.name,450,550,52);
  text(copy.catchphrase,450,605,27,'center',700,730);
  text('あなたの3つの傾向',450,724,30);
  valid.percent.forEach((p,i)=>{
    const y=785+i*112;
    text(`${AXES[i][0]} ${p}%`,65,y,29,'left',800,365);
    text(`${AXES[i][1]} ${100-p}%`,835,y,29,'right',800,365);
    c.save();c.beginPath();c.roundRect(65,y+20,770,25,13);c.clip();
    c.fillStyle='#F1ABCA';c.fillRect(65,y+20,770,25);
    c.fillStyle='#79A7F5';c.fillRect(65,y+20,770*p/100,25);c.restore();
  });
  text('回答傾向を表す目安です。能力の優劣を示すものではありません。',450,1110,21,'center',500);
  text('せどらータイプ診断',450,1160,23);
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG unavailable')),'image/png'));
}

export function setupResultImage(getResult,getCopy,layouts){
  const q=s=>document.querySelector(s),button=q('#save-result'),panel=q('#saved-image-panel'),status=q('#saved-image-status');
  let url=null,request=0;
  const clear=()=>{request++;panel.hidden=true;status.textContent='';q('#saved-image').removeAttribute('src');q('#download-result-image').removeAttribute('href');if(url)URL.revokeObjectURL(url);url=null;button.disabled=false;button.textContent='結果を保存';};
  q('#close-saved-image').onclick=()=>{clear();button.focus();};
  button.onclick=async()=>{
    clear();const result=getResult();if(!result)return;
    const ticket=request;button.disabled=true;button.textContent='画像を作成中…';
    try{
      const blob=await resultImage(result,getCopy(result.type),layouts[result.type]);
      if(ticket!==request)return;
      url=URL.createObjectURL(blob);
      const link=q('#download-result-image');link.href=url;link.download=`sedorer-${result.type}.png`;
      q('#saved-image').src=url;q('#saved-image').alt=`${getCopy(result.type).name}：${result.percent.map((p,i)=>`${AXES[i][0]}${p}%・${AXES[i][1]}${100-p}%`).join('、')}`;
      panel.hidden=false;status.textContent='画像を作成しました。保存が始まらない場合は、下の画像を長押しするか「画像をダウンロード」を押してください。';
      link.click();
    }catch{if(ticket===request)status.textContent='画像を作成できませんでした。通信環境を確認して、もう一度お試しください。';}
    finally{if(ticket===request){button.disabled=false;button.textContent='結果を保存';}}
  };
  return clear;
}
