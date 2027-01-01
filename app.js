"use strict";
const units=["한결","듀크","트리","시온","펜","류","나츠","오토","지우","열","레븐","도제","트레","피어","퀸","세즈","세인","에틴","네브","벤티","아인","도스","트로","콰트"];
const pages=[...units.map((name,i)=>({file:`unit-${String(i+1).padStart(2,"0")}.webp`,label:`UNIT ${String(i+1).padStart(2,"0")} · ${name}`,name})),{file:"guide.webp",label:"제품 공통 사용·A/S 안내"}];
const stage=document.getElementById("book-stage"), book=document.getElementById("book-pages"), status=document.getElementById("book-status"), previous=document.getElementById("prev"), next=document.getElementById("next"), label=document.getElementById("page-label"), progress=document.getElementById("book-progress"), grid=document.getElementById("index-grid"), wide=matchMedia("(min-width:721px)");
const edgePrev=document.getElementById("edge-prev"),edgeNext=document.getElementById("edge-next");
let page=0,shown=[],startX=0,startY=0,lastSwipe=0,touching=false;
const spread=(n)=>wide.matches?Math.floor(n/2)*2:n;
const selectedRange=()=>wide.matches?[page,page+1].filter(n=>n<pages.length):[page];
const bounds=(n)=>Math.max(0,Math.min(pages.length-1,n));
function render(direction){
 page=spread(bounds(page));shown=selectedRange();book.replaceChildren();book.className="book-pages"+(shown.length===1?" single":"");
 for(const n of shown){
   const item=pages[n], btn=document.createElement("button");
   btn.type="button";btn.className="book-page";btn.setAttribute("aria-label",item.label+" 확대");
   const img=new Image();img.src=item.file;img.alt=item.label+" 상세 브로슈어";img.width=1080;img.height=1620;img.decoding="async";
   btn.append(img);btn.addEventListener("click",()=>{if(Date.now()-lastSwipe>350)showImage(item.file,item.label)});book.append(btn);
 }
 if(direction){book.classList.add("turning",direction);book.addEventListener("animationend",()=>book.classList.remove("turning","next","prev"),{once:true})}
 const first=shown[0]+1,last=shown.at(-1)+1;
 status.textContent=(first===last?first:first+"–"+last)+" / "+pages.length;
 label.textContent=shown.map(n=>pages[n].label).join(" / ");progress.style.width=(last/pages.length*100)+"%";
 previous.disabled=edgePrev.disabled=page===0;next.disabled=edgeNext.disabled=shown.at(-1)===pages.length-1;
 grid.querySelectorAll("button").forEach((btn)=>btn.setAttribute("aria-current",shown.includes(Number(btn.dataset.page))?"true":"false"));
 for(const n of [shown.at(-1)+1,shown.at(-1)+2,page-1]){if(n>=0&&n<pages.length){const img=new Image();img.src=pages[n].file;}}
}
function goto(n,direction){const target=spread(bounds(n));if(target===page)return;page=target;render(direction)}
function turn(delta){if(delta>0&&!next.disabled)goto(shown.at(-1)+1,"next");if(delta<0&&!previous.disabled)goto(page-1,"prev")}
previous.addEventListener("click",()=>turn(-1));next.addEventListener("click",()=>turn(1));
edgePrev.addEventListener("click",()=>{if(Date.now()-lastSwipe>350)turn(-1)});edgeNext.addEventListener("click",()=>{if(Date.now()-lastSwipe>350)turn(1)});
wide.addEventListener("change",()=>render());
stage.addEventListener("touchstart",e=>{if(e.touches.length!==1){touching=false;return}touching=true;startX=e.touches[0].clientX;startY=e.touches[0].clientY},{passive:true});
stage.addEventListener("touchend",e=>{if(!touching||!e.changedTouches.length)return;touching=false;const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.3){lastSwipe=Date.now();turn(dx<0?1:-1)}},{passive:true});
stage.addEventListener("touchcancel",()=>touching=false,{passive:true});
document.addEventListener("keydown",e=>{if(document.getElementById("image-dialog").open||e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT|VIDEO/.test(e.target.tagName))return;const box=stage.getBoundingClientRect();if(box.bottom<0||box.top>innerHeight)return;if(e.key==="ArrowRight"){e.preventDefault();turn(1)}else if(e.key==="ArrowLeft"){e.preventDefault();turn(-1)}});
pages.forEach((p,n)=>{if(!p.name)return;let b=document.createElement("button");b.type="button";b.dataset.page=String(n);const number=document.createElement("small");number.textContent="UNIT "+String(n+1).padStart(2,"0");const name=document.createElement("span");name.textContent=p.name;b.append(number,name);b.addEventListener("click",()=>{goto(n,n>=page?"next":"prev");stage.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth",block:"start"})});grid.append(b)});
const dialog=document.getElementById("image-dialog"), close=document.getElementById("dialog-close"), enlarged=document.getElementById("dialog-image"), title=document.getElementById("dialog-title");let returnFocus;
function showImage(file,name){returnFocus=document.activeElement;title.textContent=name;enlarged.src=file;enlarged.alt=name+" 원본 이미지";if(!dialog.open)dialog.showModal();document.body.classList.add("dialog-open");close.focus()}
close.addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener("close",()=>{document.body.classList.remove("dialog-open");if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true})});
document.querySelectorAll(".zoom-link").forEach(button=>button.addEventListener("click",()=>showImage(button.dataset.image,button.dataset.title)));
render();
