'use strict';
const one = s => document.querySelector(s);
const header = one('header');
const menu = one('.menu');
function setMenu(open) {
  header.classList.toggle('active',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
}
menu.addEventListener('click',()=>{
  const open=!header.classList.contains('active');
  setMenu(open);
  if(open) header.querySelector('nav a').focus({preventScroll:true});
});
document.addEventListener('click',event=>{if (!menu.contains(event.target)) setMenu(false)});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && header.classList.contains('active')){setMenu(false);menu.focus()}
});
const days = Array.from(document.querySelectorAll('.day'));
const expand = one('#expand');
const caption = one('.dayvisual figcaption');
const visual = one('.dayhero');
const wide = window.matchMedia('(min-width:761px)');
function fallback(img) {
  if(img.closest('.place')) img.closest('.place').classList.add('substitute');
  if(img.closest('.stayphoto')){
    img.hidden=true;
    img.closest('.stayphoto').classList.add('art');
    return;
  }
  if(img.closest('.asanas')) img.closest('figure').querySelector('figcaption').textContent='Утренняя практика в Непале, архив клуба';
  if(img.closest('#adelina')){ img.closest('figure').hidden=true;return }
  if (!img.dataset.backup) return;
  const url = img.dataset.backup;
  delete img.dataset.backup;
  img.alt = 'Непал, из архива клуба';
  if(img===visual) caption.textContent=img.alt;
  if(img.closest('.panorama')) img.closest('figure').classList.add('archive');
  img.src=url;
}
document.querySelectorAll('img').forEach(img=>{
  img.addEventListener('error',()=>fallback(img));
  if(img.complete && !img.naturalWidth) fallback(img);
});
let current;
function showPhoto(day) {
  if(!wide.matches || !day || current===day) return;
  current=day;
  const photo=day.querySelector('img');
  visual.alt=photo.alt;
  caption.textContent=photo.alt;
  if (photo.dataset.backup) visual.dataset.backup=photo.dataset.backup;
  else delete visual.dataset.backup;
  if(visual.src!==photo.src) visual.src=photo.src;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches) visual.animate([{opacity:.65},{opacity:1}],{duration:320});
}
function label() {
  expand.textContent=days.every(day=>day.open)?'Свернуть все дни':'Раскрыть все дни';
}
expand.hidden=false;
expand.addEventListener('click',()=>{
  const open=!days.every(day=>day.open);
  days.forEach(day=>{day.open=open});
  if(open) showPhoto(days[0]);
  label();
});
for (const day of days) {
  day.addEventListener('toggle',()=>{
    label();
    if(day.open && !days.every(el=>el.open)) showPhoto(day);
    if(!day.open && day===current) showPhoto(days.find(el=>el.open));
  });
}
const watch=new IntersectionObserver(()=>{
  if(days.filter(el=>el.open).length<2) return;
  const nearest=days.filter(day=>day.open).sort((a,b)=>Math.abs(a.getBoundingClientRect().top-100)-Math.abs(b.getBoundingClientRect().top-100))[0];
  showPhoto(nearest);
},{rootMargin:'-8% 0px -54% 0px'});
days.forEach(day=>watch.observe(day));
wide.addEventListener('change',()=>{current=null;setMenu(false);showPhoto(days.find(day=>day.open)||days[0])});
showPhoto(days[0]);
function openHash() {
  const day=days.find(day=>'#'+day.id===location.hash);
  if(day) {day.open=true;showPhoto(day)}
}
openHash();
window.addEventListener('hashchange',openHash);
const credits=one('#credits');
one('#creditbtn').hidden=false;
one('#creditbtn').addEventListener('click',()=>credits.showModal());
credits.querySelector('button').addEventListener('click',()=>credits.close());
credits.addEventListener('click',e=>{if(e.target===credits)credits.close()});
let folded;
window.addEventListener('beforeprint',()=>{folded=Array.from(document.querySelectorAll('details:not([open])'));folded.forEach(d=>d.open=true)});
window.addEventListener('afterprint',()=>{folded?.forEach(d=>d.open=false)});


const gallery=one('.panorama');

