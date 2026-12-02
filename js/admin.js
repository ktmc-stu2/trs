/* 管理台 v7 · 车站抽屉接入全国车站表 · 车次票价新增「交路导入」（emu-log 本地服务 / 粘贴 JSON） */
AU.require('admin',(err,st)=>{if(err){location.href='index.html#'+err;return;}boot(st);});
function boot(ST0){
$('abName').textContent=ST0.profile.name+'（'+ST0.uidNo+'）';
$('abOut').onclick=()=>AU.signOut().then(()=>location.href='index.html');
const SEL=new Set();
let logs=[],dwCtx=null,mbMode='ok',cur='ov';
R('audit').limitToLast(300).on('value',s=>{logs=[];s.forEach(c=>logs.push(Object.assign({id:c.key},c.val())));logs.reverse();if(cur==='log')paintLog();});
window.onMirror=()=>{repaint();paintDevNow();};
startMirror('admin',null,ST0.user.uid,()=>{repaint();});
function msg(icon,text,mode,cb){mode=mode||'ok';$('mbIcon').textContent=icon==='?'?'?':'ⓘ';$('mbText').textContent=text;mbMode=mode;
 const bb=$('mbBtns');bb.innerHTML='';const mk=(l,fn)=>{const b=document.createElement('button');b.textContent=l;b.onclick=()=>{$('msgbox').hidden=true;fn&&fn();};bb.appendChild(b);};
 if(mode==='ok')mk('确定',cb);else{mk('是[Y]',cb);mk('否[N]',null);}beep(icon==='?'?'key':'ok');$('msgbox').hidden=false;}
$('mbX').onclick=()=>$('msgbox').hidden=true;
const sName=id=>{const s=station(id);return s?s.name:'—';};
const wLabel=id=>{const w=win(id);return w?sName(w.stationId)+' '+w.no:'—';};
function repaint(){const f={ov:paintOv,stn:paintStn,win:paintWin,usr:paintUsr,trn:paintTrn,log:paintLog,set:paintSet}[cur];if(f)f();}
function section(s){cur=s;document.querySelectorAll('.rail button').forEach(b=>b.classList.toggle('on',b.dataset.s===s));
 ['ov','stn','win','usr','trn','design','log','set'].forEach(x=>$('s-'+x).hidden=x!==s);
 repaint();
 if(s==='design')ensureFonts().then(()=>{dzFonts();dzRender();});}
document.querySelectorAll('.rail button').forEach(b=>b.onclick=()=>{section(b.dataset.s);beep('key');});
function paintOv(){const today=ymd(new Date());let iss=0,amt=0,vd=0;
 for(const wid in DB.issued)issuedOf(wid).forEach(t=>{if(ymd(new Date(t.ts||0))===today){iss++;amt+=t.price;}});
 for(const wid in DB.voids)vd+=voidsOf(wid).length;
 $('ovK').innerHTML='<div class="k ac"><div class="n">'+Object.keys(DB.stations).length+'</div><div class="l">车站</div></div><div class="k ac"><div class="n">'+Object.keys(DB.windows).length+'</div><div class="l">窗口</div></div>'
 +'<div class="k"><div class="n">'+Object.keys(DB.clerks).length+'</div><div class="l">用户</div></div><div class="k"><div class="n">'+iss+'</div><div class="l">今日已制</div></div>'
 +'<div class="k"><div class="n">'+money(amt)+'</div><div class="l">今日票款</div></div><div class="k rd"><div class="n">'+vd+'</div><div class="l">废票累计</div></div>';
 const b=$('ovW');b.innerHTML='';arrOf(DB.windows).forEach(w=>{const on=w.on&&Date.now()-(w.hb||0)<15000;
  const u=arrOf(DB.clerks).find(c=>c.winId===w.id);
  b.insertAdjacentHTML('beforeend','<tr><td>'+esc(sName(w.stationId))+'</td><td>'+w.no+'</td><td>'+esc(u?u.name:'—')+'</td><td>'+w.shift+'</td><td class="rn">'+tno(w.prefix,w.cur)+'</td><td class="num">'+issuedOf(w.id).length+'</td><td>'+voidsOf(w.id).length+'</td><td><span class="pill '+(w.on?'on':'off')+'">'+(w.on?(on?'在线':'启用'):'停用')+'</span></td></tr>');});
 const s=$('ovS');s.innerHTML='';
 arrOf(DB.windows).flatMap(w=>setsOf(w.id).map(x=>Object.assign({w:wLabel(w.id)},x))).slice(0,20)
  .forEach(x=>s.insertAdjacentHTML('beforeend','<tr><td>'+esc(x.w)+'</td><td>'+x.date+'</td><td class="rn">'+x.start+'</td><td class="rn">'+x.end+'</td><td class="num">'+money(x.cash)+'</td><td class="num">'+money(x.non)+'</td><td class="num">'+money(x.total)+'</td><td>'+esc(x.clerk)+'</td></tr>'));}
const srt=(a,k,d)=>a.slice().sort((x,y)=>{const p=x[k],q=y[k];return(typeof p==='number'?p-q:String(p).localeCompare(String(q),'zh'))*d;});
const SORT={stn:{k:'name',d:1},win:{k:'no',d:1},usr:{k:'uidNo',d:1},trn:{k:'code',d:1}};
function bindSort(sc,paint){document.querySelectorAll('#s-'+sc+' th[data-k]').forEach(th=>th.onclick=()=>{const k=th.dataset.k,s=SORT[sc];s.d=s.k===k?-s.d:1;s.k=k;paint();beep('key');});}
function paintStn(){const q=($('stnQ').value||'').toLowerCase();let l=arrOf(DB.stations).filter(s=>!q||(s.name+s.code+s.pinyin+s.office).toLowerCase().includes(q));l=srt(l,SORT.stn.k,SORT.stn.d);
 const b=$('stnB');b.innerHTML='';l.forEach(s=>{const tr=document.createElement('tr');if(!s.on)tr.className='off';
  tr.innerHTML='<td>'+esc(s.name)+'</td><td>'+esc(s.code)+'</td><td>'+esc(s.pinyin)+'</td><td>'+esc(s.office)+'</td><td>'+arrOf(DB.windows).filter(w=>w.stationId===s.id).length+'</td><td><span class="pill '+(s.on?'on':'off')+'">'+(s.on?'启用':'停用')+'</span></td><td></td>';
  const td=tr.lastChild,e=document.createElement('button');e.textContent='编辑';e.onclick=()=>openDrawer('stn',s);
  const t=document.createElement('button');t.textContent=s.on?'停用':'启用';t.onclick=()=>setNode('stations/'+s.id+'/on',!s.on).then(()=>toast('车站 '+s.name+' 状态已更新'));
  const d=document.createElement('button');d.className='dgr';d.textContent='删除';d.onclick=()=>{if(arrOf(DB.windows).some(w=>w.stationId===s.id)){beep('err');msg('i','请先删除该车站下的窗口。');return;}
   msg('?','删除车站 '+s.name+'?','yn',()=>removeNode('stations/'+s.id).then(()=>toast('已删除车站 '+s.name)));};
  td.append(e,t,d);b.appendChild(tr);});}
$('stnQ').oninput=paintStn;$('stnAdd').onclick=()=>openDrawer('stn',null);bindSort('stn',paintStn);
function paintWin(){const q=($('winQ').value||'').toLowerCase();let l=arrOf(DB.windows).filter(w=>!q||(w.no+sName(w.stationId)).toLowerCase().includes(q));l=srt(l,SORT.win.k,SORT.win.d);
 const b=$('winB');b.innerHTML='';l.forEach(w=>{const tr=document.createElement('tr');if(!w.on)tr.className='off';
  tr.innerHTML='<td>'+w.no+'</td><td>'+esc(sName(w.stationId))+'</td><td class="rn">'+tno(w.prefix,w.cur)+'</td><td>'+w.dayEnd+'</td><td>'+w.nightEnd+'</td><td><span class="pill '+(w.on?'on':'off')+'">'+(w.on?'启用':'停用')+'</span></td><td></td>';
  const td=tr.lastChild,e=document.createElement('button');e.textContent='编辑';e.onclick=()=>openDrawer('win',w);
  const t=document.createElement('button');t.textContent=w.on?'停用':'启用';t.onclick=()=>setNode('windows/'+w.id+'/on',!w.on);
  const d=document.createElement('button');d.className='dgr';d.textContent='删除';d.onclick=()=>msg('?','删除窗口 '+w.no+' 及其票据记录?','yn',()=>{
   Promise.all([removeNode('windows/'+w.id),removeNode('issued/'+w.id),removeNode('voids/'+w.id),removeNode('sets/'+w.id)]).then(()=>toast('已删除窗口 '+w.no));});
  td.append(e,t,d);b.appendChild(tr);});}
$('winQ').oninput=paintWin;$('winAdd').onclick=()=>openDrawer('win',null);bindSort('win',paintWin);
(function rebuildUsrHead(){const th=document.querySelector('#s-usr thead tr');if(!th)return;
 th.innerHTML='<th><input type="checkbox" id="usrAll"></th><th data-k="uidNo">工号</th><th data-k="name">姓名</th><th data-k="role">角色</th><th data-k="status">状态</th><th>操作</th>';})();
function paintUsr(){const q=($('usrQ').value||'').toLowerCase(),role=$('usrRole').value;
 let l=arrOf(DB.clerks).filter(u=>(!q||(u.uidNo+u.name).toLowerCase().includes(q))&&(!role||u.role===role));l=srt(l,SORT.usr.k,SORT.usr.d);
 const b=$('usrB');b.innerHTML='';l.forEach(u=>{const tr=document.createElement('tr');if(u.status!=='approved')tr.className='off';
  tr.innerHTML='<td><input type="checkbox" data-u="'+u.id+'" '+(SEL.has(u.id)?'checked':'')+'></td><td>'+esc(u.uidNo)+'</td><td>'+esc(u.name)+'</td><td><span class="pill '+(u.role==='admin'?'adm':'')+'">'+(u.role==='admin'?'管理员':'售票员')+'</span></td><td><span class="pill '+(u.status==='approved'?'on':'off')+'">'+esc(u.status||'pending')+'</span></td><td></td>';
  tr.querySelector('input').onchange=e=>{e.target.checked?SEL.add(u.id):SEL.delete(u.id);};
  const td=tr.lastChild,e=document.createElement('button');e.textContent='编辑';e.onclick=()=>openDrawer('usr',u);
  const t=document.createElement('button');t.textContent=u.status==='approved'?'停用':'批准';
  t.onclick=()=>setNode('clerks/'+u.id+'/status',u.status==='approved'?'revoked':'approved').then(()=>toast('用户 '+u.uidNo+' 状态已更新'));
  const d=document.createElement('button');d.className='dgr';d.textContent='删除';d.onclick=()=>msg('?','删除用户 '+u.uidNo+'（含 Auth 帐户）?','yn',()=>delClerk(u));
  td.append(e,t,d);b.appendChild(tr);});}
function callFn(name,payload){return new Promise((res,rej)=>{
 try{const c=firebase.functions().httpsCallable(name);c(payload).then(r=>res(r.data)).catch(rej);}catch(e){rej(e);}});}
function createClerk(rec){
 return callFn('createClerk',{uidNo:rec.uidNo,name:rec.name,pw:rec.pw||'123456',role:rec.role,status:rec.status})
 .catch(()=>{const sec=secApp('ops');
  return sec.auth().createUserWithEmailAndPassword(rec.uidNo+'@trs.sim',rec.pw||'123456')
   .then(cred=>setNode('clerks/'+cred.user.uid,{uidNo:rec.uidNo,name:rec.name,role:rec.role,stationId:'',winId:'',status:rec.status||'approved',createdAt:Date.now()})
    .then(()=>sec.auth().signOut().catch(()=>{})));});}
function delClerk(u){callFn('deleteClerk',{uid:u.id}).then(()=>toast('已删除用户 '+u.uidNo))
 .catch(()=>removeNode('clerks/'+u.id).then(()=>toast('已删除档案（Auth 帐户需于 Console 删除或部署 Cloud Functions）')));}
$('usrQ').oninput=paintUsr;$('usrRole').onchange=paintUsr;$('usrAdd').onclick=()=>openDrawer('usr',null);
document.addEventListener('change',e=>{if(e.target&&e.target.id==='usrAll'){document.querySelectorAll('#usrB input[type=checkbox]').forEach(c=>{c.checked=e.target.checked;e.target.checked?SEL.add(c.dataset.u):SEL.delete(c.dataset.u);});}});
$('usrBulkOff').onclick=()=>{if(!SEL.size){toast('请先勾选用户');return;}
 Promise.all(arrOf(DB.clerks).filter(u=>SEL.has(u.id)).map(u=>setNode('clerks/'+u.id+'/status','revoked'))).then(()=>{toast('已批量停用 '+SEL.size+' 个用户');SEL.clear();paintUsr();});};
bindSort('usr',paintUsr);
function paintTrn(){const q=($('trnQ').value||'').toLowerCase();let l=arrOf(DB.trains).filter(t=>!q||(t.code+t.from+t.to).toLowerCase().includes(q));l=srt(l,SORT.trn.k,SORT.trn.d);
 const b=$('trnB');b.innerHTML='';l.forEach(t=>{const tr=document.createElement('tr');
  tr.innerHTML='<td>'+esc(t.code)+'</td><td>'+esc(t.from)+'</td><td>'+esc(t.to)+'</td><td>'+t.dep+'</td><td>'+t.arr+'</td><td>'+Object.keys(t.seats||{}).length+'</td><td>'+(t.delay||0)+'分</td><td></td>';
  const td=tr.lastChild,e=document.createElement('button');e.textContent='编辑';e.onclick=()=>openDrawer('trn',t);
  const d=document.createElement('button');d.className='dgr';d.textContent='删除';d.onclick=()=>msg('?','删除车次 '+t.code+'?','yn',()=>removeNode('trains/'+t.code).then(()=>toast('已删除车次 '+t.code)));
  td.append(e,d);b.appendChild(tr);});}
$('trnQ').oninput=paintTrn;$('trnAdd').onclick=()=>openDrawer('trn',null);bindSort('trn',paintTrn);
/* ===== 交路导入（emu-log 本地服务 / 粘贴 JSON） ===== */
(function injectRouteImport(){const sec=document.querySelector('#s-trn');if(!sec||$('rtCard'))return;
 const card=document.createElement('div');card.className='card';card.id='rtCard';
 card.innerHTML='<h3>交路导入（emu-log / JSON）</h3>'
  +'<div class="frm" style="max-width:760px">'
  +'<label>来源</label><select id="rtMode"><option value="paste">粘贴 JSON</option><option value="fetch">emu-log 本地服务</option></select>'
  +'<label>服务 URL</label><input id="rtUrl" value="http://127.0.0.1:8080/train/{code}" placeholder="http://127.0.0.1:8080/train/{code}">'
  +'<label>车次列表</label><input id="rtCodes" placeholder="K1032,K378,G90（fetch 模式必填）">'
  +'<label>JSON</label><textarea id="rtJson" rows="6" placeholder=\'[{"code":"K1032","stops":[{"st":"西安","dep":"18:42","km":0},{"st":"贵阳","arr":"17:07","km":1290}]}]\'></textarea>'
  +'<div class="note">emu-log（Arnie97/emu-log）为在线 Go 服务、repo 无静态资料：本机 <code>go run .</code> 起服务后填 URL；或直接粘贴其响应/自建 JSON。映射器接受 stops/route/stations 阵列，栏位名 st/station/name、arr/arrive、dep/depart、km/distance 皆可。</div></div>'
  +'<div class="btns" style="margin-top:10px;justify-content:flex-start"><button class="pri" id="rtGo">导入交路</button></div>';
 sec.insertBefore(card,sec.querySelector('.card').nextSibling);
 $('rtGo').onclick=runRouteImport;}());
function mapRoute(j){
 if(!j)return null;
 let arr=null,code=null;
 if(Array.isArray(j))arr=j;
 else if(typeof j==='object'){
  code=j.code||j.train||j.train_no||j.trainNo||j.no||null;
  arr=j.stops||j.route||j.stations||j.timeline||(Array.isArray(j.data)?j.data:(j.data&&(j.data.stops||j.data.route)))||null;}
 if(!arr||!arr.length)return null;
 const stops=arr.map((s,i)=>{const o=(typeof s==='string')?{st:s}:s;
  return{no:i+1,st:String(o.st||o.station||o.name||'').trim(),arr:String(o.arr||o.arrive||o.arrival||'--'),dep:String(o.dep||o.depart||o.departure||'--'),km:Number(o.km||o.distance||o.mile||i*150)};}).filter(s=>s.st);
 if(stops.length<2)return null;
 return{code:code,stops:stops};}
function trainFromRoute(rt,existing){
 const code=String(rt.code||'').trim().toUpperCase();if(!code)return null;
 const type=(code.match(/^[A-Z]/)||['P'])[0];
 const km=rt.stops[rt.stops.length-1].km||rt.stops.length*150;
 const base=existing&&existing.seats&&existing.seats['硬座']?existing.seats['硬座'].price:r5(Math.max(2,km*0.06));
 const cls=(type==='G'||type==='D'||type==='C')?['二等座','一等座','商务']:['硬座','软座','硬卧','软卧','无座'];
 const seats={};cls.forEach(c=>seats[c]={price:r5(base*MULT[c]),left:hash(code+c)%180});
 return{code:code,type:type,from:rt.stops[0].st,to:rt.stops[rt.stops.length-1].st,
  dep:rt.stops[0].dep||'--',arr:rt.stops[rt.stops.length-1].arr||'--',delay:(existing&&existing.delay)||0,seats:seats,stops:rt.stops};}
async function runRouteImport(){
 const mode=$('rtMode').value;let items=[];
 if(mode==='paste'){let j;try{j=JSON.parse($('rtJson').value||'null');}catch(e){beep('err');toast('JSON 解析失败：'+e.message);return;}
  if(!j){beep('err');toast('请粘贴 JSON。');return;}
  const list=Array.isArray(j)?j:[j];
  list.forEach(x=>{const rt=mapRoute(x);if(rt)items.push(rt);});
 }else{
  const codes=($('rtCodes').value||'').split(/[,，\s]+/).map(x=>x.trim()).filter(Boolean);
  if(!codes.length){beep('err');toast('fetch 模式请填写车次列表。');return;}
  const tpl=$('rtUrl').value||'http://127.0.0.1:8080/train/{code}';
  for(const c of codes){
   try{const r=await fetch(tpl.replace('{code}',encodeURIComponent(c)),{cache:'no-store'});
    if(!r.ok)throw new Error('HTTP '+r.status);
    const j=await r.json();const rt=mapRoute(j);if(rt){rt.code=rt.code||c;items.push(rt);}else toast(c+'：响应无法映射，跳过');}
   catch(e){toast(c+'：抓取失败 '+(e.message||e)+'（确认 emu-log 已本机启动且允许 CORS）');}}
 }
 if(!items.length){beep('err');toast('无有效交路数据。');return;}
 let n=0;
 for(const rt of items){const tr=trainFromRoute(rt,DB.trains[rt.code]);if(!tr)continue;
  await R('trains/'+tr.code).transaction(c=>c||tr);n++;}
 beep('ok');audit('导入交路',n+' 条');toast('已导入 '+n+' 条交路/车次（已存在者保留原资料）。');paintTrn();}
function paintLog(){const q=($('logQ').value||'').toLowerCase();const b=$('logB');b.innerHTML='';
 logs.filter(a=>!q||(a.uidNo+a.act+a.detail+a.name).toLowerCase().includes(q)).slice(0,300).forEach(a=>{const d=new Date(a.ts||0);
  b.insertAdjacentHTML('beforeend','<tr><td>'+ymd(d)+' '+hm(d)+':'+pad(d.getSeconds(),2)+'</td><td>'+esc(a.uidNo)+'</td><td>'+esc(a.name)+'</td><td>'+esc(a.act)+'</td><td>'+esc(a.detail)+'</td></tr>');});}
$('logQ').oninput=paintLog;
function paintSet(){const s=DB.settings||{};$('stName').value=s.systemName||'';$('stFault').value=s.fault||0;$('stFaultV').textContent=Math.round((s.fault||0)*100)+'%';
 $('stPresale').value=s.presale||10;$('stWarn').value=s.warnMin||30;$('stRmin').value=s.respMin||150;$('stRmax').value=s.respMax||250;$('stAnn').value=s.announce||'';}
$('stFault').oninput=e=>$('stFaultV').textContent=Math.round(e.target.value*100)+'%';
$('stSave').onclick=()=>setNode('settings',{systemName:$('stName').value.trim()||'售票系统模拟',fault:parseFloat($('stFault').value)||0,
 presale:Math.max(1,+$('stPresale').value||10),warnMin:Math.max(5,+$('stWarn').value||30),
 respMin:Math.min(+$('stRmin').value||150,+$('stRmax').value||250),respMax:Math.max(+$('stRmin').value||150,+$('stRmax').value||250),
 announce:$('stAnn').value}).then(()=>{beep('ok');toast('设置已保存');audit('保存设置','');});
$('stSeed').onclick=()=>msg('?','写入种子资料（车站/窗口/车次/票面/设置；不覆盖已有节点）?','yn',()=>{
 const sd=seedData();const ps=[];
 ps.push(R('settings').transaction(c=>c||sd.settings));
 for(const k in sd.stations)ps.push(R('stations/'+k).transaction(c=>c||sd.stations[k]));
 for(const k in sd.windows)ps.push(R('windows/'+k).transaction(c=>c||sd.windows[k]));
 for(const k in sd.trains)ps.push(R('trains/'+k).transaction(c=>c||sd.trains[k]));
 ps.push(R('design').transaction(c=>(c&&c.els&&c.els.length)?c:sd.design));
 Promise.all(ps).then(()=>{audit('初始化种子','');toast('种子资料已写入');});});
/* 本机站点绑定 */
(function injectDeviceCard(){const wrap=document.querySelector('#s-set .setwrap');if(!wrap||$('dvCard'))return;
 const fs=document.createElement('fieldset');fs.id='dvCard';
 fs.innerHTML='<legend>本机站点绑定</legend><div class="frm">'
  +'<label>当前绑定</label><b class="blue" id="dvNow">—</b>'
  +'<label>车站</label><select id="dvStation"></select>'
  +'<label>窗口</label><select id="dvWin"></select>'
  +'<div class="note">售票终端以此电脑的绑定决定车站与窗口（不随工号分配）。保存后同步当前帐户的窗口写入权限；终端下次开启即采用。</div></div>'
  +'<div class="btns" style="margin-top:10px;justify-content:flex-start"><button class="pri" id="dvSave">保存绑定</button><button id="dvClear">清除绑定</button></div>';
 wrap.appendChild(fs);
 $('dvStation').onchange=()=>fillDevWin();
 $('dvSave').onclick=()=>{const wid=$('dvWin').value,sid=$('dvStation').value;
  if(!wid){beep('err');toast('该车站暂无窗口，请先到窗口管理新增。');return;}
  setDevice({stationId:sid,winId:wid,at:Date.now()});
  syncDeviceProfile().then(()=>{beep('ok');toast('本机绑定已保存：'+deviceLabel());paintDevNow();});};
 $('dvClear').onclick=()=>msg('?','清除此电脑的站点绑定？终端下次开启需重新选择。','yn',()=>{clearDevice();syncDeviceProfile();paintDevNow();toast('本机绑定已清除');});})();
function fillDevWin(){const sel=$('dvWin');if(!sel)return;const d=getDevice();sel.innerHTML='';
 arrOf(DB.windows).filter(w=>w.stationId===$('dvStation').value).forEach(w=>sel.insertAdjacentHTML('beforeend','<option value="'+w.id+'">'+w.no+'号</option>'));
 if(d&&d.winId&&sel.querySelector('option[value="'+d.winId+'"]'))sel.value=d.winId;}
function paintDevNow(){const now=$('dvNow');if(!now)return;now.textContent=deviceLabel();
 const st=$('dvStation');if(!st)return;const d=getDevice();
 st.innerHTML='';arrOf(DB.stations).forEach(s=>st.insertAdjacentHTML('beforeend','<option value="'+s.id+'">'+esc(s.name)+'站</option>'));
 if(d&&d.stationId)st.value=d.stationId;fillDevWin();}
/* 抽屉（车站含全国车站挑选器） */
const FORMS={
 stn:[['name','站名(不含站字)','text'],['code','电报码','text'],['pinyin','拼音码','text'],['office','售票处代码','text'],['on','启用','check']],
 win:[['stationId','车站','selectstn'],['no','窗口号','text'],['prefix','票卷前缀','text'],['cur','当前票号(数字)','number'],['rollStart','本班始票号(数字)','number'],['shift','班次','select:白班,夜班'],['dayEnd','白班结账时间','text'],['nightEnd','夜班结账时间','text'],['seat','默认席别','select:硬座,软座,硬卧,软卧,无座,二等座,一等座,商务'],['on','启用','check']],
 usr:[['uidNo','工号','text'],['name','姓名','text'],['pw','初始密码','text'],['role','角色','select:clerk,admin'],['status','状态','select:approved,pending,revoked']],
 trn:[['code','车次','text'],['type','类型','select:K,T,Z,G,D,C,P'],['from','发站','text'],['to','到站','text'],['dep','开点','text'],['arr','到点','text'],['base','硬座基价','number'],['delay','晚点(分)','number']]};
function openDrawer(kind,obj){dwCtx={kind:kind,obj:obj,isNew:!obj};$('dwTitle').textContent=(obj?'编辑':'新增')+' · '+{stn:'车站',win:'窗口',usr:'用户',trn:'车次'}[kind];
 const f=$('dwForm');f.innerHTML='';
 if(kind==='stn'){
  const l0=document.createElement('label');l0.textContent='全国车站';f.appendChild(l0);
  const box=document.createElement('div');box.className='cell';box.style.flexDirection='column';box.style.alignItems='stretch';box.style.gap='6px';
  box.innerHTML='<input type="search" id="dwPickQ" placeholder="站名 / 拼音 / 电报码"><div class="listbox" id="dwPickList" style="height:130px"></div>';
  f.appendChild(box);
  setTimeout(()=>{const q=$('dwPickQ'),lb=$('dwPickList');
   const paint=()=>{lb.innerHTML='';stationSearch(q.value,40).forEach(s=>{const d=document.createElement('div');
    d.innerHTML='<span>'+esc(s.name)+'</span><span class="c2">'+esc(s.code)+' '+esc(s.py)+'</span>';
    d.onclick=()=>{const set=(id,v)=>{const el=$(id);if(el)el.value=v;};
     set('dw-name',s.name);set('dw-code',s.code||'');set('dw-pinyin',s.py||'');beep('key');};
    lb.appendChild(d);});};
   q.addEventListener('input',paint);paint();},0);}
 FORMS[kind].forEach(([k,label,type])=>{const l=document.createElement('label');l.textContent=label;f.appendChild(l);let inp;
  if(type.indexOf('select:')===0){inp=document.createElement('select');type.slice(7).split(',').forEach(o=>inp.insertAdjacentHTML('beforeend','<option value="'+o+'">'+(o==='clerk'?'售票员':o==='admin'?'管理员':o)+'</option>'));}
  else if(type==='selectstn'){inp=document.createElement('select');arrOf(DB.stations).forEach(s=>inp.insertAdjacentHTML('beforeend','<option value="'+s.id+'">'+esc(s.name)+'</option>'));}
  else if(type==='check'){inp=document.createElement('input');inp.type='checkbox';}
  else{inp=document.createElement('input');inp.type=type==='number'?'number':'text';}
  inp.id='dw-'+k;
  let v=obj?obj[k]:(type==='check'?true:(k==='stationId'?(arrOf(DB.stations)[0]||{}).id:(k==='base'?50:(k==='delay'?0:(k==='status'?'pending':'')))));
  if(kind==='trn'&&k==='base'&&obj)v=obj.seats&&obj.seats['硬座']?obj.seats['硬座'].price:50;
  if(kind==='usr'&&k==='pw')v='';
  if(type==='check')inp.checked=!!v;else inp.value=v==null?'':v;
  f.appendChild(inp);});
 $('drawer').classList.add('on');}
function closeDrawer(){$('drawer').classList.remove('on');dwCtx=null;}
$('dwX').onclick=closeDrawer;$('dwCancel').onclick=closeDrawer;
$('dwSave').onclick=()=>{if(!dwCtx)return;const kind=dwCtx.kind,obj=dwCtx.obj,isNew=dwCtx.isNew,rec=obj?Object.assign({},obj):{};
 for(const [k,label,type] of FORMS[kind]){const el=$('dw-'+k);
  let v=type==='check'?el.checked:(type==='number'?parseFloat(el.value)||0:el.value.trim());
  if(type!=='check'&&type!=='number'&&!v&&k!=='pw'){beep('err');toast(label+' 不能为空');return;}
  rec[k]=v;}
 if(kind==='stn'){if(isNew)rec.id='s'+Date.now();setNode('stations/'+rec.id,rec).then(()=>{closeDrawer();toast('已保存车站');audit('车站',rec.name);}).catch(e=>writeFail('车站写入',e));return;}
 if(kind==='win'){rec.no=String(rec.no).padStart(3,'0');const nid=rec.stationId+'-'+rec.no;rec.id=nid;
  if(isNew)rec.hb=0;
  setNode('windows/'+nid,rec).then(()=>{closeDrawer();toast('已保存窗口');audit('窗口',nid);}).catch(e=>writeFail('窗口写入',e));return;}
 if(kind==='usr'){
  if(isNew){createClerk(rec).then(()=>{closeDrawer();toast('已创建用户 '+rec.uidNo);audit('新增用户',rec.uidNo);})
   .catch(e=>{beep('err');toast('创建失败：'+(e.message||e.code||'未知'));});return;}
  const patch={uidNo:rec.uidNo,name:rec.name,role:rec.role,status:rec.status};
  const p=[setNode('clerks/'+rec.id,patch)];
  if(rec.pw)p.push(callFn('resetClerkPw',{uid:rec.id,pw:rec.pw}).catch(()=>{toast('重设密码需部署 Cloud Functions');}));
  Promise.all(p).then(()=>{closeDrawer();toast('已保存用户');audit('编辑用户',rec.uidNo);});return;}
 if(kind==='trn'){const base=rec.base;delete rec.base;
  const cls=(rec.type==='G'||rec.type==='D')?['二等座','一等座','商务']:['硬座','软座','硬卧','软卧','无座'];
  const seats={};cls.forEach(c=>seats[c]={price:r5(base*MULT[c]),left:hash(rec.code+c)%180});rec.seats=seats;
  if(isNew&&!rec.stops)rec.stops=[{no:1,st:rec.from,arr:'--',dep:rec.dep,km:0},{no:2,st:rec.to,arr:rec.arr,dep:'--',km:600}];
  setNode('trains/'+rec.code,rec).then(()=>{closeDrawer();toast('已保存车次');audit('车次',rec.code);}).catch(e=>writeFail('车次写入',e));return;}};
/* 设计器 */
const DZ={sel:null,zoom:1.4,sample:0,drag:null,grid:true};
function dzSampleTicket(){const w=arrOf(DB.windows)[0]||{prefix:'A',cur:1,stationId:(arrOf(DB.stations)[0]||{}).id};
 const t=arrOf(DB.trains)[DZ.sample]||arrOf(DB.trains)[0]||{code:'?',from:'?',to:'?',dep:'00:00',seats:{}};
 const keys=Object.keys(t.seats||{});const d=ymd(new Date());
 return{no:tno(w.prefix,w.cur),train:t.code,from:t.from,to:t.to,date:d.slice(4,6)+'/'+d.slice(6,8),dep:t.dep,cls:keys[0]||'硬座',price:keys[0]?t.seats[keys[0]].price:0,kind:'全',reason:'签'};}
function dzRender(){const p=$('dzPaper');p.innerHTML='';p.style.transform='scale('+DZ.zoom+')';
 const w=arrOf(DB.windows)[0]||{prefix:'A',cur:1,stationId:(arrOf(DB.stations)[0]||{}).id};
 const node=ticketNode(w,dzSampleTicket(),true);if(DZ.grid)node.classList.add('grid');p.appendChild(node);
 p.style.width=DB.design.w+'mm';p.style.height=DB.design.h+'mm';$('dzStage').style.minHeight=Math.max(430,DB.design.h*MM*DZ.zoom+60)+'px';
 node.querySelectorAll('.tel').forEach(el=>{if(el.dataset.id===DZ.sel)el.classList.add('on');
  el.addEventListener('pointerdown',e=>{e.preventDefault();DZ.sel=el.dataset.id;const m=(DB.design.els||[]).find(x=>x.id===DZ.sel);if(!m)return;
   DZ.drag={id:DZ.sel,sx:e.clientX,sy:e.clientY,ox:m.x,oy:m.y};el.setPointerCapture(e.pointerId);dzSyncProps();dzList();
   node.querySelectorAll('.tel').forEach(x=>x.classList.toggle('on',x.dataset.id===DZ.sel));});
  el.addEventListener('pointermove',e=>{if(!DZ.drag||DZ.drag.id!==el.dataset.id)return;const m=(DB.design.els||[]).find(x=>x.id===DZ.drag.id);if(!m)return;
   m.x=Math.max(0,Math.round((DZ.drag.ox+(e.clientX-DZ.drag.sx)/(MM*DZ.zoom))*2)/2);m.y=Math.max(0,Math.round((DZ.drag.oy+(e.clientY-DZ.drag.sy)/(MM*DZ.zoom))*2)/2);
   el.style.left=m.x+'mm';el.style.top=m.y+'mm';dzSyncProps();});
  el.addEventListener('pointerup',()=>{DZ.drag=null;setNode('design',DB.design);});});
 dzList();}
function dzList(){const ul=$('dzList');ul.innerHTML='';(DB.design.els||[]).forEach((e,i)=>{const li=document.createElement('li');li.draggable=true;
 if(e.id===DZ.sel)li.className='on';li.innerHTML='<span>'+(e.type==='field'?'字段':e.type==='bar'?'条码':'文本')+'</span><span>'+esc(e.type==='text'?e.text:(e.bind||''))+'</span><span class="g">≡</span>';
 li.onclick=()=>{DZ.sel=e.id;dzSyncProps();dzRender();};
 li.addEventListener('dragstart',ev=>ev.dataTransfer.setData('text/plain',e.id));li.addEventListener('dragover',ev=>ev.preventDefault());
 li.addEventListener('drop',ev=>{ev.preventDefault();const id=ev.dataTransfer.getData('text/plain');const arr=DB.design.els;
  const from=arr.findIndex(x=>x.id===id);const m=arr.splice(from,1)[0];arr.splice(i,0,m);setNode('design',DB.design);dzRender();});
 ul.appendChild(li);});}
function dzSyncProps(){const e=(DB.design.els||[]).find(x=>x.id===DZ.sel),dis=!e;
 ['pType','pBind','pText','pFont','pSize','pColor','pAlign','pX','pY','pW'].forEach(id=>$(id).disabled=dis);
 $('pBold').disabled=dis;$('pItal').disabled=dis;$('dzDel').disabled=dis;if(!e)return;
 $('pType').value=e.type;$('pBind').value=e.bind||'station';$('pText').value=e.text||'';$('pFont').value=e.font||'default';
 $('pSize').value=e.size;$('pColor').value=e.color;$('pAlign').value=e.align||'left';$('pX').value=e.x;$('pY').value=e.y;$('pW').value=e.w;
 $('pBold').classList.toggle('on',!!e.bold);$('pItal').classList.toggle('on',!!e.ital);}
function dzFonts(){const s=$('pFont'),curv=s.value;s.innerHTML='';fontList().forEach(f=>s.insertAdjacentHTML('beforeend','<option value="'+esc(f)+'">'+esc(fontLabel(f))+'</option>'));if(curv)s.value=curv;}
function dzProp(fn){const e=(DB.design.els||[]).find(x=>x.id===DZ.sel);if(!e)return;fn(e);setNode('design',DB.design);dzRender();}
function initDesigner(){dzFonts();$('dzSample').innerHTML='';arrOf(DB.trains).forEach((t,i)=>$('dzSample').insertAdjacentHTML('beforeend','<option value="'+i+'">'+esc(t.code)+'</option>'));
 $('dzPaperSel').value=DB.design.w+'x'+DB.design.h;
 $('dzZoom').oninput=e=>{DZ.zoom=parseFloat(e.target.value);$('dzZoomV').textContent=DZ.zoom+'×';dzRender();};
 $('dzGrid').onclick=e=>{DZ.grid=!DZ.grid;e.target.classList.toggle('on',DZ.grid);e.target.textContent=DZ.grid?'显示':'隐藏';dzRender();};
 $('dzSample').onchange=e=>{DZ.sample=+e.target.value;dzRender();};
 $('dzPaperSel').onchange=e=>{const p=e.target.value.split('x');DB.design.w=+p[0];DB.design.h=+p[1];setNode('design',DB.design);dzRender();};
 $('dzAddText').onclick=()=>{const id='e'+Date.now();DB.design.els.push({id:id,type:'text',bind:'',text:'新文本',x:4,y:44,w:30,size:3.5,bold:false,ital:false,color:'#000000',align:'left',font:'default'});DZ.sel=id;setNode('design',DB.design);dzRender();dzSyncProps();};
 $('dzAddField').onclick=()=>{const id='e'+Date.now();DB.design.els.push({id:id,type:'field',bind:'reason',text:'',x:4,y:44,w:30,size:4,bold:true,ital:false,color:'#c400c4',align:'left',font:'default'});DZ.sel=id;setNode('design',DB.design);dzRender();dzSyncProps();};
 $('dzAddBar').onclick=()=>{const id='e'+Date.now();DB.design.els.push({id:id,type:'bar',bind:'no',text:'',x:4,y:47,w:24,size:6,bold:false,ital:false,color:'#000000',align:'left',font:'default'});DZ.sel=id;setNode('design',DB.design);dzRender();dzSyncProps();};
 $('dzDel').onclick=()=>{if(!DZ.sel)return;const arr=DB.design.els;const i=arr.findIndex(x=>x.id===DZ.sel);const rm=arr.splice(i,1)[0];DZ.sel=null;
  setNode('design',DB.design);dzRender();dzSyncProps();toast('已删除元素',()=>{arr.splice(i,0,rm);setNode('design',DB.design);dzRender();});};
 $('pType').onchange=e=>dzProp(x=>x.type=e.target.value);$('pBind').onchange=e=>dzProp(x=>x.bind=e.target.value);
 $('pText').oninput=e=>dzProp(x=>x.text=e.target.value);$('pFont').onchange=e=>dzProp(x=>x.font=e.target.value);
 $('pSize').oninput=e=>dzProp(x=>x.size=Math.max(1,parseFloat(e.target.value)||3));$('pColor').oninput=e=>dzProp(x=>x.color=e.target.value);
 $('pAlign').onchange=e=>dzProp(x=>x.align=e.target.value);$('pX').oninput=e=>dzProp(x=>x.x=parseFloat(e.target.value)||0);
 $('pY').oninput=e=>dzProp(x=>x.y=parseFloat(e.target.value)||0);$('pW').oninput=e=>dzProp(x=>x.w=Math.max(2,parseFloat(e.target.value)||10));
 $('pBold').onclick=()=>dzProp(x=>x.bold=!x.bold);$('pItal').onclick=()=>dzProp(x=>x.ital=!x.ital);
 $('pUpload').onchange=e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader();
  rd.onload=()=>{const name=f.name.replace(/\.[^.]+$/,'');
   const ff=new FontFace(name,'url('+rd.result+')');ff.load().then(()=>{document.fonts.add(ff);
    R('fonts').push({name:name,data:rd.result}).then(()=>{dzFonts();$('pFont').value=name;dzProp(x=>x.font=name);toast('字体已上传: '+name);beep('ok');});
   }).catch(()=>{beep('err');toast('字体加载失败');});};
  rd.readAsDataURL(f);e.target.value='';};
 $('dzReset').onclick=()=>msg('?','恢复默认票面布局?','yn',()=>{DB.design=seedData().design;setNode('design',DB.design);DZ.sel=null;
  $('dzPaperSel').value=DB.design.w+'x'+DB.design.h;dzRender();dzSyncProps();toast('已恢复默认布局');});
 $('dzExport').onclick=()=>{const blob=new Blob([JSON.stringify(DB.design,null,2)],{type:'application/json'});const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download='ticket-design.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast('已导出 ticket-design.json');};
 $('dzTest').onclick=()=>{const w=arrOf(DB.windows)[0];if(w)localPrint(w,[dzSampleTicket()]);};
 dzRender();dzSyncProps();}
$('adPortal').onclick=()=>location.href='index.html';$('adCounter').onclick=()=>location.href='counter.html';$('adExit').onclick=()=>AU.signOut().then(()=>location.href='index.html');
$('snd').onclick=()=>setMuted(!muted);setMuted(muted);
document.addEventListener('keydown',e=>{if(!$('msgbox').hidden){if(e.key==='Enter'||e.key.toLowerCase()==='y')$('mbBtns').firstChild.click();
 if(mbMode==='yn'&&e.key.toLowerCase()==='n')$('mbBtns').lastChild.click();if(mbMode==='ok'&&e.key==='Escape')$('mbX').click();}});
setInterval(()=>{const d=new Date();$('clock').textContent=ymd(d)+' '+hm(d)+':'+pad(d.getSeconds(),2);if(cur==='ov')paintOv();},5000);
$('adTitle').textContent=(DB.settings.systemName||'售票系统模拟')+' · 管理台';
kbInit();initDesigner();paintDevNow();ensureStationData();
section(location.hash==='#design'?'design':'ov');
}
