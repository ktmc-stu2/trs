/* RTDB 镜像 + 写入助手 + 本机绑定(keeper 自愈) + 全国车站表 + 共享 UI + 样式自愈 v8 */
const MM=96/25.4;
const $=id=>document.getElementById(id);
const pad=(n,l=6)=>String(n).padStart(l,'0');
const tno=(p,n)=>p+pad(n);
const money=x=>(Math.round(x*100)/100).toFixed(2);
const r5=x=>Math.round(x*2)/2;
const ymd=d=>d.getFullYear()+pad(d.getMonth()+1,2)+pad(d.getDate(),2);
const hm=d=>pad(d.getHours(),2)+':'+pad(d.getMinutes(),2);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hash=s=>{let v=7;for(const c of String(s))v=(v*31+c.charCodeAt(0))>>>0;return v;};
const MULT={硬座:1,软座:1.6,硬卧:1.8,软卧:2.6,无座:1,二等座:1,一等座:1.6,商务:3};
/* 样式自愈 */
const RS=window.retroStatus={mode:'pending',src:'',rules:0,stage:''};
function probeCore(){const p=document.createElement('i');p.style.cssText='position:absolute;left:-9999px;top:0;';
 (document.body||document.documentElement).appendChild(p);const cs=getComputedStyle(p);
 const ok=cs.boxSizing==='border-box'&&/SimSun|宋体/i.test(cs.fontFamily);p.remove();return ok;}
function injectStyle(css,src){const st=document.createElement('style');st.id='retroInjected';st.setAttribute('data-src',src);st.textContent=css;document.head.appendChild(st);return st;}
function sheetRules(st){try{return st.sheet?st.sheet.cssRules.length:0;}catch(e){return -1;}}
function banner(kind){const MSG={truncated:'内嵌样式不完整：js/retro-css.js 可能被截断，请重新完整复制。',
 parse:'样式已注入但解析异常：请确认 js/retro-css.js 未被改码。',
 missing:'css/retro.css 与 js/retro-css.js 皆无法载入：请确认已部署。',
 unknown:'样式注入后探针仍失败：请硬刷新（Ctrl+Shift+R）。'};
 let b=$('cssFail');if(!b){b=document.createElement('div');b.id='cssFail';
  b.style.cssText='position:fixed;left:0;right:0;top:0;background:#a03030;color:#fff;padding:8px 14px;font:14px Arial,"SimSun",sans-serif;z-index:999';
  document.body.appendChild(b);}
 b.style.display='block';b.textContent=MSG[kind]||MSG.unknown;}
function useString(css,src,expectSentinel){RS.src=src;const st=injectStyle(css,src);RS.rules=sheetRules(st);
 if(expectSentinel&&css.indexOf(window.RETRO_SENTINEL||'__RETRO_END_v4__')<0){RS.mode='failed:truncated';banner('truncated');return;}
 if(probeCore()){RS.mode='injected';console.warn('[retro] css/retro.css 未生效，已自 '+src+' 注入（'+RS.rules+' 规则）。');return;}
 if(RS.rules<100){RS.mode='failed:parse';banner('parse');return;}
 RS.mode='failed:unknown';banner('unknown');}
function loadScript(src,ok,fail){const s=document.createElement('script');s.src=src;s.onload=ok||function(){};s.onerror=fail||function(){};document.head.appendChild(s);return s;}
function fetchCSS(){fetch('css/retro.css',{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.text();})
 .then(css=>useString(css,'fetch:css/retro.css',false)).catch(()=>{RS.mode='failed:missing';banner('missing');});}
function ensureRetroCSS(){RS.stage='probe0';
 if(probeCore()){RS.mode='external';RS.src='css/retro.css';return;}
 if(window.RETRO_CSS){useString(window.RETRO_CSS,'window.RETRO_CSS',true);return;}
 loadScript('js/retro-css.js',()=>{if(window.RETRO_CSS)useString(window.RETRO_CSS,'js/retro-css.js',true);else fetchCSS();},fetchCSS);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ensureRetroCSS);else ensureRetroCSS();
