/* 管理台 · 车站/窗口/用户/车次/设置 · 抽屉编辑 · 搜索排序批量撤销 */
const SESS=sess();
if(!SESS||SESS.role!=='admin'){location.href='index.html';}
const SORT={stn:{k:'name',d:1},win:{k:'no',d:1},usr:{k:'uid',d:1},trn:{k:'code',d:1}};
const SEL=new Set();let dwCtx=null;
let mbMode='ok';
function msg(icon,text,mode='ok',cb=null){$('mbIcon').textContent=icon==='?'?'?':'ⓘ';$('mbText').textContent=text;
 mbMode=mode;const bb=$('mbBtns');bb.innerHTML='';
 const mk=(l,fn)=>{const b=document.createElement('button');b.textContent=l;b.onclick=()=>{$('msgbox').hidden=true;fn&&fn();};bb.appendChild(b);};
 if(mode==='ok')mk('确定',cb);else{mk('是[Y]',cb);mk('否[N]',null);}
 beep(icon==='?'?'key':'ok');$('msgbox').hidden=false;}
$('mbX').onclick=()=>$('msgbox').hidden=true;
function section(s){document.querySelectorAll('.rail button').forEach(b=>b.classList.toggle('on',b.dataset.s===s));
 ['ov','stn','win','usr','trn','design','set'].forEach(x=>$('s-'+x).hidden=x!==s);
 if(s==='ov')paintOv();if(s==='stn')paintStn();if(s==='win')paintWin();if(s==='usr')paintUsr();if(s==='trn')paintTrn();
 if(s==='design')ensureFonts().then(()=>{dzFonts();dzRender();});
 if(s==='set')paintSet();}
document.querySelectorAll('.rail button').forEach(b=>b.onclick=()=>{section(b.dataset.s);beep('key');});
const sName=id=>{const s=station(id);return s?s.name:'—';};
const wLabel=id=>{const w=win(id);return w?sName(w.stationId)+' '+w.no:'—';};
function paintOv(){const today=ymd(new Date());
 const iss=DB.windows.reduce((a,w)=>a+w.issued.filter(t=>ymd(new Date(t.ts))===today).length,0);
 const amt=DB.windows.reduce((a,w)=>a+w.issued.filter(t=>ymd(new Date(t.ts))===today).reduce((x,t)=>x+t.price,0),0);
 $('ovK').innerHTML='<div class="k ac"><div class="n">'+DB.stations.length+'</div><div class="l">车站</div></div>'
  +'<div class="k ac"><div class="n">'+DB.windows.length+'</div><div class="l">窗口</div></div>'
  +'<div class="k"><div class="n">'+DB.users.length+'</div><div class="l">用户</div></div>'
  +'<div class="k"><div class="n">'+iss+'</div><div class="l">今日已制</div></div>'
  +'<div class="k"><div class="n">'+money(amt)+'</div><div class="l">今日票款</div></div>'
  +'<div class="k rd"><div class="n">'+DB.windows.reduce((a,w)=>a+w.voids.length,0)+'</div><div class="l">废票累计</div></div>';
 const b=$('ovW');b.innerHTML='';
 DB.windows.forEach(w=>{const on=w.on&&Date.now()-w.hb<15000;const u=DB.users.find(x=>x.winId===w.id);
  b.insertAdjacentHTML('beforeend','<tr><td>'+esc(sName(w.stationId))+'</td><td>'+w.no+'</td><td>'+esc(u?u.name:'—')+'</td><td>'+esc(w.shift)+'</td><td class="rn">'+tno(w.prefix,w.cur)+'</td><td class="num">'+w.issued.filter(t=>ymd(new Date(t.ts))===today).length+'</td><td>'+w.voids.length+'</td><td><span class="pill '+(w.on?'on':'off')+'">'+(w.on?(on?'在线':'启用'):'停用')+'</span></td></tr>');});
 const s=$('ovS');s.innerHTML='';
 DB.windows.flatMap(w=>w.sets.map(x=>({...x,w:wLabel(w.id)}))).sort((a,b)=>b.ts-a.ts).slice(0,20)
  .forEach(x=>s.insertAdjacentHTML('beforeend','<tr><td>'+esc(x.w)+'</td><td>'+x.date+'</td><td class="rn">'+x.start+'</td><td class="rn">'+x.end+'</td><td class="num">'+money(x.cash)+'</td><td class="num">'+money(x.non)+'</td><td class="num">'+money(x.total)+'</td><td>'+esc(x.clerk)+'</td></tr>'));}
