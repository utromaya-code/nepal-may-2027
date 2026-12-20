'use strict';
const one = s => document.querySelector(s);
const header = one('header');
const menu = one('.menu');
function setMenu(open) {
  header.classList.toggle('active',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
}
menu.addEventListener('click',()=>setMenu(!header.classList.contains('active')));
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
  if (!img.dataset.backup) return;
  const url = img.dataset.backup;
  delete img.dataset.backup;
  img.alt = 'Непал, из архива клуба';
  if(img===visual) caption.textContent=img.alt;
  if(img.closest('.panorama')) one('.panorama span').hidden=true;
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