/* 全国车站表 */
let ALL_STATIONS=[];
function parseStationNames(){const out=[];const raw=window.station_names;if(typeof raw!=='string')return out;
 raw.split('@').forEach(seg=>{if(!seg)return;const f=seg.split('|');if(f.length<3)return;
  let name='',code='',py='',fpy='';
  for(const x of f){const v=String(x||'').trim();if(!v)continue;
   if(!name&&/[一-龥]/.test(v)){name=v;continue;}
   if(!code&&/^[A-Z]{2,4}$/.test(v)){code=v;continue;}
   if(/^[a-z]{2,}$/.test(v)){if(v.length>=fpy.length)fpy=v;if(!py||v.length<py.length)py=v;}}
  if(name)out.push({name:name,code:code,py:py||fpy,fpy:fpy});});
 return out;}
function ensureStationData(cb){if(ALL_STATIONS.length){cb&&cb(ALL_STATIONS);return;}
 if(window.station_names){ALL_STATIONS=parseStationNames();cb&&cb(ALL_STATIONS);return;}
 loadScript('js/station_name.js',()=>{ALL_STATIONS=parseStationNames();cb&&cb(ALL_STATIONS);},()=>{ALL_STATIONS=[];cb&&cb(ALL_STATIONS);});}
function stationSearch(q,limit){ensureStationData();const s=String(q||'').trim().toLowerCase();limit=limit||60;
 const base=[];const seen={};
 const push=(name,code,py)=>{if(!name||seen[name])return;seen[name]=1;base.push({name:name,code:code||'',py:py||''});};
 for(const k in DB.stations){const st=DB.stations[k];push(st.name,st.code,st.pinyin);}
 for(const k in DB.trains)(DB.trains[k].stops||[]).forEach(sp=>push(sp.st,'',''));
 ALL_STATIONS.forEach(a=>push(a.name,a.code,a.py||a.fpy));
 if(!s)return base.slice(0,limit);
 return base.filter(x=>(x.name.toLowerCase().indexOf(s)>=0)||(x.code&&x.code.toLowerCase()===s)||(x.py&&x.py.indexOf(s)>=0)).slice(0,limit);}
window.ensureStationData=ensureStationData;window.stationSearch=stationSearch;
/* RTDB */
const DB=window.DB={settings:{},stations:{},windows:{},trains:{},clerks:{},design:{w:80,h:55,els:[]},fonts:{},issued:{},voids:{},sets:{}};
const DBERR=window.DBERR={};
const R=p=>firebase.database().ref('trs/'+p);
function secApp(name){try{return firebase.app(name);}catch(e){return firebase.initializeApp(window.FIREBASE_CONFIG,name);}}
(function(){try{const orig=firebase.functions.bind(firebase);firebase.functions=function(region){return orig(region||'asia-east1');};}catch(e){}})();
const DEVKEY='trs.device';
function getDevice(){try{return JSON.parse(localStorage.getItem(DEVKEY))||null;}catch(e){return null;}}
function setDevice(d){try{localStorage.setItem(DEVKEY,JSON.stringify(d));}catch(e){}}
function clearDevice(){try{localStorage.removeItem(DEVKEY);}catch(e){}}
let bindToastDone=false,keeperTimer=null;
function syncDeviceProfile(){const d=getDevice();if(!d||!window.AU||!AU.user)return Promise.resolve();
 const p={};const cur=AU.profile||{};
 if(cur.winId!==d.winId)p.winId=d.winId;
 if(cur.stationId!==d.stationId)p.stationId=d.stationId;
 if(!Object.keys(p).length)return Promise.resolve();
 return R('clerks/'+AU.user.uid).update(p)
  .then(()=>{delete DBERR['profile.winId'];paintDbErr();})
  .catch(e=>{const c=(e&&e.code)||'PERMISSION_DENIED';DBERR['profile.winId']=c;paintDbErr();
   if(!bindToastDone){bindToastDone=true;beep('err');
    toast('本机绑定写入被拒（'+c+'）：规则需含 clerks/{uid}/winId 本人可写；已自动每4秒重试，请重新发布 database.rules.json');}});}
