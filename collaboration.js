// Versioned shared snapshots: stale edits never silently overwrite a partner's work.
(() => {
  let config,room=null,revision=0,dirty=false,busy=false,conflict=false,suppress=false,version=0,ready=false,timer;
  function status(text){$('collaborationPanel').hidden=false;$('collaborationStatus').textContent=text;$('collaborationPanel').dataset.state=/saving|opening/i.test(text)?'busy':/unavailable|conflict|updated this trip|incomplete|retry|could not/i.test(text)?'error':'ready'}
  function publicKey(key){if(key.startsWith('sb_publishable_'))return true;try{return JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role==='anon'}catch{return false}}
  function auth(){return {Authorization:'Bearer '+room.key,'Content-Type':'application/json'}}
  async function request(action,payload={}){
    if(!config)config=await fetch('config.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Sharing configuration is missing.');return r.json()});
    let url,options;
    if(config.provider==='supabase'){
      if(config.supabaseKey&&!publicKey(config.supabaseKey))throw Error('Use a public publishable or anon key. Secret keys cannot be used in a browser.');
      if(!config.supabaseUrl||!config.supabaseKey)throw Error('Shared hosting needs its one-time Supabase setup. Your local plan is safe.');
      if(!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(config.supabaseUrl))throw Error('Invalid Supabase project URL.');
      url=config.supabaseUrl.replace(/\/$/,'')+'/rest/v1/rpc/'+({create:'orbit_create_trip',load:'orbit_load_trip',save:'orbit_save_trip'})[action];
      const body=action==='create'?{p_trip:payload.trip}:action==='load'?{p_id:room.id,p_key:room.key}:{p_id:room.id,p_key:room.key,p_revision:payload.revision,p_trip:payload.trip};
      options={method:'POST',headers:{apikey:config.supabaseKey,'Content-Type':'application/json'},body:JSON.stringify(body)};
    }else{
      url=action==='create'?'api/rooms':'api/rooms/'+room.id;
      options={method:action==='create'?'POST':action==='save'?'PUT':'GET',headers:room?auth():{'Content-Type':'application/json'}};
      if(action!=='load')options.body=JSON.stringify(payload);
    }
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),action==='load'?30000:12000);let response,data;
    try{response=await fetch(url,{...options,signal:controller.signal});data=await response.json()}catch{throw Error('Shared server is unavailable. Your edits remain on this device; retry when connected.')}finally{clearTimeout(timeout)}
    if(response.status===409||data?.conflict)return {...data,conflict:true};
    if(data?.code==='PGRST202')throw Error('The shared database setup is incomplete. Run supabase/setup.sql in the project SQL Editor, then try again.');
    if(!response.ok||data?.error)throw Error(data?.error??data?.message??'Sharing is not configured on this host yet.');
    return data;
  }
  function applyRemote(data){
    validate(data.trip);suppress=true;state=data.trip;revision=data.revision;history=[];historyDays=[];persist();render();suppress=false;status('● Shared trip · up to date');$('saveStatus').textContent='● Shared · saved';$('storageMode').textContent='Private shared trip · changes sync between your devices';
  }
  function markConflict(){conflict=true;$('conflictActions').hidden=false;status('Your partner updated this trip while you were editing. Your edits are still here. Export them, then load the latest shared plan.');$('saveStatus').textContent='Changes need review'}
  async function save(){
    if(!room||!dirty||busy||conflict)return;
    busy=true;const savedVersion=version,snapshot=structuredClone(state);
    try{const data=await request('save',{trip:snapshot,revision});if(data.conflict){markConflict();return}revision=data.revision;dirty=version!==savedVersion;try{if(!dirty)localStorage.removeItem('orbit-pending-'+room.id);else localStorage.setItem('orbit-pending-'+room.id,JSON.stringify({revision,trip:state}))}catch{}status(dirty?'Saving latest changes…':'● Shared trip · up to date');$('saveStatus').textContent=dirty?'Syncing…':'● Shared · saved'}catch(e){status(e.message);$('saveStatus').textContent='Saved locally · sync pending'}finally{busy=false;if(dirty&&!conflict)timer=setTimeout(save,3000)}
  }
  window.orbitSync={queue(){if(!ready||!room||suppress)return;dirty=true;version++;try{localStorage.setItem('orbit-pending-'+room.id,JSON.stringify({revision,trip:state}))}catch{}status('Saving your changes to the shared trip…');$('saveStatus').textContent='Syncing…';clearTimeout(timer);timer=setTimeout(save,350)}};
  async function poll(){
    if(!room||busy||conflict||window.orbitDragging||document.hidden||$('editor').open||$('branchEditor').open||$('moveEditor').open)return;
    if(dirty)return save();busy=true;const pollVersion=version;
    try{const data=await request('load');if(data.revision!==revision){if(window.orbitDragging||$('editor').open||$('branchEditor').open||$('moveEditor').open)return;if(dirty||version!==pollVersion){markConflict();return}applyRemote(data)}else status('● Shared trip · up to date')}catch(e){status(e.message)}finally{busy=false}
  }
  $('share').onclick=()=>{if(!ready)return notify('Wait for the trip to finish loading.');$('shareEditor').showModal();$('createShare').hidden=!!room;$('shareLinkArea').hidden=!room;$('shareStatus').textContent=room?'Your private editing link is ready.':'Create a shared copy of the plan currently on this device.';if(room)$('shareLink').value=location.href};
  $('shareClose').onclick=()=>$('shareEditor').close();
  $('createShare').onclick=async()=>{const button=$('createShare');button.disabled=true;button.setAttribute('aria-busy','true');button.textContent='Creating shared trip…';$('shareStatus').textContent='Creating your shared trip…';const snapshot=structuredClone(state);try{const data=await request('create',{trip:snapshot});room={id:data.id,key:data.key};revision=data.revision;location.hash=new URLSearchParams({room:room.id,key:room.key}).toString();remember();$('shareLink').value=location.href;$('shareLinkArea').hidden=false;button.hidden=true;$('shareStatus').textContent='Shared trip created. Send this link to your wife.';status('● Shared trip · up to date');$('saveStatus').textContent='● Shared · saved';$('storageMode').textContent='Private shared trip · changes sync between your devices';if(JSON.stringify(snapshot)!==JSON.stringify(state))window.orbitSync.queue()}catch(e){$('shareStatus').textContent=e.message}finally{button.disabled=false;button.removeAttribute('aria-busy');button.textContent=room?'Shared trip created':'Try creating shared trip'}};
  $('copyShare').onclick=async()=>{try{await navigator.clipboard.writeText($('shareLink').value);notify('Private trip link copied')}catch{$('shareLink').select();notify('Select and copy the private link above.')}};
  $('backupDraft').onclick=()=>$('export').click();
  $('loadLatest').onclick=async()=>{if(busy)return;busy=true;$('loadLatest').disabled=true;$('loadLatest').setAttribute('aria-busy','true');$('loadLatest').textContent='Loading latest plan…';try{const data=await request('load');validate(data.trip);try{localStorage.setItem('little-orbit-unsynced-backup',JSON.stringify(state))}catch{}dirty=false;conflict=false;try{localStorage.removeItem('orbit-pending-'+room.id)}catch{}$('conflictActions').hidden=true;applyRemote(data);notify('Latest shared plan loaded. Your previous edits are kept in the recovery backup.')}catch(e){status(e.message)}finally{busy=false;$('loadLatest').disabled=false;$('loadLatest').removeAttribute('aria-busy');$('loadLatest').textContent='Load latest shared plan'}};
  // Each device remembers the last shared trip it opened, so the plain address reopens it (and Orbit) automatically.
  const REMEMBER='little-orbit-shared-trip';
  function remember(){try{localStorage.setItem(REMEMBER,JSON.stringify(room))}catch{}}
  function remembered(){try{const r=JSON.parse(localStorage.getItem(REMEMBER));return /^[0-9a-f-]{36}$/i.test(r?.id||'')&&/^[0-9a-f]{64}$/i.test(r?.key||'')?r:null}catch{return null}}
  function forget(){try{localStorage.removeItem(REMEMBER)}catch{}}
  document.addEventListener('orbit-ready',async()=>{
    const params=new URLSearchParams(location.hash.slice(1));let id=params.get('room'),key=params.get('key'),restored=false;
    if(!(id&&key)&&!params.has('local')){const saved=remembered();if(saved){({id,key}=saved);restored=true;window.history.replaceState(null,'','#'+new URLSearchParams({room:id,key}))}}
    if(id&&key){room={id,key};status(restored?'Reopening your shared trip on this device…':'Opening your shared trip…');setEditingEnabled(false);openRoom(restored,0)}else finish();
  });
  // A weak phone signal must not leave the trip unloaded: keep retrying until the shared trip opens.
  let retryTimer=null,retryAgain=null;
  function finish(){ready=true;setEditingEnabled(true);setInterval(poll,3000)}
  async function openRoom(restored,attempt){
    retryTimer=null;retryAgain=null;busy=true;
      try{const data=await request('load');let pending;try{pending=JSON.parse(localStorage.getItem('orbit-pending-'+room.id))}catch{}if(pending){validate(pending.trip);suppress=true;state=pending.trip;revision=pending.revision;persist();render();suppress=false;dirty=true;if(data.revision!==revision)markConflict();else{ready=true;save()}}else applyRemote(data);remember()}catch(e){if(restored&&/unavailable or private link/i.test(e.message)){forget();room=null;window.history.replaceState(null,'',location.pathname);status('The shared trip saved on this device is no longer available. Showing this device’s plan.')}else if(/Shared server is unavailable/.test(e.message)){const wait=Math.min(30,3*2**attempt);status(`Can't reach the shared trip yet (weak signal?). Trying again in ${wait} s… Showing the plan saved on this phone.`);$('saveStatus').textContent='Connecting…';$('days').inert=false;retryAgain=()=>{clearTimeout(retryTimer);openRoom(restored,attempt+1)};retryTimer=setTimeout(retryAgain,wait*1000);return}else{status(e.message+' Reload this link to try again.');$('saveStatus').textContent='Shared trip not loaded';room=null;return}}finally{busy=false}
    finish();
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&retryAgain)retryAgain();else if(!document.hidden&&ready)poll()});
  window.addEventListener('online',()=>{if(retryAgain)retryAgain();else if(ready)poll()});
  function setEditingEnabled(enabled){$('timeline').inert=!enabled;$('days').inert=!enabled;$('library').inert=!enabled;for(const id of ['new','addBottom','fit','start','end','undo','import','mobileAdd','mobileNow','mobileUndo'])$(id).disabled=!enabled;if(enabled)$('mobileUndo').disabled=!history.length}
  $('forgetShare').onclick=()=>{forget();location.href=location.pathname+'#local';location.reload()};
  window.addEventListener('beforeunload',e=>{if(room&&dirty){e.preventDefault();e.returnValue=''}});
})();