const pictures=Array.from(gallery.querySelectorAll('figure'));
let shown=0;
function selectPhoto(step) {
  pictures[shown].hidden=true;
  shown=(shown+step+pictures.length)%pictures.length;
  const next=pictures[shown];
  next.hidden=false;
  const image=next.querySelector('img');
  image.loading='eager';
  gallery.querySelector('output').textContent=String(shown+1).padStart(2,'0')+' / '+String(pictures.length).padStart(2,'0');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches) next.animate([{opacity:.55},{opacity:1}],{duration:300});
}
gallery.querySelector('.arrows').hidden=false;
gallery.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>selectPhoto(i?1:-1)));
gallery.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    selectPhoto(e.key==='ArrowRight'?1:-1);
  }
});
function swipe(element, change){
  let touch;
  element.addEventListener('touchstart',e=>{ touch=e.touches.length===1?e.touches[0]:null },{passive:true});
  element.addEventListener('touchend',e=>{
    if(!touch||!e.changedTouches.length)return;
    const dx=e.changedTouches[0].screenX-touch.screenX,dy=e.changedTouches[0].screenY-touch.screenY;
    if(Math.abs(dx)>55 && Math.abs(dx)>1.5*Math.abs(dy)) change(dx<0?1:-1);
    touch=null;
  },{passive:true});
  element.addEventListener('touchcancel',()=>{touch=null},{passive:true});
}
swipe(gallery,selectPhoto);

const album=one('#hotelphotos');
const frame=album.querySelector('.photoframe');
const hotelImage=frame.querySelector('img');
const failed=frame.querySelector('p');
let photos=[],currentPhoto=0;
function renderHotel(step){
  currentPhoto=(currentPhoto+step+photos.length)%photos.length;
  const source=photos[currentPhoto];
  failed.hidden=true;
  hotelImage.hidden=false;
  hotelImage.alt=source.alt;
  hotelImage.src=source.src;
  album.querySelector('figcaption').textContent=(currentPhoto+1)+' / '+photos.length+'  ·  '+source.alt;
}
hotelImage.addEventListener('error',()=>{
  hotelImage.hidden=true;
  failed.hidden=false;
});
document.querySelectorAll('.stayphoto').forEach(opener=>{
  if(!album.showModal) return;
  opener.setAttribute('aria-haspopup','dialog');
  opener.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    photos=[opener.querySelector('img'),...opener.querySelector('template').content.querySelectorAll('img')];
    one('#hoteltitle').textContent=opener.closest('article').querySelector('h3').textContent;
    album.querySelector('a').href=opener.href;
    currentPhoto=photos[0].hidden?1:0;
    renderHotel(0);
    album.showModal();
  });
});
album.querySelector('.close').addEventListener('click',()=>album.close());
album.querySelectorAll('.arrows button').forEach((b,i)=>b.addEventListener('click',()=>renderHotel(i?1:-1)));
album.addEventListener('click',e=>{if(e.target===album)album.close()});
album.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    renderHotel(e.key==='ArrowRight'?1:-1);
  }
});
swipe(frame,renderHotel);

// Keep the trip navigation available beyond the cover.
const links=Array.from(header.querySelectorAll('nav a'));
const anchors=links.map(a=>document.getElementById(a.hash.slice(1)));
const progress=one('.reading');
let scrolling=false;
function updateNav(){
  scrolling=false;
  const height=document.documentElement.scrollHeight-window.innerHeight;
  header.classList.toggle('compact',window.scrollY>90);
  progress.style.transform='scaleX('+Math.min(1, Math.max(0, window.scrollY/Math.max(1,height)))+')';
  const at=anchors.filter(s=>s && s.getBoundingClientRect().top<=window.innerHeight*.29).at(-1);
  for(const a of links){
    const active=at && a.hash==='#'+at.id && at.getBoundingClientRect().bottom>82;
    if(active && !a.hasAttribute('aria-current'))a.setAttribute('aria-current','location');
    if(!active && a.hasAttribute('aria-current'))a.removeAttribute('aria-current');
  }
}
function requestNav(){
  if(!scrolling){scrolling=true;requestAnimationFrame(updateNav)}
}
window.addEventListener('scroll',requestNav,{passive:true});
window.addEventListener('resize',requestNav);
window.addEventListener('pageshow',requestNav);
document.addEventListener('toggle',requestNav,true);
updateNav();
const narrowNavigation=matchMedia('(max-width:1050px)');
narrowNavigation.addEventListener('change',()=>setMenu(false));
header.addEventListener('focusout',e=>{if(e.relatedTarget && !header.contains(e.relatedTarget)) setMenu(false)});
document.querySelectorAll('a[href^="#may-"]').forEach(link=>link.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
  const day=document.getElementById(link.hash.slice(1));
  if(!day)return;
  day.open=true;
  showPhoto(day);
  requestAnimationFrame(()=>day.querySelector('summary').focus({preventScroll:true}));
}));
const printTrip=one('#print-trip');
if(typeof window.print==='function'){
  printTrip.hidden=false;
  printTrip.addEventListener('click',()=>window.print());
}