function startBindingKeeper(winId){if(!winId||keeperTimer)return;
 let tries=0;
 keeperTimer=setInterval(()=>{
  const cur=AU&&AU.profile?AU.profile.winId:null;
  if(cur===winId){clearInterval(keeperTimer);keeperTimer=null;delete DBERR['profile.winId'];paintDbErr();
   if(bindToastDone){toast('本机绑定已同步，窗口权限恢复。');bindToastDone=false;}return;}
  if(tries++>60){clearInterval(keeperTimer);keeperTimer=null;return;}
  syncDeviceProfile();},4000);}
function deviceLabel(){const d=getDevice();if(!d)return '未绑定';
 const w=DB.windows[d.winId],s=DB.stations[d.stationId];
 return (s?s.name:'?')+'站 '+(w?w.no:'?')+'号窗口';}
function applyPath(p,v){
 if(p==='settings')DB.settings=v||{};
 else if(p==='stations')DB.stations=v||{};
 else if(p==='windows')DB.windows=v||{};
 else if(p==='trains')DB.trains=v||{};
 else if(p==='design')DB.design=v||{w:80,h:55,els:[]};
 else if(p==='fonts')DB.fonts=v||{};
 else if(p==='clerks')DB.clerks=v||{};
 else if(p.indexOf('clerks/')===0){DB.clerks={};if(v)DB.clerks[p.slice(7)]=v;}
 else if(p==='issued')DB.issued=v||{};
 else if(p==='voids')DB.voids=v||{};
 else if(p==='sets')DB.sets=v||{};
 else if(p.indexOf('issued/')===0){DB.issued[p.slice(7)]=v||{};}
 else if(p.indexOf('voids/')===0){DB.voids[p.slice(6)]=v||{};}
 else if(p.indexOf('sets/')===0){DB.sets[p.slice(5)]=v||{};}
 if(window.onMirror)try{window.onMirror();}catch(e){}
}
function startMirror(role,winId,uid,done){
 const paths=['settings','stations','windows','trains','design','fonts'];
 if(winId)paths.push('issued/'+winId,'voids/'+winId,'sets/'+winId);
 if(role==='admin')paths.push('clerks','issued','voids','sets');
 else if(uid)paths.push('clerks/'+uid);
 const go=()=>{if(winId&&window.AU&&AU.user){Promise.resolve(syncDeviceProfile()).then(()=>{startBindingKeeper(winId);attachAll(paths,role,done);},()=>{startBindingKeeper(winId);attachAll(paths,role,done);});}else attachAll(paths,role,done);};
 go();}
