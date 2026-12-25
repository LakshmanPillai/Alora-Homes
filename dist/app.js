import {todayInIndia,tomorrow,travelLink} from './reservation.js';
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const onEach=(s,event,action)=>$$(s).forEach(el=>el.addEventListener(event,e=>action(el,e)));
const home=JSON.parse($('#details').textContent);
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const header=$('#header'), menu=$('#burger');
const allLinks=$$('#navigation a');
const sections=allLinks.map(a=>$(a.hash));
const wrap=(n,len)=>(n%len+len)%len;
$('#year').textContent=todayInIndia().slice(0,4);

function toggleMenu(open){
  header.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close menu':'Open menu');
}
menu.addEventListener('click',()=>{
  const expand=!header.classList.contains('open');
  toggleMenu(expand);
  if(expand)allLinks[0].focus({preventScroll:true});
});
document.addEventListener('click',e=>{
  if(!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener('focusin',e=>{if(!header.contains(e.target))toggleMenu(false)});
window.matchMedia('(max-width:960px)').addEventListener('change',()=>toggleMenu(false));
let previous, ticking=false;
function refreshNav(){
  ticking=false;
  header.classList.toggle('solid',window.scrollY>55);
  let pos=0;
  sections.forEach((el,j)=>{if(el.getBoundingClientRect().top<=window.innerHeight*.32)pos=j});
  if(previous!==pos){
    allLinks.forEach(el=>el.removeAttribute('aria-current'));
    allLinks[pos].setAttribute('aria-current','location');
    previous=pos;
  }
}
window.addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(refreshNav)}},{passive:true});
window.addEventListener('resize',refreshNav);refreshNav();

if('IntersectionObserver' in window && !reduced.matches){
  const reveal=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
    if(isIntersecting){target.classList.remove('ready');reveal.unobserve(target)}
  }),{rootMargin:'0px 0px 8% 0px'});
  for(const node of $$('.enter')){
    if(node.getBoundingClientRect().top>innerHeight && node.offsetWidth){
      node.classList.add('ready');
      reveal.observe(node);
      node.addEventListener('focusin',()=>node.classList.remove('ready'));
    }
  }
}
function sideways(node,fn){
  let first;
  node.addEventListener('touchstart',e=>{
    first=e.touches.length===1&&!e.target.closest('a,button')?e.touches[0]:null;
  },{passive:true});
  node.addEventListener('touchend',e=>{
    if(first && e.changedTouches.length){
      const x=e.changedTouches[0].clientX-first.clientX, y=e.changedTouches[0].clientY-first.clientY;
      if(Math.abs(x)>55 && Math.abs(x)>Math.abs(y)*1.5)fn(x<0?1:-1);
    }
    first=null;
  },{passive:true});
  node.addEventListener('touchcancel',()=>first=null,{passive:true});
}
const slides=$$('.scene'), points=$$('.point');
let current=0;
function setScene(n){
  current=wrap(n,slides.length);
  slides.forEach((s,j)=>{
    s.classList.toggle('active',current===j);
    points[j].setAttribute('aria-pressed',String(current===j));
  });
  $('#current-scene').textContent=points[current].getAttribute('aria-label').slice(5);
}
onEach('[data-scene]','click',b=>setScene(+b.dataset.scene));
onEach('[data-move]','click',b=>setScene(current+Number(b.dataset.move)));
sideways($('.hero'),d=>setScene(current+d));
const figures=$$('.quotes figure');
let quote=0;
function setQuote(d){
  if(!figures.length)return;
  quote=wrap(quote+d,figures.length);
  figures.forEach((el,j)=>el.hidden=quote!==j);
}
onEach('[data-quote]','click',b=>setQuote(+b.dataset.quote));
sideways($('.quotes'),setQuote);

function openPanel(panel){
  toggleMenu(false);
  panel.showModal();
  panel.scrollTop=0;
}
onEach('[data-open]','click',b=>openPanel(document.getElementById(b.dataset.open)));
onEach('[data-close]','click',b=>b.closest('dialog').close());
onEach('dialog','click',(panel,event)=>{
  if(event.target!==panel)return;
  const r=panel.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)panel.close();
});


const tour=$('#tour'), pic=$('#current-photo'), thumbs=$$('.thumbs button');
let shown=0;
function showPicture(idx){
  shown=wrap(idx,home.photos.length);
  const [key,label,alt]=home.photos[shown];
  pic.src=key.startsWith('upload-')?'/image/'+key:'/assets/'+key+'.avif';
  pic.alt=alt;
  $('#position').textContent=(shown+1)+' / '+home.photos.length;
  $('.pic-name').textContent=label;
  thumbs.forEach((t,j)=>t.setAttribute('aria-pressed',String(shown===j)));
  const focus=thumbs[shown],strip=$('.thumbs');
  strip.scrollLeft+=focus.getBoundingClientRect().left-strip.getBoundingClientRect().left-(strip.clientWidth-focus.clientWidth)/2;
  if(!reduced.matches)pic.animate([{opacity:.4},{opacity:1}],{duration:280});
}
onEach('[data-photo]','click',b=>{openPanel(tour);showPicture(Number(b.dataset.photo))});
onEach('[data-thumb]','click',b=>showPicture(Number(b.dataset.thumb)));
onEach('[data-gallery]','click',b=>showPicture(shown+Number(b.dataset.gallery)));
sideways($('.big-pic'),d=>showPicture(shown+d));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&header.classList.contains('open')){toggleMenu(false);menu.focus()}
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  const d=e.key==='ArrowLeft'?-1:1;
  if(tour.open){e.preventDefault();showPicture(shown+d)}
  else if(e.target.closest('.scene-nav'))setScene(current+d);
  else if(e.target.closest('.quotes'))setQuote(d);
});

const arrival=$('#arrival'), departure=$('#departure'), form=$('#booking'), note=$('#date-note');
const group={adults:Math.min(2,home.max),children:0};
const fields=()=>({arrival:arrival.value,departure:departure.value,...group});
function showNote(message,error=false){
  note.textContent=message;
  note.classList.toggle('error',error);
}
function updateForm(){
  const today=todayInIndia();
  arrival.min=today;
  departure.min=tomorrow(arrival.value&&arrival.value>today&&arrival.value<=arrival.max?arrival.value:today);
  for (const key of Object.keys(group)) document.getElementById(key).value=group[key];
  $$('[data-count]').forEach(b=>{
    b.disabled=b.dataset.inc==='1'?group.adults+group.children>=home.max:group[b.dataset.count]<=(b.dataset.count==='adults'?1:0);
  });
  if(!arrival.value&&!departure.value){showNote('Choose your travel dates.');return}
  if(arrival.value>=today&&!departure.value){showNote('Select a checkout date.');return}
  const check=travelLink(home,fields(),'airbnb',today);
  showNote(check.error||check.summary,!!check.error);
}
onEach('[data-plan]','click',()=>{updateForm();openPanel($('#plan'))});
onEach('[data-count]','click',b=>{group[b.dataset.count]+=Number(b.dataset.inc);updateForm()});
arrival.addEventListener('change',()=>{
  if(arrival.value && departure.value<=arrival.value)departure.value='';
  updateForm();
});
departure.addEventListener('change',updateForm);
form.addEventListener('submit',e=>{
  e.preventDefault();
  updateForm();
  const result=travelLink(home,fields(),e.submitter?.value||'airbnb');
  if(result.error){showNote(result.error,true);return}
  window.open(result.url,'_blank','noopener,noreferrer');
});
updateForm();