function srt(arr,k,d){return [...arr].sort((a,b)=>{const x=a[k],y=b[k];
 return (typeof x==='number'?x-y:String(x).localeCompare(String(y),'zh'))*d;});}
function bindSort(scope,paint){document.querySelectorAll('#s-'+scope+' th[data-k]').forEach(th=>th.onclick=()=>{
 const k=th.dataset.k,s=SORT[scope];s.d=s.k===k?-s.d:1;s.k=k;paint();beep('key');});}
/* 车站 */
function paintStn(){const q=($('stnQ').value||'').toLowerCase();
 let list=DB.stations.filter(s=>!q||(s.name+s.code+s.pinyin+s.office).toLowerCase().includes(q));
 list=srt(list,SORT.stn.k,SORT.stn.d);const b=$('stnB');b.innerHTML='';
 list.forEach(s=>{const tr=document.createElement('tr');if(!s.on)tr.className='off';
  tr.innerHTML='<td>'+esc(s.name)+'</td><td>'+esc(s.code)+'</td><td>'+esc(s.pinyin)+'</td><td>'+esc(s.office)+'</td><td>'+DB.windows.filter(w=>w.stationId===s.id).length+'</td><td><span class="pill '+(s.on?'on':'off')+'">'+(s.on?'启用':'停用')+'</span></td><td></td>';
  const td=tr.lastChild;
  const e=document.createElement('button');e.textContent='编辑';e.onclick=()=>openDrawer('stn',s);
  const t=document.createElement('button');t.textContent=s.on?'停用':'启用';t.onclick=()=>{s.on=!s.on;save();paintStn();toast('车站 '+s.name+(s.on?' 已启用':' 已停用'));};
  const d=document.createElement('button');d.className='dgr';d.textContent='删除';d.onclick=()=>{
   if(DB.windows.some(w=>w.stationId===s.id)){beep('err');msg('i','请先删除该车站下的窗口。');return;}
   msg('?','删除车站 '+s.name+'?','yn',()=>{const i=DB.stations.indexOf(s);const [rm]=DB.stations.splice(i,1);save();paintStn();beep('err');
    toast('已删除车站 '+s.name,()=>{DB.stations.splice(i,0,rm);save();paintStn();});});};
  td.append(e,t,d);b.appendChild(tr);});}
$('stnQ').oninput=paintStn;$('stnAdd').onclick=()=>openDrawer('stn',null);bindSort('stn',paintStn);
/* 窗口 */
function paintWin(){const q=($('winQ').value||'').toLowerCase();
 let list=DB.windows.filter(w=>!q||(w.no+sName(w.stationId)).toLowerCase().includes(q));
 list=srt(list,SORT.win.k,SORT.win.d);const b=$('winB');b.innerHTML='';
 list.forEach(w=>{const tr=document.createElement('tr');if(!w.on)tr.className='off';
  tr.innerHTML='<td>'+w.no+'</td><td>'+esc(sName(w.stationId))+'</td><td class="rn">'+tno(w.prefix,w.cur)+'</td><td>'+w.dayEnd+'</td><td>'+w.nightEnd+'</td><td><span class="pill '+(w.on?'on':'off')+'">'+(w.on?'启用':'停用')+'</span></td><td></td>';
  const td=tr.lastChild;
  const e=document.createElement('button');e.textContent='编辑';e.onclick=()=>openDrawer('win',w);
  const t=document.createElement('button');t.textContent=w.on?'停用':'启用';t.onclick=()=>{w.on=!w.on;save();paintWin();toast('窗口 '+w.no+(w.on?' 已启用':' 已停用'));};
  const d=document.createElement('button');d.className='dgr';d.textContent='删除';d.onclick=()=>msg('?','删除窗口 '+w.no+' 及其票据记录?','yn',()=>{
   const i=DB.windows.indexOf(w);const [rm]=DB.windows.splice(i,1);save();paintWin();beep('err');
   toast('已删除窗口 '+w.no,()=>{DB.windows.splice(i,0,rm);save();paintWin();});});
  td.append(e,t,d);b.appendChild(tr);});}