function attachAll(paths,role,done){
 let pending=paths.length,finished=false;
 const finish=()=>{if(finished)return;finished=true;paintDbErr();
  if(role==='admin')reconcilePublicIndex();
  done&&done(Object.keys(DBERR).length?Object.assign({},DBERR):null);};
 paths.forEach(p=>{let first=true;const tries={n:0};
  const onVal=s=>{delete DBERR[p];applyPath(p,s.val());
   if(first){first=false;if(pending>0&&--pending===0)finish();}paintDbErr();};
  const onErr=e=>{DBERR[p]=(e&&e.code)||'PERMISSION_DENIED';
   if(tries.n<4){tries.n++;setTimeout(()=>{try{R(p).off(onVal,onErr);}catch(_){}
    try{R(p).on('value',onVal,onErr);}catch(_){}},1500*tries.n);}
   if(first){first=false;if(pending>0&&--pending===0)finish();}
   paintDbErr();};
  R(p).on('value',onVal,onErr);});
 setTimeout(finish,9000);
}
function reconcilePublicIndex(){
 if(!window.AU||AU.role!=='admin')return;
 const clerks=DB.clerks||{},wins=DB.windows||{},sts=DB.stations||{};
 R('publicIndex').once('value').then(s=>{const cur=s.val()||{};const ps=[];
  Object.keys(clerks).forEach(uid=>{const c=clerks[uid];if(!c||!c.uidNo)return;
   const w=wins[c.winId]||null;const st=w?(sts[w.stationId]||null):null;
   const want={name:c.name||'',role:c.role||'clerk',label:c.status==='approved'?'启用':(c.status||'pending'),
    bureau:(st&&st.bureau)||'',station:st?st.name:'',win:w?w.no:'',office:st?st.office:''};
   const old=cur[c.uidNo]||{};
   if(w&&!old.next)want.next=tno(w.prefix,w.cur);
   const same=Object.keys(want).every(k=>old[k]===want[k]);
   if(!same)ps.push(R('publicIndex/'+c.uidNo).set(Object.assign({},old,want)).catch(()=>{}));});
  return Promise.all(ps);}).catch(()=>{});
}
function paintDbErr(){
 const keys=Object.keys(DBERR);let bar=$('dbErrBar');
 if(!keys.length){if(bar)bar.remove();return;}
 if(!bar){bar=document.createElement('div');bar.id='dbErrBar';
  bar.style.cssText='position:fixed;left:0;right:0;top:0;z-index:998;background:#a03030;color:#fff;padding:6px 12px;font:13px Arial,"SimSun";display:flex;gap:10px;align-items:center;flex-wrap:wrap';
  document.body.appendChild(bar);}
 bar.innerHTML='';
 const t=document.createElement('span');
 t.textContent='节点读写被拒：'+keys.join('、')+'（正在自动重试；若持续请重新发布 database.rules.json）';
 const b=document.createElement('button');b.textContent='重试';b.style.cssText='padding:1px 10px;font-size:12px';b.onclick=()=>location.reload();
 const c=document.createElement('button');c.textContent='诊断';c.style.cssText='padding:1px 10px;font-size:12px';
 c.onclick=()=>trsDiag().then(r=>alert(r.map(x=>x.path+' → '+x.state).join('\n')));
 bar.append(t,b,c);
}
async function trsDiag(){
 const out=[];const uid=AU&&AU.user?AU.user.uid:null;
 if(!uid)return[{path:'auth',state:'未登入'}];
 const probe=async(path,val)=>{try{await R(path).set(val);await R(path).remove();out.push({path:'trs/'+path,state:'OK 可写'});}
  catch(e){out.push({path:'trs/'+path,state:(e&&e.code)||'DENIED'});}};
 try{const s=await R('clerks/'+uid).once('value');const v=s.val()||{};
  out.push({path:'profile',state:(v.role||'?')+' / '+(v.status||'?')+' / win='+(v.winId||'无')});}catch(e){out.push({path:'profile',state:'读取失败'});}
 out.push({path:'device',state:deviceLabel()});
 out.push({path:'css',state:RS.mode+(RS.src?' @'+RS.src:'')+' rules='+RS.rules});
 out.push({path:'stations_db',state:ALL_STATIONS.length+' 全国站'});
 out.push({path:'dberr',state:Object.keys(DBERR).join(',')||'无'});
 await probe('diag/'+uid+'/probe',{ts:Date.now()});
 await probe('clerks/'+uid+'/winId', (AU.profile&&AU.profile.winId)||getDevice()&&getDevice().winId||'');
 if(AU.role==='admin'){await probe('settings/__probe',{v:1});await probe('stations/__probe',{id:'__probe',name:'探测',on:true});}
 const d=getDevice();if(d&&d.winId)await probe('windows/'+d.winId+'/__probe',1);
 console.table(out);return out;
}
window.trsDiag=trsDiag;
const wSet=w=>{const c=Object.assign({},w);delete c.issued;delete c.voids;delete c.sets;
 Object.keys(c).forEach(k=>{if(c[k]===undefined)delete c[k];});return R('windows/'+w.id).set(c);};
const pushIssued=(wid,t)=>R('issued/'+wid).push(t);
const pushVoid=(wid,v)=>R('voids/'+wid).push(v);
const pushSet=(wid,s)=>R('sets/'+wid).push(s);
const setNode=(p,v)=>R(p).set(v);
const removeNode=p=>R(p).remove();
function allocNumbers(wid,n){return new Promise((res,rej)=>{
 R('windows/'+wid+'/cur').transaction(c=>(typeof c==='number'?c:0)+n,(err,ok,snap)=>{
  if(err||!ok)return rej(err||new Error('TX_ABORTED'));
  res(snap.val()-n);
 },false);});}
