"use strict";
(()=>{
const info=[["가사형","손바닥 먼지흡입"],["집사형","차·음료 보온"],["오락형","콘솔 게임 연동"],["상담형","체향 변경"],["작가형","실시간 받아쓰기"],["경호형","방범 사이렌"],["운동형","운동 전문 코칭"],["정비형","손목 멀티공구"],["연애형","전신 온열"],["요리형","손바닥 조리열판"],["탐정형","분실물 탐색"],["교육형","자동 오답노트"],["무용형","댄스 자세교정"],["의료형","생체신호 측정"],["모델형","맞춤 코디 추천"],["비서형","회의록 자동생성"],["간병형","진동 안마"],["안내형","맛집 내비"],["음악형","내장 주크박스"],["바텐더형","복부 미니냉장고"],["연구형","눈 현미경"],["영업형","최저가 검색"],["배우형","성대모사"],["구조형","고용량 보조배터리"]];
const {units,showImage}=window.remate;
const $=id=>document.getElementById(id),stage=$("cup-stage"),round=$("cup-round"),tools=$("cup-tools"),undo=$("cup-undo"),section=$("worldcup");
const reduced=matchMedia("(prefers-reduced-motion:reduce)");
const no=i=>String(i+1).padStart(2,"0"),face=i=>`face-${no(i)}.webp?v=5`;
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const portrait=i=>{const m=new Image();m.src=face(i);m.alt="";m.width=720;m.height=742;m.draggable=false;return m};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// size: round name, list: entrants still to play, at: match index, won: winners so far, bye: 8 who join at the round of 16, out: losers in order
let s,past=[],busy=false,timer=0;
function start(){
 clearTimeout(timer);busy=false;
 const all=shuffle(units.map((_,i)=>i));
 s={size:24,list:all.slice(0,16),at:0,won:[],bye:all.slice(16),out:[]};past=[];draw();
}
function draw(){
 const pair=[s.list[s.at*2],s.list[s.at*2+1]],total=s.list.length/2;
 round.textContent=s.size===2?"결승":`${s.size}강 ${s.at+1}/${total}`;
 tools.hidden=false;undo.disabled=!past.length;
 const box=el("div","cup-match");
 pair.forEach((i,k)=>{
  const b=el("button","cup-card "+(k?"from-right":"from-left"));b.type="button";b.setAttribute("aria-label",`${units[i]} 선택`);
  const cap=el("span","cup-name");cap.append(el("strong","",units[i]),el("small","",info[i][0]));
  b.append(portrait(i),cap);b.addEventListener("click",()=>pick(k,box));box.append(b);
 });
 box.append(el("span","cup-vs","VS"));box.lastChild.setAttribute("aria-hidden","true");
 stage.replaceChildren(box);
 for(const i of s.list.slice(s.at*2+2,s.at*2+4))new Image().src=face(i);
}
function pick(k,box){
 if(busy)return;busy=true;
 const a=s.list[s.at*2+k],b=s.list[s.at*2+1-k],hadFocus=box.contains(document.activeElement);
 past.push(s);
 const n={...s,at:s.at+1,won:[...s.won,a],out:[...s.out,b]};
 if(n.at*2>=n.list.length){n.list=shuffle([...n.won,...n.bye]);n.size=n.list.length;n.at=0;n.won=[];n.bye=[]}
 s=n;
 const cards=box.querySelectorAll(".cup-card");cards[k].classList.add("win");cards[1-k].classList.add("lose");
 timer=setTimeout(()=>{busy=false;if(s.size===1)finish(s.list[0]);else{draw();if(hadFocus)stage.querySelector(".cup-card").focus({preventScroll:true})}},reduced.matches?120:620);
}
function finish(i){
 round.textContent="우승";undo.disabled=false;
 const box=el("div","cup-final"),pic=el("div","cup-winner");pic.append(portrait(i));
 const side=el("div","cup-result"),h=el("h3","",units[i]);h.tabIndex=-1;
 side.append(el("p","cup-mine","내 이상형은"),h,el("p","cup-type",`${info[i][0]} · ${info[i][1]}`));
 const row=el("div","cup-actions"),see=el("button","cup-start","프로필 보기"),share=el("button","cup-line","결과 공유");
 see.type=share.type="button";
 see.addEventListener("click",()=>showImage(`unit-${no(i)}.webp?v=5`,`UNIT ${no(i)} · ${units[i]}`));
 share.addEventListener("click",()=>send(i,share));row.append(see,share);side.append(row);
 const top=el("div","cup-top");
 s.out.slice(-3).reverse().forEach((n,k)=>{const f=el("figure");f.append(portrait(n),el("figcaption","",`${k?"4강":"준우승"} ${units[n]}`));top.append(f)});
 side.append(top);box.append(pic,side);
 if(!reduced.matches){const c=el("div","cup-confetti");c.setAttribute("aria-hidden","true");for(let n=0;n<44;n++){const p=el("i");p.style.cssText=`left:${Math.random()*100}%;animation-delay:${Math.random()*.9}s;animation-duration:${2+Math.random()*1.6}s;background:${["#FFE500","#00AECB","#FF3B30","#fff"][n%4]}`;c.append(p)}box.append(c)}
 stage.replaceChildren(box);h.focus({preventScroll:true});
}
async function send(i,btn){
 const text=`리메이트 이상형 월드컵, 내 이상형은 ${units[i]}!`,url=location.href.split("#")[0]+"#worldcup";
 try{
  if(navigator.share&&matchMedia("(pointer:coarse)").matches){await navigator.share({text,url});return}
  await navigator.clipboard.writeText(`${text}\n${url}`);btn.textContent="복사했어요";
 }catch(e){if(e.name==="AbortError")return;btn.textContent="공유하지 못했어요"}
 setTimeout(()=>btn.textContent="결과 공유",1800);
}
$("cup-start").addEventListener("click",()=>{start();section.scrollIntoView({behavior:reduced.matches?"auto":"smooth",block:"start"})});
$("cup-reset").addEventListener("click",start);
undo.addEventListener("click",()=>{if(busy||!past.length)return;s=past.pop();draw()});
})();