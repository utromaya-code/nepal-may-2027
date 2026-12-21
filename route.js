'use strict';
(() => {
  const root = document.querySelector('#map');
  const frame = root.querySelector('#leafmap');
  const diagram = root.querySelector('#schematic');
  const controls = root.querySelector('.regions');
  const note = root.querySelector('.mapcopy');
  const legend = root.querySelector('.legend');
  const styles = {
    road: {color:'#064d4a', weight:3},
    plane: {color:'#a23e22', weight:3, dashArray:'9 6'},
    extra: {color:'#804072', weight:3, dashArray:'2 7'}
  };
  const points = {
    ktm: [[27.7214,85.3619], 'Катманду',1,'Первый вечер у ступы Боднатх. Сюда же вернёмся после мини-ретрита, чтобы провести в городе ещё две ночи.'],
    valley: [[27.6961,85.3606], 'Катманду',1,'Отсюда отправимся на рассвет в Нагаркот. На четвёртый день вылетим в Бхайрахаву, а на шестой вернёмся в Катманду.'],
    nag: [[27.722,85.524], 'Нагаркот',3,'Выедем затемно, чтобы встретить рассвет на холмах. В ясное утро отсюда видны снежные вершины Гималаев.'],
    bhak: [[27.6714,85.4287], 'Бхактапур',3,'После прогулки у Нагаркота поедем в город неваров. Здесь нас ждут храм Ньятапола и гончарные мастерские.'],
    pha: [[27.61,85.265], 'Парпинг',7,'С 6 по 9 мая живём рядом с монастырём. Два полных дня проведём здесь без переездов.'],
    air: [[27.506,83.416], 'Бхайрахава',4,'Из аэропорта Бхайрахавы до Лумбини доедем на автобусе. 6 мая отсюда летим обратно в Катманду.'],
    lum: [[27.4696,83.2759], 'Лумбини',5,'Утром заглянем в Священный сад. Здесь находятся храм Майя-Деви, колонна Ашоки и пруд Пушкарини.'],
    til: [[27.57845,83.0662], 'Тилауракот',5,'Увидим остатки древнего города, который связывают с юностью Сиддхартхи Гаутамы.'],
    kud: [[27.5282,83.0408], 'Кудан',5,'По преданию, здесь после просветления Будда встретился со своим отцом. Вечером вернёмся в Лумбини.'],
    ev: [[28.0072,86.8594],'Эверест',10,'10 мая по желанию можно полететь в район базового лагеря за доплату. Вылет зависит от погоды и разрешений. Посадки в лагере нет.']
  };
  // The schematic remains usable if the map provider is unavailable.
  const areas = {
    all: {
      pins:{lum:[18,68,'bottom'],valley:[52,51,'bottom'],ev:[82,29,'top']},
      paths:[['road','lum','air'],['plane','air','valley'],['extra','valley','ev']],
      copy:['Два перелёта по Непалу',4,'4 мая летим из Катманду в Бхайрахаву. Оттуда до Лумбини доберёмся на автобусе. 6 мая прилетим обратно в Катманду и из аэропорта поедем в Парпинг.'],
      via:{air:[24,65]}
    },
    valley:{
      pins:{ktm:[26,27,'top'],nag:[80,22,'top'],bhak:[56,53,'bottom'],pha:[20,77,'bottom']},
      paths:[['road','ktm','nag','bhak','ktm','pha']],
      copy:['В долине Катманду',3,'К рассвету 3 мая поднимемся в Нагаркот и через Бхактапур вернёмся в Катманду. На юге долины находится Парпинг. Туда приедем уже после Лумбини.']
    },
    terai:{
      pins:{til:[24,26,'top'],kud:[14,55,'bottom'],lum:[52,76,'bottom'],air:[79,42,'top']},
      paths:[['road','air','lum','til','kud','lum']],
      copy:['На равнине Тераи',5,'Две ночи проведём в Лумбини. 5 мая после Священного сада съездим в Тилауракот и Кудан, а вечером вернёмся в отель.']
    }
  };
  let area='all', selected=null, map, group, base;
  const attrib='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
  const entries=id=>Object.entries(areas[id].pins);
  function updatePanel(key) {
    selected=key;
    const [title,day,body]=key?points[key].slice(1):areas[area].copy;
    note.querySelector('h3').textContent=title;
    note.querySelector('p').textContent=body;
    const link=note.querySelector('a');
    link.href='#may-'+day;
    link.textContent='Программа на '+day+' мая';
    root.querySelectorAll('[data-stop]').forEach(pin=>{
      pin.setAttribute('aria-pressed',String(pin.dataset.stop===key));
    });
  }
  function drawScheme(){
    const layer=diagram.querySelector('.fallback-pins');
    layer.replaceChildren();
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 100 100');
    svg.setAttribute('preserveAspectRatio','none');
    svg.setAttribute('aria-hidden','true');
    const region=areas[area];
    for(const [kind,...ids] of region.paths){
      const line=document.createElementNS(svg.namespaceURI,'polyline');
      line.setAttribute('points',ids.map(key=>(region.pins[key]||region.via[key]).slice(0,2).join(',')).join(' '));
      line.setAttribute('fill','none');
      line.setAttribute('stroke',styles[kind].color);
      line.setAttribute('vector-effect','non-scaling-stroke');
      line.setAttribute('stroke-linecap','round');
      line.setAttribute('stroke-width','2.5');
      if(styles[kind].dashArray) line.setAttribute('stroke-dasharray',styles[kind].dashArray);
      svg.append(line);
    }
    layer.append(svg);
    for(const [key,[x,y,align]] of entries(area)){
      const btn=document.createElement('button');
      btn.type='button';
      btn.textContent=points[key][1];
      btn.dataset.stop=key;
      btn.className='pin-label '+align;
      btn.style.left=x+'%';
      btn.style.top=y+'%';
      btn.addEventListener('click',()=>updatePanel(key));
      layer.append(btn);
    }
  }
  function setView(interactive) {
    frame.classList.toggle('ready',interactive);
    frame.setAttribute('aria-hidden',String(!interactive));
    frame.inert=!interactive;
    diagram.hidden=interactive;
  }
  function drawMap(){
    if(!map) return;
    group.clearLayers();
    // A marker only has a DOM element once Leaflet has its first view.
    fit();
    const L=window.L;
    for(const [kind,...ids] of areas[area].paths) {
      const path=ids.map(id=>points[id][0]);
      L.polyline(path,{weight:6,color:'#fffcf8',opacity:.95,interactive:false}).addTo(group);
      L.polyline(path,{...styles[kind],lineCap:'round',interactive:false}).addTo(group);
    }
    for(const [key,[,,align]] of entries(area)){
      const [coords,name]=points[key];
      const icon=L.divIcon({className:'journey-marker',html:'<span class="pin-label '+align+'">'+name+'</span>',iconSize:[20,20],iconAnchor:[10,10]});
      const marker=L.marker(coords,{icon,keyboard:true,title:name,alt:name,autoPanOnFocus:false}).addTo(group);
      marker.on('click',()=>updatePanel(key));
      const pin=marker.getElement();
      pin.dataset.stop=key;
      pin.setAttribute('aria-label',name);
      pin.setAttribute('aria-pressed',String(selected===key));
      pin.addEventListener('keydown',ev=>{if(ev.key===' '){ev.preventDefault();updatePanel(key)}});
    }
  }
  function fit(){
    if(!map) return;
    map.invalidateSize({pan:false});
    const bounds=entries(area).map(([key])=>points[key][0]);
    map.fitBounds(bounds,{padding:[frame.clientWidth<450?62:85,74],animate:false,maxZoom:12});
  }
  function choose(id){
    area=id;
    controls.querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.area===area)));
    legend.hidden=area!=='all';
    drawScheme();
    updatePanel(null);
    drawMap();
  }
  function loadLeaflet(){
    const origin='https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.';
    function resource(tag,hash){
      return new Promise((resolve,reject)=>{
        const el=document.createElement(tag);
        if(tag==='link'){el.rel='stylesheet';el.href=origin+'css'}
        else {el.src=origin+'js';el.async=true}
        el.integrity=hash;
        el.crossOrigin='anonymous';
        el.onload=resolve;el.onerror=reject;
        document.head.append(el);
      });
    }
    return Promise.all([
      resource('link','sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY='),
      resource('script','sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=')
    ]);
  }
  async function start(){
    try{
      await loadLeaflet();
      const L=window.L;
      map=L.map(frame,{scrollWheelZoom:false,zoomSnap:.25,dragging:!matchMedia('(pointer:coarse)').matches,
        zoomControl:false,attributionControl:false,zoomAnimation:false,minZoom:5,maxZoom:15});
      L.control.zoom({position:'topright',zoomInTitle:'Приблизить',zoomOutTitle:'Отдалить'}).addTo(map);
      L.control.attribution({prefix:false}).addTo(map);
      group=L.layerGroup().addTo(map);
      drawMap();
      base=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:attrib,maxZoom:19,updateWhenIdle:true});
      let ok=0,missing=0;
      base.on('loading',()=>{ok=0;missing=0});
      base.on('tileload',()=>{ok++});
      base.on('tileerror',()=>{missing++});
      base.on('load',()=>{ if(ok+missing>0) setView(ok>0 && missing===0) });
      base.addTo(map);
      if(window.ResizeObserver){
        let w=frame.clientWidth;
        new ResizeObserver(()=>{if(frame.clientWidth!==w){w=frame.clientWidth;fit()}}).observe(frame);
      }
    }catch(error){
      map=undefined;
      setView(false);
      console.warn('Дополнительная карта недоступна, показана схема.',error);
    }
  }
  controls.hidden=false;
  controls.querySelectorAll('button').forEach(btn=>btn.addEventListener('click',()=>choose(btn.dataset.area)));
  setView(false);
  choose('all');
  if('IntersectionObserver' in window){
    const lazy=new IntersectionObserver(records=>{if(records.some(i=>i.isIntersecting)){lazy.disconnect();start()}},{rootMargin:'550px'});
    lazy.observe(root);
  }else start();
})();