function audit(act,detail){if(!window.AU||!AU.user)return;
 R('audit').push({ts:Date.now(),uid:AU.user.uid,uidNo:AU.uidNo||'',name:(AU.profile&&AU.profile.name)||'',act:act,detail:detail||''}).catch(()=>{});}
const arrOf=o=>Object.keys(o||{}).map(k=>Object.assign({id:k},o[k]));
const issuedOf=wid=>arrOf(DB.issued[wid]).sort((a,b)=>(a.ts||0)-(b.ts||0));
const voidsOf=wid=>arrOf(DB.voids[wid]).sort((a,b)=>(a.ts||0)-(b.ts||0));
const setsOf=wid=>arrOf(DB.sets[wid]).sort((a,b)=>(b.ts||0)-(a.ts||0));
const station=id=>DB.stations[id];
const win=id=>DB.windows[id];
const user=uid=>DB.clerks[uid];
const stName=w=>{const s=station(w&&w.stationId);return s?s.name+'站':'未知站';};
const train=code=>{const k=String(code||'').trim().toUpperCase();return DB.trains[k]||null;};
function priceFor(tr,cls,kind){const keys=Object.keys(tr.seats||{});if(!keys.length)return 0;
 const s=tr.seats[cls]||tr.seats[keys[0]];const base=s.price;
 if(kind==='免')return 0;
 if(kind==='孩')return r5(base*.5);
 if(kind==='学')return r5((tr.type==='G'||tr.type==='D')?base*.75:((tr.seats['硬座']||s).price)*.5);
 return base;}
let AC=null,muted=false;
try{muted=localStorage.getItem('trs.mute')==='1';}catch(e){}
function beep(k){if(muted)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
 const t=AC.currentTime,g=AC.createGain();g.connect(AC.destination);
 if(k==='print'){const b=AC.createBuffer(1,AC.sampleRate*.35,AC.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)*.25;const s=AC.createBufferSource();s.buffer=b;s.connect(g);g.gain.value=.5;s.start();return;}
 const o=AC.createOscillator();o.connect(g);o.frequency.value={ok:880,err:180,key:1200,ding:660}[k]||880;o.type=k==='err'?'square':'sine';
 g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+(k==='err'?.3:.15));o.start(t);o.stop(t+.35);}catch(e){}}
function setMuted(m){muted=m;try{localStorage.setItem('trs.mute',m?'1':'0');}catch(e){}
 document.querySelectorAll('.sndBtn').forEach(b=>{b.textContent=m?'🔇 静音':'🔊 声音';b.classList.toggle('off',m);});}
function toast(msg,undo){let t=$('toast');if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t);}
 t.innerHTML='';t.appendChild(document.createTextNode(msg));
 if(undo){const b=document.createElement('button');b.textContent='撤销';b.onclick=()=>{undo();t.classList.remove('on');};t.appendChild(b);}
 t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),6000);}
const FONT_STACK='Arial,"SimSun","宋体","NSimSun",sans-serif';
async function ensureFonts(){for(const k in DB.fonts){const f=DB.fonts[k];try{
 if(document.fonts.check('12px "'+f.name+'"'))continue;
 const ff=new FontFace(f.name,'url('+f.data+')');await ff.load();document.fonts.add(ff);}catch(e){}}}
const fontList=()=>['default','Arial','SimSun','SimHei','KaiTi','Microsoft JhengHei'].concat(Object.keys(DB.fonts).map(k=>DB.fonts[k].name));
const fontLabel=f=>f==='default'?'Arial + 宋体 (默认)':f;
const fontCSS=f=>(!f||f==='default')?FONT_STACK:'"'+f+'",'+FONT_STACK;
const ID_TYPES=['居民身份证','护照','港澳通行证','台胞证','军官证'];
function parseID(type,no){no=String(no||'').trim().toUpperCase();
 if(type==='居民身份证'){if(!/^\d{17}[\dX]$/.test(no))return{ok:false,msg:'身份证号须为18位'};
 const b=no.slice(6,14),y=+b.slice(0,4),m=+b.slice(4,6),d=+b.slice(6,8);
 if(m<1||m>12||d<1||d>31)return{ok:false,msg:'出生日期无效'};
 const now=new Date();let age=now.getFullYear()-y;if(now.getMonth()+1<m||(now.getMonth()+1===m&&now.getDate()<d))age--;
 return{ok:true,age:age,nation:'中国',kind:age<14?'孩':(age<24?'学':'成'),sex:(+no[16]%2)?'男':'女'};}
 if(!no||no.length<5)return{ok:false,msg:'证件号过短'};
 return{ok:true,age:null,nation:type==='护照'?'':'中国',kind:'成',sex:''};}