$('winQ').oninput=paintWin;$('winAdd').onclick=()=>openDrawer('win',null);bindSort('win',paintWin);
/* 用户 */
function paintUsr(){const q=($('usrQ').value||'').toLowerCase(),role=$('usrRole').value;
 let list=DB.users.filter(u=>(!q||(u.uid+u.name+sName(u.stationId)).toLowerCase().includes(q))&&(!role||u.role===role));
 list=srt(list,SORT.usr.k,SORT.usr.d);const b=$('usrB');b.innerHTML='';
 list.forEach(u=>{const tr=document.createElement('tr');if(!u.on)tr.className='off';
  tr.innerHTML='<td><input type="checkbox" data-u="'+u.uid+'" '+(SEL.has(u.uid)?'checked':'')+'></td><td>'+esc(u.uid)+'</td><td>'+esc(u.name)+'</td><td><span class="pill '+(u.role==='admin'?'adm':'')+'">'+(u.role==='admin'?'管理员':'售票员')+'</span></td><td>'+esc(sName(u.stationId))+'</td><td>'+esc(wLabel(u.winId))+'</td><td><span class="pill '+(u.on?'on':'off')+'">'+(u.on?'启用':'停用')+'</span></td><td></td>';
  tr.querySelector('input').onchange=e=>{e.target.checked?SEL.add(u.uid):SEL.delete(u.uid);};
  const td=tr.lastChild;
  const e=document.createElement('button');e.textContent='编辑';e.onclick=()=>openDrawer('usr',u);
  const t=document.createElement('button');t.textContent=u.on?'停用':'启用';t.onclick=()=>{u.on=!u.on;save();paintUsr();toast('用户 '+u.uid+(u.on?' 已启用':' 已停用'));};
  const d=document.createElement('button');d.className='dgr';d.textContent='删除';d.onclick=()=>delUsr([u]);
  td.append(e,t,d);b.appendChild(tr);});}
function delUsr(arr){msg('?','删除 '+arr.length+' 个用户?','yn',()=>{
 const snap=arr.map(u=>({u,i:DB.users.indexOf(u)}));
 arr.forEach(u=>{const i=DB.users.indexOf(u);if(i>=0)DB.users.splice(i,1);SEL.delete(u.uid);});
 save();paintUsr();beep('err');
 toast('已删除 '+arr.length+' 个用户',()=>{snap.sort((a,b)=>a.i-b.i).forEach(s=>DB.users.splice(s.i,0,s.u));save();paintUsr();});});}
$('usrQ').oninput=paintUsr;$('usrRole').onchange=paintUsr;$('usrAdd').onclick=()=>openDrawer('usr',null);
$('usrAll').onchange=e=>{document.querySelectorAll('#usrB input[type=checkbox]').forEach(c=>{c.checked=e.target.checked;
 e.target.checked?SEL.add(c.dataset.u):SEL.delete(c.dataset.u);});};
$('usrBulkOff').onclick=()=>{if(!SEL.size){toast('请先勾选用户');return;}
 DB.users.forEach(u=>{if(SEL.has(u.uid))u.on=false;});save();paintUsr();toast('已批量停用 '+SEL.size+' 个用户');SEL.clear();};
$('usrBulkDel').onclick=()=>{if(!SEL.size){toast('请先勾选用户');return;}delUsr(DB.users.filter(u=>SEL.has(u.uid)));};
bindSort('usr',paintUsr);
/* 车次 */
function paintTrn(){const q=($('trnQ').value||'').toLowerCase();
 let list=DB.trains.filter(t=>!q||(t.code+t.from+t.to).toLowerCase().includes(q));
 list=srt(list,SORT.trn.k,SORT.trn.d);const b=$('trnB');b.innerHTML='';
 list.forEach(t=>{const tr=document.createElement('tr');
  tr.innerHTML='<td>'+esc(t.code)+'</td><td>'+esc(t.from)+'</td><td>'+esc(t.to)+'</td><td>'+esc(t.dep)+'</td><td>'+esc(t.arr)+'</td><td>'+esc(t.cls)+'</td><td class="num">'+money(t.price)+'</td><td></td>';
  const td=tr.lastChild;
  const e=document.createElement('button');e.textContent='编辑';e.onclick=()=>openDrawer('trn',t);
  const d=document.createElement('button');d.className='dgr';d.textContent='删除';d.onclick=()=>msg('?','删除车次 '+t.code+'?','yn',()=>{
   const i=DB.trains.indexOf(t);const [rm]=DB.trains.splice(i,1);save();paintTrn();beep('err');
   toast('已删除车次 '+t.code,()=>{DB.trains.splice(i,0,rm);save();paintTrn();});});
  td.append(e,d);b.appendChild(tr);});}
