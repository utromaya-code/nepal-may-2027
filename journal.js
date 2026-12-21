'use strict';
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const times = document.querySelector('.moments');
  const switches = Array.from(times.querySelectorAll('button'));
  const chapters = switches.map(button=>document.getElementById(button.getAttribute('aria-controls')));
  function showTime(n,focus=false){
    const index=(n+chapters.length)%chapters.length;
    switches.forEach((button,i)=>{
      button.setAttribute('aria-selected',String(i===index));
      button.tabIndex=i===index?0:-1;
      chapters[i].hidden=i!==index;
    });
    if(focus) switches[index].focus({preventScroll:true});
    if(!reduced.matches && focus) chapters[index].querySelector('.moment-art').animate?.([{opacity:.6},{opacity:1}],{duration:175});
  }
  times.setAttribute('role','tablist');
  switches.forEach((button,i)=>{
    const part=chapters[i];
    button.setAttribute('role','tab');
    part.setAttribute('role','tabpanel');
    part.setAttribute('aria-labelledby',button.id);
    button.addEventListener('click',()=>showTime(i,true));
    button.addEventListener('keydown',event=>{
      const next={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:switches.length-1}[event.key];
      if(next!==undefined){event.preventDefault();showTime(next,true)}
    });
    swipe(part.querySelector('.moment-art'),step=>showTime(i+step,true));
  });
  showTime(0);
  times.closest('section').classList.add('interactive');
  times.hidden=false;
  // Warm the other spreads only once the reader approaches the retreat.
  if ('IntersectionObserver' in window && !navigator.connection?.saveData) {
    const photos=new IntersectionObserver(rows=>{
      if(!rows.some(row=>row.isIntersecting))return;
      photos.disconnect();
      chapters.forEach((part,i)=>part.querySelectorAll('img').forEach(img=>{
        if(i)img.fetchPriority='low';
        img.loading='eager';
      }));
    }, {rootMargin:'850px 0px'});
    photos.observe(times.closest('section'));
  }

  const locations=document.getElementById('locations');
  const strip=locations.querySelector('.places');
  const tools=locations.querySelector('.place-controls');
  const [prev,next]=tools.querySelectorAll('button');
  function labelEnds(){
    prev.disabled=strip.scrollLeft<=2;
    next.disabled=strip.scrollWidth-strip.clientWidth-strip.scrollLeft<=2;
  }
  for(const [i,button] of [prev,next].entries()){
    button.setAttribute('aria-controls',strip.id);
    button.addEventListener('click',()=>{
      const step=strip.children[1].offsetLeft-strip.children[0].offsetLeft;
      strip.scrollBy({left:step*(i?1:-1),behavior:reduced.matches?'instant':'smooth'});
    });
  }
  strip.addEventListener('scroll',labelEnds,{passive:true});
  window.addEventListener('resize',labelEnds);
  locations.classList.add('can-slide');
  tools.hidden=false;
  labelEnds();

  // All postcard material comes from the club's own origin. No uploads or third-party requests.
  const dialog=document.getElementById('prints');
  const preview=dialog.querySelector('#print-frame');
  const save=dialog.querySelector('#save-print');
  const status=dialog.querySelector('.print-preview p');
  const feedback=dialog.querySelector('.copy-result');
  const switchers=Array.from(dialog.querySelectorAll('.print-tabs button'));
  const images=['stupa','hills','practice'];
  const cache=new Map();
  let current=0;
  const home=new URL('./',document.baseURI).href;
  if(!dialog.showModal || !HTMLCanvasElement.prototype.toBlob) return;

  async function render(index){
    const photo=new Image();
    photo.src='images/'+images[index]+'.webp';
    await Promise.all([photo.decode(),document.fonts.load('400 200px Cormorant','Непал'),document.fonts.load('italic 88px Cormorant','Йога и медитация'),document.fonts.load('700 36px Manrope','мая')]);
    const canvas=document.createElement('canvas');
    const w=canvas.width=1080;
    const h=canvas.height=1920;
    const ctx=canvas.getContext('2d');
    const dark='#102f32', ivory='#fff8e9';
    const print=(line,font,x,y,color,max=970)=>{
      ctx.font=font;ctx.fillStyle=color;ctx.fillText(line,x,y,max);
    };
    function crop(x,y,width,height,anchor=.5,top=.5){
      const ratio=Math.max(width/photo.naturalWidth,height/photo.naturalHeight);
      const sw=width/ratio,sh=height/ratio;
      ctx.drawImage(photo,(photo.naturalWidth-sw)*anchor,(photo.naturalHeight-sh)*top,sw,sh,x,y,width,height);
    }
    ctx.textAlign='center';
    ctx.fillStyle=ivory;ctx.fillRect(0,0,w,h);
    if(index===0){
      // A printed cover with a narrow paper margin.
      print('1 – 11  М А Я   2 0 2 7','700 34px Manrope',540,196,dark);
      print('НЕПАЛ','400 272px Cormorant',540,424,'#973a20');
      crop(56,490,968,955,.5,.02);
      print('Йога и медитация','italic 104px Cormorant',540,1584,dark);
    }else if(index===1){
      crop(0,0,w,h);
      const shadow=ctx.createLinearGradient(0,0,0,h);
      shadow.addColorStop(0,'#11191b35');shadow.addColorStop(.42,'#08151800');
      shadow.addColorStop(.68,'#03141bad');shadow.addColorStop(1,'#03141bef');
      ctx.fillStyle=shadow;ctx.fillRect(0,0,w,h);
      print('1 – 11  М А Я   2 0 2 7','700 36px Manrope',540,1100,ivory);
      print('Непал','400 330px Cormorant',540,1390,ivory);
      print('Йога в предгорьях Гималаев','italic 77px Cormorant',540,1532,'#ffdda4');
    }else{
      ctx.fillStyle='#56241f';ctx.fillRect(0,0,w,h);
      print('Непал','italic 274px Cormorant',540,385,ivory);
      print('1 – 11  М А Я   2 0 2 7','700 34px Manrope',540,496,'#ffd497');
      crop(0,594,1080,846,.54,.65);
      print('Йога на рассвете','400 102px Cormorant',540,1580,ivory);
    }
    const ink=index===0?dark:ivory;
    print('Шуньята   /   клуб путешествий','700 34px Manrope',540,1690,ink);
    print('@vsemaya','400 38px Manrope',540,1756,ink);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.94));
    if(!blob)throw Error('JPG unavailable');
    return URL.createObjectURL(blob);
  }
  async function select(n){
    const index=current=(n+images.length)%images.length;
    switchers.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
    save.hidden=preview.hidden=true;
    status.hidden=false;
    status.textContent='Готовим открытку…';
    if(!cache.has(index))cache.set(index,render(index));
    try{
      const url=await cache.get(index);
      if(index!==current)return;
      save.href=preview.src=url;
      save.download='Nepal-May-2027-'+images[index]+'.jpg';
      preview.alt='Непал, 1–11 мая 2027. '+switchers[index].textContent+'. Шуньята, @vsemaya.';
      status.hidden=true;
      save.hidden=preview.hidden=false;
    }catch{
      cache.delete(index);
      if(index===current)status.textContent='Не удалось загрузить фото. Выберите другую открытку или попробуйте ещё раз.';
    }
  }
  for(const opener of document.querySelectorAll('.open-prints')){
    opener.hidden=false;
    opener.addEventListener('click',()=>{
      feedback.hidden=true;
      dialog.showModal();
      select(current);
    });
  }
  switchers.forEach((button,index)=>button.addEventListener('click',()=>select(index)));
  swipe(dialog.querySelector('.print-preview'),step=>select(current+step));
  dialog.querySelector('.print-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
  dialog.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      event.preventDefault();select(current+(event.key==='ArrowLeft'?-1:1));
      switchers[current].focus({preventScroll:true});
    }
  });
  dialog.querySelector('#copy-trip').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(home);feedback.textContent='Ссылка на поездку скопирована'}
    catch{feedback.textContent=home}
    feedback.hidden=false;
  });
})();