const ticketData=(w,t)=>({station:stName(w),no:t.no,train:t.train+'次',from:t.from,to:t.to,date:t.date,dep:t.dep,cls:t.cls,price:money(t.price),kind:t.kind||'全',reason:t.reason||''});
function barSVG(s,wmm,hmm){const w=wmm*MM;let x=0,rects='',v=hash(s);
 while(x<w-1){const bw=1+(v%3);v=(v*1103515245+12345)>>>0;if(v%2)rects+='<rect x="'+(x/MM)+'mm" y="0" width="'+(bw/MM)+'mm" height="'+hmm+'mm" fill="#000"/>';x+=bw+1;}
 return '<svg width="'+wmm+'mm" height="'+hmm+'mm" xmlns="http://www.w3.org/2000/svg">'+rects+'</svg>';}
function ticketNode(w,t,editableTicket){const d=DB.design,n=document.createElement('div');n.className='ticket';n.style.width=d.w+'mm';n.style.height=d.h+'mm';
 const data=ticketData(w,t);
 (d.els||[]).forEach(e=>{const el=document.createElement('div');el.className='tel'+(editableTicket?' ed':'');el.dataset.id=e.id;
  el.style.left=e.x+'mm';el.style.top=e.y+'mm';el.style.width=e.w+'mm';el.style.fontSize=e.size+'mm';
  el.style.fontWeight=e.bold?'700':'400';el.style.fontStyle=e.ital?'italic':'normal';el.style.color=e.color;el.style.textAlign=e.align||'left';el.style.fontFamily=fontCSS(e.font);
  if(e.type==='bar'){el.innerHTML=barSVG(String(data[e.bind]||'0'),e.w,e.size);el.style.height=e.size+'mm';}
  else el.textContent=e.type==='text'?e.text:String(data[e.bind]==null?'':data[e.bind]);
  n.appendChild(el);});
 return n;}
function localPrint(w,tickets){const pa=$('printArea');if(!pa)return;pa.innerHTML='';tickets.forEach(t=>pa.appendChild(ticketNode(w,t,false)));
 beep('print');setTimeout(()=>window.print(),60);}
const KB_TEXT=new Set(['text','password','number','search','tel','email','url','date','datetime-local','month','week','time','']);
let kbComposing=false;
function kbEditable(el){if(!el||el===document.body||el===document.documentElement)return false;
 if(el.isContentEditable)return true;const tag=el.tagName;
 if(tag==='TEXTAREA')return !el.readOnly&&!el.disabled;
 if(tag==='SELECT')return !el.disabled;
 if(tag==='INPUT'){const t=(el.getAttribute('type')||'text').toLowerCase();return KB_TEXT.has(t)&&!el.readOnly&&!el.disabled;}
 return false;}
function isTyping(e){const el=(e&&e.target&&e.target.tagName)?e.target:document.activeElement;
 return kbComposing||!!(e&&e.isComposing)||kbEditable(el);}
const KB_PASS=new Set(['Escape','Enter','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End','PageUp','PageDown','Backspace','Delete','Shift','Control','Alt','Meta','CapsLock']);
document.addEventListener('compositionstart',()=>{kbComposing=true;kbPaint();},true);
document.addEventListener('compositionend',()=>{kbComposing=false;kbPaint();},true);
document.addEventListener('keydown',e=>{
 if(e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key==='4')return;
 if(/^F[1-5]$/.test(e.key))e.preventDefault();
 if(e.ctrlKey||e.metaKey||e.altKey){e.stopPropagation();return;}
 if(!isTyping(e))return;
 if(KB_PASS.has(e.key)||/^F\d{1,2}$/.test(e.key))return;
 e.stopPropagation();
},true);
function kbPaint(){const c=$('kbState');if(!c)return;
 const busy=isTyping({target:document.activeElement});
 c.textContent=busy?'輸入中 · 快捷鍵暫停':'快捷鍵 就緒';
 c.classList.toggle('busy',busy);}