$('trnQ').oninput=paintTrn;$('trnAdd').onclick=()=>openDrawer('trn',null);bindSort('trn',paintTrn);
/* 抽屉 */
const FORMS={
 stn:[['name','站名(不含站字)','text'],['code','电报码','text'],['pinyin','拼音码','text'],['office','售票处代码','text'],['on','启用','check']],
 win:[['stationId','车站','selectstn'],['no','窗口号','text'],['prefix','票卷前缀','text'],['cur','当前票号(数字)','number'],['rollStart','本班始票号(数字)','number'],['shift','班次','select:白班,夜班'],['dayEnd','白班结账时间','text'],['nightEnd','夜班结账时间','text'],['seat','默认席别','select:硬座,硬卧,软座,商务,二等座,一等座'],['on','启用','check']],
 usr:[['uid','工号','text'],['name','姓名','text'],['pw','密码','text'],['role','角色','select:clerk,admin'],['stationId','车站','selectstn'],['winId','窗口','selectwin'],['on','启用','check']],
 trn:[['code','车次','text'],['from','发站','text'],['to','到站','text'],['dep','开点','text'],['arr','到点','text'],['cls','席别','select:硬座,硬卧,软座,商务,二等座,一等座'],['price','票价','number']]};
function fillWinSel(sel,stationId,cur){sel.innerHTML='';
 DB.windows.filter(w=>w.stationId===stationId).forEach(w=>sel.insertAdjacentHTML('beforeend','<option value="'+w.id+'">'+w.no+'号</option>'));
 if(cur&&[...sel.options].some(o=>o.value===cur))sel.value=cur;}
function openDrawer(kind,obj){dwCtx={kind,obj,isNew:!obj};
 $('dwTitle').textContent=(obj?'编辑':'新增')+' · '+{stn:'车站',win:'窗口',usr:'用户',trn:'车次'}[kind];
 const f=$('dwForm');f.innerHTML='';
 FORMS[kind].forEach(([k,label,type])=>{
  const l=document.createElement('label');l.textContent=label;f.appendChild(l);let inp;
  if(type.startsWith('select:')){inp=document.createElement('select');
   type.slice(7).split(',').forEach(o=>inp.insertAdjacentHTML('beforeend','<option value="'+o+'">'+(o==='clerk'?'售票员':o==='admin'?'管理员':o)+'</option>'));}
  else if(type==='selectstn'){inp=document.createElement('select');
   DB.stations.forEach(s=>inp.insertAdjacentHTML('beforeend','<option value="'+s.id+'">'+esc(s.name)+'</option>'));}
  else if(type==='selectwin'){inp=document.createElement('select');}
  else if(type==='check'){inp=document.createElement('input');inp.type='checkbox';}
  else{inp=document.createElement('input');inp.type=type==='number'?'number':'text';}
  inp.id='dw-'+k;
  const v=obj?obj[k]:(type==='check'?true:(kind==='usr'&&k==='stationId'?DB.stations[0].id:(kind==='win'&&k==='stationId'?DB.stations[0].id:'')));
  if(type==='check')inp.checked=!!v;else inp.value=v??'';
  f.appendChild(inp);
  if(type==='selectwin')fillWinSel(inp,obj?obj.stationId:($('dw-stationId')?$('dw-stationId').value:DB.stations[0].id),obj?obj.winId:'');
  if(type==='selectstn'&&kind==='usr')inp.onchange=()=>fillWinSel($('dw-winId'),inp.value,'');
  if(type==='selectstn'&&kind==='win')inp.onchange=()=>{};});
 $('drawer').classList.add('on');}
