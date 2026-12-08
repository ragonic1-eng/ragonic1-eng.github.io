// Burmese (Myanmar) read-only trip page. Burmese text lives in the private shared trip (myTitle, myNotes, myName,
// myRegion), never in this public code. Anything not yet translated shows in English.
(() => {
 const el=id=>document.getElementById(id),escape=PlaceCore.escape;
 const params=new URLSearchParams(location.hash.slice(1)),room=params.get('room'),key=params.get('key'),shared=!!(room&&key);
 const categories={travel:['သွားလာရေး','#648eb8','#dff1ff'],kids:['ကလေးတွေ ကစားရန်','#ad6e99','#fbddee'],food:['စားသောက်ရန်','#b57294','#ffe6f2'],hotel:['တည်းခိုရာ','#9674b7','#eee2fb'],shopping:['ဈေးဝယ်ရန်','#ac739f','#f7ddf5'],break:['အနားယူချိန်','#7f87b2','#e8eaff']};
 const WEEK=['တနင်္ဂနွေ','တနင်္လာ','အင်္ဂါ','ဗုဒ္ဓဟူး','ကြာသပတေး','သောကြာ','စနေ'],MY_DIGITS='၀၁၂၃၄၅၆၇၈၉',my=n=>String(n).replace(/\d/g,d=>MY_DIGITS[d]);
 let trip,config,revision=null,busy=false,selected=0;
 const clock=n=>`${n>=1440?'နောက်နေ့ ':''}${String(Math.floor(n/60)%24).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;
 const duration=n=>[n>=60?Math.floor(n/60)+' နာရီ':'',n%60?n%60+' မိနစ်':''].filter(Boolean).join(' ');
 const dayLabel=d=>{const t=new Date(d.date+'T12:00:00');return `ဒီဇင်ဘာ ${my(t.getDate())} ရက်၊ ${WEEK[t.getDay()]}နေ့`};
 // Today in Taiwan, so the page opens on the right day.
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date());
 function text(c){
  const title=c.myTitle?.trim(),notes=c.myNotes?.trim(),stale=c.mySource!==undefined&&c.mySource!==c.title+'\n'+c.notes;
  return {title:title?escape(title):`${escape(c.title)}<br><span class="my-en">မြန်မာဘာသာပြန် မရှိသေးပါ</span>`,
   notes:notes?escape(notes)+(stale?`<br><span class="my-stale">⚠ အင်္ဂလိပ်စာကို နောက်မှ ပြင်ထားပါသည်။ အောက်ပါ မူရင်းကို စစ်ပါ။</span><br><span class="my-en" lang="en">${escape(c.notes)}</span>`:''):c.notes?`<span lang="en">${escape(c.notes)}</span>`:''};
 }
 function place(p){
  if(!PlaceCore.valid(p))return '';
  const clean=a=>String(a||'').replace(/\s*\((?:map )?pin[^)]*\)/gi,'').trim(),zh=clean(p.addressZh),en=clean(p.address);
  const copy=(t,label)=>`<button type="button" class="copy-address" data-copy="${escape(t)}" data-done="✓ ကူးပြီးပါပြီ">📋 ${label}</button>`;
  const cnCopy=zh||(/[㐀-鿿]/.test(en)?en:''),enCopy=en&&en!==cnCopy?en:'';
  return `<section class="place-info" aria-label="နေရာ"><span class="my-place-name" lang="en">${escape(p.name)}</span>${p.nameZh&&p.nameZh!==p.name?`<span class="my-place-zh" lang="zh-Hant">${escape(p.nameZh)}</span>`:''}`+
   (zh||en?`<p class="my-fact"><b>📍 လိပ်စာ</b><span class="place-address">${escape(zh||en)}</span>${zh&&en&&zh!==en?`<br><span class="my-en" lang="en">${escape(en)}</span>`:''}<span class="copy-row">${cnCopy?copy(cnCopy,'တရုတ်လို လိပ်စာ ကူးရန်'):''}${enCopy?copy(enCopy,'အင်္ဂလိပ်လို လိပ်စာ ကူးရန်'):''}</span></p>`:'')+
   (p.phone?`<p class="my-fact"><b>☎ ဖုန်း</b><a href="tel:${escape(p.phone.replace(/[^\d+]/g,''))}">${escape(p.phone)}</a></p>`:'')+
   `<div class="my-links"><a href="${escape(PlaceCore.maps(p))}" target="_blank" rel="noopener noreferrer">🗺 Google Maps မှာ ဖွင့်ရန် ↗</a></div></section>`;
 }
 function render(){
  const d=trip.days[selected];
  el('myDays').innerHTML=trip.days.map((d,i)=>`<button class="day-tab ${selected===i?'active':''}" data-day="${i}" aria-current="${selected===i?'date':'false'}"><span>${my(i+1)} ရက်မြောက်နေ့</span><b>${my(Number(d.date.slice(8)))} ဒီဇင်ဘာ</b></button>`).join('');
  el('date').textContent=dayLabel(d);
  el('dayName').innerHTML=d.myName?escape(d.myName)+(d.myRegion?` · ${escape(d.myRegion)}`:''):`<span lang="en">${escape(d.name)} · ${escape(d.region)}</span>`;
  let start=d.start;
  el('myCards').innerHTML=d.cards.map(c=>{
   const end=start+c.duration,[cat,color,paper]=categories[c.category]||categories.break,t=text(c);
   const times=`<div class="driver-times"><div><small>စမည့်အချိန်</small><strong>${clock(start)}</strong></div><div><small>ပြီးမည့်အချိန်</small><strong>${clock(end)}</strong></div><div><small>ကြာချိန်</small><strong>${duration(c.duration)}</strong></div></div>`;start=end;
   return `<article class="driver-card" style="--cat:${color};--card-bg:${paper}">${times}<h2>${t.title}</h2><span class="driver-category">${cat}${c.optional?' · အရန်အစီအစဉ်':''}</span>${c.place?place(c.place):''}${t.notes?`<details open><summary>အသေးစိတ်</summary><p>${t.notes}</p></details>`:''}</article>`;
  }).join('')||'<p class="driver-empty">ဒီနေ့အတွက် အစီအစဉ် မရှိသေးပါ။</p>';
 }
 async function json(url,options={}){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);try{const r=await fetch(url,{...options,cache:'no-store',signal:controller.signal});if(!r.ok)throw Error();return await r.json()}finally{clearTimeout(timer)}}
 const valid=s=>s&&Array.isArray(s.days)&&s.days.length===7&&s.days.every(d=>typeof d.date==='string'&&Number.isInteger(d.start)&&Array.isArray(d.cards)&&d.cards.every(c=>typeof c.title==='string'&&typeof c.notes==='string'&&Number.isInteger(c.duration)&&c.duration>0));
 async function update(){
  if(busy)return;busy=true;el('refresh').disabled=true;
  try{
   let next,nextRevision;
   if(shared){
    config??=await json('config.json');let data;
    if(config.provider==='supabase'){if(!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(config.supabaseUrl))throw Error();data=await json(config.supabaseUrl.replace(/\/$/,'')+'/rest/v1/rpc/orbit_load_trip',{method:'POST',headers:{apikey:config.supabaseKey,'Content-Type':'application/json'},body:JSON.stringify({p_id:room,p_key:key})})}
    else data=await json('api/rooms/'+encodeURIComponent(room),{headers:{Authorization:'Bearer '+key}});
    if(data.error)throw Error();next=data.trip;nextRevision=data.revision;
   }else{let saved;try{saved=localStorage.getItem('little-orbit-v1')}catch{}next=saved?JSON.parse(saved):await json('trip.json');nextRevision=JSON.stringify(next)}
   if(!valid(next))throw Error();
   if(!trip){const i=next.days.findIndex(d=>d.date===today);if(i>=0)selected=i}
   if(!trip||revision!==nextRevision){trip=next;revision=nextRevision;render()}
   el('sync').textContent=(shared?'နောက်ဆုံး ခရီးစဉ်':'ဒီဖုန်းထဲက ခရီးစဉ်')+' · စစ်ခဲ့ချိန် '+new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Taipei',hour:'2-digit',minute:'2-digit'});
  }catch{el('sync').textContent=trip?'အင်တာနက် မရပါ။ နောက်ဆုံးရထားတဲ့ ခရီးစဉ်ကို ပြထားပါသည်။':'ခရီးစဉ်ကို ဖွင့်လို့ မရပါ။ အင်တာနက်ကို စစ်ပြီး “ပြန်စစ်ရန်” ကို နှိပ်ပါ။'}finally{busy=false;el('refresh').disabled=false}
 }
 el('toEnglish').href='./'+location.hash;
 el('myDays').onclick=e=>{const b=e.target.closest('[data-day]');if(b){selected=Number(b.dataset.day);render()}};
 el('refresh').onclick=update;
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()});window.addEventListener('online',update);setInterval(()=>{if(!document.hidden)update()},15000);update();
})();
