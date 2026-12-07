// Shared, escaped place presentation for the planner and Chinese driver view.
(() => {
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fields=['googleId','googleUrl','addressZh','phone','website','photo','photoCredit','approx','status','id','name','nameZh','address','description','descriptionZh','openingHours','openingHoursZh','source','bookingNote','bookingNoteZh','bookingUrl','bookingLabel','checked','research'];
 function url(value){try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}}
 // Orbit's family guide: short lists per section, plus the pages it came from.
 const GUIDE=[['kids','For the kids','🧒'],['adults','For you two','☕'],['costs','Costs & tickets','💰'],['watchOut','Watch out','⚠️'],['timing','Best time','🕘']];
 function validGuide(g){return g===undefined||(g&&typeof g==='object'&&!Array.isArray(g)&&GUIDE.every(([k])=>g[k]===undefined||(Array.isArray(g[k])&&g[k].length<=6&&g[k].every(v=>typeof v==='string'&&v.length<=300)))&&(g.sources===undefined||(Array.isArray(g.sources)&&g.sources.length<=8&&g.sources.every(s=>s&&typeof s.url==='string'&&!!url(s.url)&&typeof s.title==='string'&&s.title.length<=200)))&&(g.checked===undefined||typeof g.checked==='string'&&g.checked.length<=20))}
 function guideHtml(g){
  if(!g||!validGuide(g))return '';
  const parts=GUIDE.filter(([k])=>g[k]?.length).map(([k,label,icon])=>`<div class="guide-part guide-${k}"><h4><span aria-hidden="true">${icon}</span> ${label}</h4><ul>${g[k].map(v=>`<li>${escape(v)}</li>`).join('')}</ul></div>`).join('');
  return parts?`<details class="place-guide" open><summary>✦ Orbit’s guide</summary>${parts}<p class="guide-meta">${g.verified===false?'From AI knowledge, not checked online — confirm prices and hours. ':''}${g.checked?'Researched '+escape(g.checked)+'. ':''}${(g.sources||[]).map(s=>link(s.url,s.title)).join(' ')}</p></details>`:'';
 }
 function valid(p){return p&&typeof p==='object'&&validGuide(p.guide)&&!Array.isArray(p)&&typeof p.name==='string'&&p.name.trim().length>0&&p.name.length<=200&&fields.every(k=>p[k]===undefined||(typeof p[k]==='string'&&p[k].length<=3000))&&['source','bookingUrl','googleUrl','website','photo'].every(k=>!p[k]||!!url(p[k]))&&(p.rating===undefined||(Number.isFinite(p.rating)&&p.rating>=0&&p.rating<=5))&&(p.ratingCount===undefined||(Number.isInteger(p.ratingCount)&&p.ratingCount>=0))&&(p.sources===undefined||(Array.isArray(p.sources)&&p.sources.length<=8&&p.sources.every(s=>s&&typeof s.title==='string'&&s.title.length<=200&&typeof s.url==='string'&&!!url(s.url))))&&['lat','lon'].every(k=>p[k]===undefined||(Number.isFinite(p[k])&&Math.abs(p[k])<=(k==='lat'?90:180)))}
 const point=p=>Number.isFinite(p?.lat)&&Number.isFinite(p?.lon)?p.lat+','+p.lon:[p?.nameZh||p?.name,p?.address].filter(Boolean).join(' ');
 // A Google place opens its own Maps page; anything else searches by point or name.
 function maps(p){return url(p?.googleUrl)&&/^https:\/\/(maps\.google\.com|www\.google\.com|goo\.gl|maps\.app\.goo\.gl)\//.test(p.googleUrl)?url(p.googleUrl):'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(point(p))}
 function directions(from,to){return 'https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(point(from))+'&destination='+encodeURIComponent(point(to))+'&travelmode=driving'}
 function link(href,label,className=''){return url(href)?`<a${className?` class="${className}"`:''} href="${escape(url(href))}" target="_blank" rel="noopener noreferrer">${escape(label)} ↗</a>`:''}
 const fact=(icon,label,value,className='')=>`<div class="place-fact"><dt><span aria-hidden="true">${icon}</span> ${label}</dt><dd${className?` class="${className}"`:''}>${value}</dd></div>`;
 // Copy buttons for the address: hard to select by finger on a phone. Map notes like "(pin is street-level)" are left out.
 const plainAddress=a=>String(a||'').replace(/\s*\((?:map )?pin[^)]*\)/gi,'').trim();
 function copyButtons(p,zh){
  const en=plainAddress(p.address),cn=plainAddress(p.addressZh),main=zh?(cn||en):en,other=!zh&&cn&&cn!==en?cn:'';
  const b=(text,label,done)=>`<button type="button" class="copy-address" data-copy="${escape(text)}" data-done="${escape(done)}">📋 ${escape(label)}</button>`;
  return main?`<span class="copy-row">${b(main,zh?'複製地址':'Copy address',zh?'✓ 已複製':'✓ Copied')}${other?b(other,'Copy Chinese address','✓ Copied'):''}</span>`:'';
 }
 async function copyText(t){
  try{await navigator.clipboard.writeText(t);return true}catch{}
  try{const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.append(a);a.select();a.setSelectionRange(0,t.length);const ok=document.execCommand('copy');a.remove();return ok}catch{return false}
 }
 document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-copy]');if(!b)return;e.preventDefault();e.stopPropagation();
  b.dataset.label??=b.textContent;
  if(await copyText(b.dataset.copy)){b.textContent=b.dataset.done;b.classList.add('copied')}
  else{const dd=b.closest('dd');if(dd){const r=document.createRange();r.selectNodeContents(dd.firstChild||dd);getSelection().removeAllRanges();getSelection().addRange(r)}}
  clearTimeout(b._t);b._t=setTimeout(()=>{b.textContent=b.dataset.label;b.classList.remove('copied')},2200);
 });
 function html(p,zh=false){
  if(!valid(p))return '';
  const description=zh?(p.descriptionZh||p.description):p.description,hours=zh?(p.openingHoursZh||p.openingHours):p.openingHours;
  const booking=escape(zh?(p.bookingNoteZh||'是否需購票或預約尚未確認，請向場地查詢。'):(p.bookingNote||'Booking requirement not confirmed. Check with the venue.'));
  return `<section class="place-info" aria-label="${zh?'地點':'Place'}"><div class="place-title"><strong>${escape(zh?(p.nameZh||p.name):p.name)}</strong>${p.status==='temporarily_closed'||p.status==='permanently_closed'?`<span class="place-closed">${zh?(p.status==='temporarily_closed'?'暫停營業':'已永久停業'):(p.status==='temporarily_closed'?'Temporarily closed':'Permanently closed')}</span>`:''}${!zh&&p.nameZh?`<span class="place-secondary" lang="zh-Hant">${escape(p.nameZh)}</span>`:''}</div>${url(p.photo)?`<figure class="place-photo"><img src="${escape(url(p.photo))}" alt="" loading="lazy" referrerpolicy="no-referrer">${p.photoCredit?`<figcaption>${zh?'相片：':'Photo: '}${escape(p.photoCredit)}</figcaption>`:''}</figure>`:''}${Number.isFinite(p.rating)?`<p class="place-rating"><span aria-hidden="true">★</span> ${p.rating.toFixed(1)}${p.ratingCount?` <span>(${p.ratingCount.toLocaleString('en')} ${zh?'則 Google 評論':'Google reviews'})</span>`:''}</p>`:''}${description?`<p class="place-description">${escape(description)}</p>`:''}${zh?'':guideHtml(p.guide)}${p.verified===false?`<p class="place-unverified">${zh?'⚠ 以上資料由 AI 依既有知識提供，未經網站核實，出發前請確認營業時間及票券。':'⚠ From AI knowledge, not checked against a website. Confirm hours and tickets before you go.'}</p>`:''}<dl class="place-facts">${fact('📍',zh?'地址':'Address',escape((zh&&p.addressZh)||p.address||(zh?'尚無完整地址，請查看地圖並確認入口。':'No street address yet. Check the map and entrance.'))+copyButtons(p,zh)+(p.approx?`<span class="place-approx">${zh?'地圖位置為大約位置（'+escape(p.approx)+'附近）':'≈ Map pin is approximate (near '+escape(p.approx)+')'}</span>`:''),'place-address')}${p.phone?fact('☎',zh?'電話':'Phone',`<a href="tel:${escape(p.phone.replace(/[^\d+]/g,''))}">${escape(p.phone)}</a>`,'place-phone'):''}${hours?fact('🕘',zh?'營業時間':'Opening hours',escape(hours),'place-hours'):''}${fact('🎟',zh?'票券／預約':'Tickets & booking',booking,'place-booking')}</dl><div class="place-links">${link(maps(p),zh?'開啟 Google 地圖':'Open in Google Maps','maps-button')}${link(p.bookingUrl,zh?'票券／預約資訊':p.bookingLabel||'Booking information')}${p.website&&p.website!==p.bookingUrl?link(p.website,zh?'官方網站':'Website'):''}</div>${p.googleId?`<p class="place-attribution">${zh?'地點資料來自 Google 地圖':'Place details from Google Maps'}</p>`:''}<details class="place-source"><summary>${zh?'資料來源與更多資訊':'Sources & more'}</summary>${p.sources?.length?p.sources.map(s=>link(s.url,s.title)).join(' '):link(p.source,zh?'查看來源':'View source')}${p.research?`<p>${zh?'由 AI 協助研究，請確認地址及日期。':'Researched with AI. Confirm the address and visit date.'}</p>`:''}<p>${escape(p.checked?(zh?'資料查閱日期：':'Information checked: ')+p.checked:(zh?'自行輸入的資料，請確認。':'User-entered details; confirm with the venue.'))}</p>${link('https://www.google.com/search?q='+encodeURIComponent((p.nameZh||p.name)+' '+(p.address||'')+' official tickets reservation'),zh?'搜尋官方票券資訊':'Search official ticket information')}<p>${zh?'搜尋連結不代表已確認可訂票。':'Search results are not a confirmed booking link.'}</p></details></section>`;
 }
 window.PlaceCore={valid,url,maps,directions,link,html,escape,guideHtml};
})();