function closeDrawer(){$('drawer').classList.remove('on');dwCtx=null;}
$('dwX').onclick=closeDrawer;$('dwCancel').onclick=closeDrawer;
$('dwSave').onclick=()=>{if(!dwCtx)return;const {kind,obj,isNew}=dwCtx;const rec=obj||{};
 for(const [k,label,type] of FORMS[kind]){const el=$('dw-'+k);
  let v=type==='check'?el.checked:(type==='number'?parseFloat(el.value)||0:el.value.trim());
  if(type!=='check'&&type!=='number'&&!v){beep('err');toast(label+' 不能为空');return;}
  rec[k]=v;}
 if(kind==='stn'&&isNew){rec.id='s'+Date.now();DB.stations.push(rec);}
 if(kind==='win'){rec.no=String(rec.no).padStart(3,'0');rec.id=rec.stationId+'-'+rec.no;
  if(isNew&&DB.windows.some(w=>w.id===rec.id)){beep('err');toast('该车站下窗口号已存在');return;}
  if(isNew){rec.issued=[];rec.voids=[];rec.sets=[];rec.hb=0;DB.windows.push(rec);}}
 if(kind==='usr'){if(isNew&&DB.users.some(u=>u.uid===rec.uid)){beep('err');toast('工号已存在');return;}
  const w=win(rec.winId);if(w)rec.stationId=w.stationId;
  if(isNew)DB.users.push(rec);}
 if(kind==='trn'){if(isNew&&DB.trains.some(t=>t.code===rec.code)){beep('err');toast('车次已存在');return;}
  if(isNew)DB.trains.push(rec);}
 save();closeDrawer();beep('ok');
 ({stn:paintStn,win:paintWin,usr:paintUsr,trn:paintTrn})[kind]();
 toast((isNew?'已新增':'已保存')+' · '+{stn:'车站',win:'窗口',usr:'用户',trn:'车次'}[kind]);};
/* 设置 */
function paintSet(){const s=DB.settings;
 $('stName').value=s.systemName;$('stFault').value=s.fault;$('stFaultV').textContent=Math.round(s.fault*100)+'%';
 $('stRmin').value=s.respMin;$('stRmax').value=s.respMax;
 $('stSound').classList.toggle('on',s.sound);$('stSound').textContent=s.sound?'开':'关';
 $('stAnn').value=s.announce;}
$('stFault').oninput=e=>$('stFaultV').textContent=Math.round(e.target.value*100)+'%';
$('stSound').onclick=e=>{const on=!e.target.classList.contains('on');e.target.classList.toggle('on',on);e.target.textContent=on?'开':'关';};
$('stSave').onclick=()=>{const s=DB.settings;
 s.systemName=$('stName').value.trim()||'售票系统模拟';
 s.fault=parseFloat($('stFault').value)||0;
 s.respMin=Math.min(+ $('stRmin').value||150,+ $('stRmax').value||250);
 s.respMax=Math.max(+ $('stRmin').value||150,+ $('stRmax').value||250);
 s.sound=$('stSound').classList.contains('on');s.announce=$('stAnn').value;
 save();setMuted(!s.sound);$('adTitle').textContent=s.systemName+' · 管理台';beep('ok');toast('设置已保存');};
$('stReset').onclick=()=>msg('?','重置全部数据为种子状态?','yn',()=>{DB=seed();save();setMuted(!DB.settings.sound);
 section('ov');toast('已重置全部数据');});
/* chrome */
$('adPortal').onclick=()=>location.href='index.html';
$('adCounter').onclick=()=>location.href='counter.html';
$('adExit').onclick=logout;
$('snd').onclick=()=>setMuted(!muted);
document.addEventListener('keydown',e=>{if(!$('msgbox').hidden){
 if(e.key==='Enter'||e.key.toLowerCase()==='y')$('mbBtns').firstChild.click();
 if(mbMode==='yn'&&e.key.toLowerCase()==='n')$('mbBtns').lastChild.click();
 if(mbMode==='ok'&&e.key==='Escape')$('mbX').click();}});
setInterval(()=>{const d=new Date();$('clock').textContent=ymd(d)+' '+hm(d)+':'+pad(d.getSeconds(),2);
 if(!$('s-ov').hidden)paintOv();},5000);
$('adTitle').textContent=DB.settings.systemName+' · 管理台';
setMuted(muted);initDesigner();
section(location.hash==='#design'?'design':'ov');