function kbInit(){const bar=document.querySelector('.menubar');if(!bar||$('kbState'))return;
 const chip=document.createElement('span');chip.id='kbState';chip.className='kbchip';
 bar.insertBefore(chip,$('clock')||null);
 document.addEventListener('focusin',kbPaint);
 document.addEventListener('focusout',()=>setTimeout(kbPaint,0));
 document.addEventListener('keyup',kbPaint);
 document.addEventListener('mouseup',()=>setTimeout(kbPaint,0));
 kbPaint();}
function seedData(){const T=(code,type,from,to,dep,arr,base,cls,stops,delay)=>{const seats={};cls.forEach(c=>seats[c]={price:r5(base*MULT[c]),left:hash(code+c)%180});
  return{code:code,type:type,from:from,to:to,dep:dep,arr:arr,delay:delay||0,seats:seats,stops:stops};};
 return{
  settings:{systemName:'售票系统模拟',fault:.12,respMin:150,respMax:250,presale:10,warnMin:30,announce:'交班前请完成结账，否则下一班无法开班。'},
  stations:{s1:{id:'s1',name:'西安',code:'XAY',pinyin:'XA',bureau:'西局',office:'3947301',on:true},
   s2:{id:'s2',name:'北京西',code:'BXP',pinyin:'BJX',bureau:'京局',office:'1000101',on:true},
   s3:{id:'s3',name:'南京',code:'NJH',pinyin:'NJ',bureau:'上局',office:'3054101',on:true}},
  windows:{'s1-001':{id:'s1-001',no:'001',stationId:'s1',prefix:'A',cur:21906,rollStart:21906,shift:'白班',dayEnd:'16:00',nightEnd:'00:00',seat:'硬座',on:true,hb:0},
   's1-006':{id:'s1-006',no:'006',stationId:'s1',prefix:'A',cur:13823,rollStart:13808,shift:'白班',dayEnd:'16:00',nightEnd:'00:00',seat:'硬卧',on:true,hb:0},
   's2-002':{id:'s2-002',no:'002',stationId:'s2',prefix:'B',cur:30112,rollStart:30112,shift:'白班',dayEnd:'16:00',nightEnd:'00:00',seat:'硬座',on:true,hb:0}},
  trains:{
   K1032:T('K1032','K','西安','贵阳','18:42','次日17:07',152.5,['硬座','软座','硬卧','软卧','无座'],[{no:1,st:'西安',arr:'--',dep:'18:42',km:0},{no:2,st:'安康',arr:'21:30',dep:'21:38',km:259},{no:3,st:'重庆北',arr:'05:12',dep:'05:30',km:790},{no:4,st:'贵阳',arr:'17:07',dep:'--',km:1290}]),
   K378:T('K378','K','西安','南京','20:36','次日07:21',279.5,['硬座','硬卧','软卧','无座'],[{no:1,st:'西安',arr:'--',dep:'20:36',km:0},{no:2,st:'洛阳',arr:'01:20',dep:'01:28',km:387},{no:3,st:'南京',arr:'07:21',dep:'--',km:1050}],10),
   '2672':T('2672','P','西安','大同','22:53','次日09:16',2,['硬座','无座'],[{no:1,st:'西安',arr:'--',dep:'22:53',km:0},{no:2,st:'大同',arr:'09:16',dep:'--',km:780}]),
   G90:T('G90','G','西安北','北京西','18:19','22:26',515.5,['二等座','一等座','商务'],[{no:1,st:'西安北',arr:'--',dep:'18:19',km:0},{no:2,st:'北京西',arr:'22:26',dep:'--',km:1216}]),
   K84:T('K84','K','西安','洛阳','10:05','15:02',54.5,['硬座','软座','硬卧','无座'],[{no:1,st:'西安',arr:'--',dep:'10:05',km:0},{no:2,st:'洛阳',arr:'15:02',dep:'--',km:387}]),
   '8355':T('8355','P','西安','三原','12:13','12:47',8.5,['硬座','无座'],[{no:1,st:'西安',arr:'--',dep:'12:13',km:0},{no:2,st:'三原',arr:'12:47',dep:'--',km:48}]),
   D6115:T('D6115','D','犀浦','青城山','14:17','14:47',10,['二等座','一等座','无座'],[{no:1,st:'犀浦',arr:'--',dep:'14:17',km:0},{no:2,st:'青城山',arr:'14:47',dep:'--',km:60}]),
   T56:T('T56','T','西安','平遥','21:15','次日06:03',43.5,['硬座','软座','硬卧','软卧'],[{no:1,st:'西安',arr:'--',dep:'21:15',km:0},{no:2,st:'平遥',arr:'06:03',dep:'--',km:560}]),
   T7:T('T7','T','北京西','绵阳','16:49','次日12:20',206,['硬座','软座','硬卧','软卧'],[{no:1,st:'北京西',arr:'--',dep:'16:49',km:0},{no:2,st:'西安',arr:'03:12',dep:'03:24',km:1090},{no:3,st:'绵阳',arr:'12:20',dep:'--',km:1780}]),
   K316:T('K316','K','西安','成都','11:02','次日06:15',112,['硬座','硬卧','软卧','无座'],[{no:1,st:'西安',arr:'--',dep:'11:02',km:0},{no:2,st:'成都',arr:'06:15',dep:'--',km:1010}])},
  design:{w:80,h:55,els:[
   {id:'e1',type:'field',bind:'station',text:'',x:4,y:3,w:72,size:4.2,bold:true,ital:false,color:'#000000',align:'center',font:'default'},
   {id:'e2',type:'field',bind:'no',text:'',x:44,y:9,w:32,size:4.6,bold:true,ital:false,color:'#cc0000',align:'right',font:'default'},
   {id:'e3',type:'field',bind:'train',text:'',x:4,y:9,w:26,size:6,bold:true,ital:false,color:'#000000',align:'left',font:'default'},
   {id:'e4',type:'field',bind:'from',text:'',x:4,y:17,w:20,size:5,bold:true,ital:false,color:'#000000',align:'left',font:'default'},
   {id:'e5',type:'text',bind:'',text:'→',x:26,y:17,w:6,size:5,bold:true,ital:false,color:'#000000',align:'center',font:'default'},
   {id:'e6',type:'field',bind:'to',text:'',x:34,y:17,w:20,size:5,bold:true,ital:false,color:'#000000',align:'left',font:'default'},
   {id:'e7',type:'field',bind:'date',text:'',x:4,y:25,w:24,size:3.6,bold:false,ital:false,color:'#000000',align:'left',font:'default'},
   {id:'e8',type:'field',bind:'dep',text:'',x:30,y:25,w:16,size:3.6,bold:false,ital:false,color:'#000000',align:'left',font:'default'},
   {id:'e9',type:'field',bind:'cls',text:'',x:48,y:25,w:14,size:3.6,bold:false,ital:false,color:'#000000',align:'left',font:'default'},
   {id:'e10',type:'field',bind:'price',text:'',x:62,y:25,w:14,size:4.2,bold:true,ital:false,color:'#0000cc',align:'right',font:'default'},
   {id:'e11',type:'field',bind:'kind',text:'',x:4,y:31,w:12,size:3.4,bold:true,ital:false,color:'#000000',align:'left',font:'default'},
   {id:'e12',type:'field',bind:'reason',text:'',x:18,y:31,w:30,size:3.2,bold:false,ital:false,color:'#c400c4',align:'left',font:'default'},
   {id:'e13',type:'text',bind:'',text:'限乘当日当次车 · 窗口售票',x:4,y:37,w:50,size:3,bold:false,ital:false,color:'#000000',align:'left',font:'default'},
   {id:'e14',type:'bar',bind:'no',text:'',x:56,y:36,w:20,size:8,bold:false,ital:false,color:'#000000',align:'left',font:'default'}]}};
}
