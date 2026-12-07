// "We're here": the card for the place the family is at gets a label, using this phone's own location.
// The location is only compared on this device. It is never saved, shared or sent anywhere.
(() => {
 const panel=document.getElementById('herePanel');if(!panel||!navigator.geolocation)return;
 const KEY='little-orbit-here',esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let watch=null,pos=null,error='';
 const km=(a,b)=>{const r=Math.PI/180,x=Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lon-a.lon)*r/2)**2;return 12742*Math.asin(Math.sqrt(x))};
 const far=k=>k<1?Math.round(k*1000/10)*10+' m':k.toFixed(k<10?1:0)+' km';
 const pinned=c=>Number.isFinite(c.place?.lat)&&Number.isFinite(c.place?.lon);
 // Within about 250 m (plus the phone's own uncertainty, up to 250 m more) counts as being there.
 function where(){
  if(!pos||typeof state==='undefined'||!state)return null;
  const radius=.25+Math.min(pos.acc||0,250)/1000;let here=null,near=null;
  state.days.forEach((d,i)=>d.cards.forEach(c=>{if(!pinned(c))return;const dist=km(pos,c.place),hit={c,i,dist};
   if(!near||dist<near.dist)near=hit;
   // The same spot can be on several cards (a hotel across days): prefer the day on screen.
   if(dist<=radius&&(!here||(i===day)>(here.i===day)||((i===day)===(here.i===day)&&dist<here.dist-.05)))here=hit}));
  return {here,near,radius};
 }
 function paint(){
  document.querySelectorAll('.here-badge').forEach(n=>n.remove());document.querySelectorAll('.we-are-here').forEach(n=>n.classList.remove('we-are-here'));
  if(watch===null){panel.innerHTML=`<button type="button" id="hereOn" class="here-on">📍 Show where we are</button><span class="here-note">${error?esc(error):'Uses this phone’s location. It stays on this phone.'}</span>`;return}
  const w=where();
  if(!w){panel.innerHTML=`<span class="here-text">📍 Finding where we are…</span><button type="button" id="hereOff" class="text-button">Turn off</button>`;return}
  const {here,near,radius}=w;
  if(here){
   // Label every card on screen at that same spot.
   for(const row of document.querySelectorAll('.timeline-row')){const c=state.days[day].cards.find(x=>x.id===row.dataset.id);if(c&&pinned(c)&&km(pos,c.place)<=radius){row.classList.add('we-are-here');row.querySelector('.card-main')?.insertAdjacentHTML('afterbegin','<span class="here-badge">📍 We’re here</span>')}}
   const name=here.c.place.name||here.c.title,other=here.i!==day;
   panel.innerHTML=`<span class="here-text">📍 We’re at <b>${esc(name)}</b>${other?` · Day ${here.i+1}`:''}</span><button type="button" id="hereShow" data-day="${here.i}" data-id="${esc(here.c.id)}">${other?'Go to Day '+(here.i+1):'Show card ↓'}</button><button type="button" id="hereOff" class="text-button">Turn off</button>`;
  }else panel.innerHTML=`<span class="here-text">📍 Not at a planned stop${near?` · nearest: <b>${esc(near.c.place.name||near.c.title)}</b>, ${far(near.dist)} away`:''}</span><button type="button" id="hereOff" class="text-button">Turn off</button>`;
  window.orbitMap?.here?.(pos);
 }
 function start(){
  if(watch!==null)return;error='';
  watch=navigator.geolocation.watchPosition(p=>{pos={lat:p.coords.latitude,lon:p.coords.longitude,acc:p.coords.accuracy};paint()},e=>{
   if(e.code===1){stop();error='Location is blocked. Allow location for this site in the phone’s browser settings, then try again.'}
   paint()},{enableHighAccuracy:true,maximumAge:60000,timeout:30000});
  try{localStorage.setItem(KEY,'on')}catch{}paint();
 }
 function stop(){if(watch!==null)navigator.geolocation.clearWatch(watch);watch=null;pos=null;try{localStorage.removeItem(KEY)}catch{}window.orbitMap?.here?.(null);paint()}
 panel.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='hereOn')start();else if(b.id==='hereOff')stop();
  else if(b.id==='hereShow'){const i=Number(b.dataset.day);if(i!==day){day=i;render()}jumpToActivity(b.dataset.id)}
 });
 window.orbitHere={paint};
 let on=false;try{on=localStorage.getItem(KEY)==='on'}catch{}
 if(on)start();else paint();
})();
