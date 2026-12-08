// Weather: a live forecast for each trip day from Open-Meteo (free, no key). One request covers every day, each at the
// day's midday stop (the card nearest 13:00 that has map coordinates, Taiwan stops first), so a mountain day gets the mountain forecast.
// Only trip place coordinates are sent, never the phone's location. Kept on this device for an hour.
// Shown under the day's title and passed to Orbit chat (Weather.forDay) so it can answer "will it rain tomorrow?".
const Weather=(()=>{
 const STORE='little-orbit-weather',HOUR=36e5,GEO='little-orbit-geo';
 const SKY=[[0,'☀️','Sunny'],[2,'🌤️','Mostly sunny'],[3,'☁️','Cloudy'],[48,'🌫️','Foggy'],[57,'🌦️','Drizzle'],[67,'🌧️','Rain'],[77,'🌨️','Snow'],[82,'🌧️','Showers'],[86,'🌨️','Snow showers'],[99,'⛈️','Thunderstorms']];
 const sky=code=>SKY.find(([max])=>code<=max)||SKY[SKY.length-1];
 let data={},key='',busy=null;
 try{const saved=JSON.parse(localStorage.getItem(STORE)||'{}');if(Date.now()-saved.at<HOUR){data=saved.data||{};key=saved.key||''}}catch{}
 const taipeiToday=()=>new Date(Date.now()+8*HOUR).toISOString().slice(0,10);
 function point(d){
  let geo={};try{geo=JSON.parse(localStorage.getItem(GEO)||'{}')||{}}catch{}
  let t=d.start,best=null;
  for(const c of d.cards){const mid=t+c.duration/2;t+=c.duration;const p=c.place;if(!p)continue;
   const k=Number.isFinite(p.lat)?p:geo[[p.nameZh||p.name,p.address].join('|')];
   if(Number.isFinite(k?.lat)&&Number.isFinite(k?.lon)){const taiwan=k.lat>21&&k.lat<26.5&&k.lon>119&&k.lon<123,gap=Math.abs(mid-780)+(taiwan?0:1e4);if(!best||gap<best.gap)best={lat:+k.lat.toFixed(3),lon:+k.lon.toFixed(3),gap}}}
  return best;
 }
 // Days from today up to 15 days ahead (Open-Meteo's range), each with its own point.
 function wanted(){
  const today=taipeiToday(),last=new Date(Date.parse(today)+15*864e5).toISOString().slice(0,10);
  return (typeof state!=='undefined'&&state?.days||[]).map(d=>({date:d.date,p:d.date>=today&&d.date<=last?point(d):null})).filter(x=>x.p);
 }
 async function load(){
  const days=wanted();if(!days.length)return;
  const k=days.map(x=>x.date+'@'+x.p.lat+','+x.p.lon).join(';');if(k===key)return;
  const q=new URLSearchParams({latitude:days.map(x=>x.p.lat).join(','),longitude:days.map(x=>x.p.lon).join(','),daily:'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunset',hourly:'precipitation_probability',timezone:'Asia/Taipei',start_date:days[0].date,end_date:days[days.length-1].date});
  const r=await fetch('https://api.open-meteo.com/v1/forecast?'+q,{signal:AbortSignal.timeout(15000),referrerPolicy:'no-referrer'});if(!r.ok)throw Error('weather '+r.status);
  let list=await r.json();if(!Array.isArray(list))list=[list];
  const out={};
  days.forEach((x,i)=>{const f=list[i],j=f?.daily?.time?.indexOf(x.date);if(!(j>=0))return;
   const rain=(from,to)=>{let m=0;f.hourly.time.forEach((t,h)=>{if(t.startsWith(x.date)){const hr=+t.slice(11,13);if(hr>=from&&hr<to)m=Math.max(m,f.hourly.precipitation_probability[h]??0)}});return m};
   out[x.date]={code:f.daily.weather_code[j],min:Math.round(f.daily.temperature_2m_min[j]),max:Math.round(f.daily.temperature_2m_max[j]),rain:f.daily.precipitation_probability_max[j]??0,
    morning:rain(6,12),afternoon:rain(12,18),evening:rain(18,23),sunset:String(f.daily.sunset[j]||'').slice(11,16),elevation:Math.round(f.elevation||0)}});
  data=out;key=k;try{localStorage.setItem(STORE,JSON.stringify({at:Date.now(),key,data}))}catch{}
 }
 function line(w){const [,icon,word]=sky(w.code);return `${icon} ${word} · ${w.min}–${w.max}°C · rain: morning ${w.morning}%, afternoon ${w.afternoon}%, evening ${w.evening}%${w.sunset?' · sunset '+w.sunset:''}`}
 function paint(){
  const region=document.getElementById('dayRegion');if(!region||typeof state==='undefined'||!state?.days)return;
  let box=document.getElementById('dayWeather');
  if(!box){box=document.createElement('p');box.id='dayWeather';box.className='muted day-weather';region.after(box)}
  const w=data[state.days[day]?.date];box.hidden=!w;
  if(w)box.innerHTML=line(w)+' <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">forecast: Open-Meteo</a>';
 }
 // Called from render(): paint now, refresh in the background when the forecast is missing or over an hour old.
 function show(){
  paint();
  let fresh=false;try{fresh=Date.now()-JSON.parse(localStorage.getItem(STORE)||'{}').at<HOUR}catch{}
  if(fresh&&key===wanted().map(x=>x.date+'@'+x.p.lat+','+x.p.lon).join(';'))return;
  if(!fresh)key='';
  busy??=load().then(paint).catch(()=>{}).finally(()=>{busy=null});
 }
 function forDay(i){const w=data[state?.days?.[i]?.date];if(!w)return undefined;const [,,word]=sky(w.code);return {sky:word,min:w.min,max:w.max,rain:w.rain,morning:w.morning,afternoon:w.afternoon,evening:w.evening,sunset:w.sunset,elevation:w.elevation}}
 return {show,forDay};
})();
if(typeof state!=='undefined'&&state?.days)Weather.show();
