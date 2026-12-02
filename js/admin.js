/* 管理台 + 票面设计器 */
const SESS=sess();if(!SESS||SESS.role!=='admin')location.href='index.html';
const SORT={stn:{k:'name',d:1},win:{k:'no',d:1},usr:{k:'uid',d:1},trn:{k:'code',d:1}};
const SEL=new Set();let dwCtx=null,mbMode='ok';
function msg(icon,text,mode='ok',cb=null){$('mbIcon').textContent=icon==='?'?'?':'ⓘ';$('mbText').textContent=text;mbMode=mode;
 const bb=$('mbBtns');bb.innerHTML='';const mk=(l,fn)=>{const b=document.createElement('button');b.textContent=l;b.onclick=()=>{$('msgbox').hidden=true;fn&&fn();};bb.appendChild(b);};
 if(mode==='ok')mk('确定',cb);else{mk('是[Y]',cb);mk('否[N]',null);}beep(icon==='?'?'key':'ok');$('msgbox').hidden=false;}
$('mbX').onclick=()=>$('msgbox').hidden=true;
const sName=id=>{const s=station(id);return s?s.name:'—';};
const wLabel=id=>{const w=win(id);return w?sName(w.stationId)+' '+w.no:'—';};
function section(s){document.querySelectorAll('.rail button').forEach(b=>b.classList.toggle('on',b.dataset.s===s));
 ['ov','stn','win','usr','trn','design','log','set'].forEach(x=>$('s-'+x).hidden=x!==s);
 ({ov:paintOv,stn:paintStn,win:paintWin,usr:paintUsr,trn:paintTrn,log:paintLog,set:paintSet})[s]&&({ov:paintOv,stn:paintStn,win:paintWin,usr:paintUsr,trn:paintTrn,log:paintLog,set:paintSet})[s]();
 if(s==='design')ensureFonts().then(()=>{dzFonts();dzRender();});}
document.querySelectorAll('.rail button').forEach(b=>b.onclick=()=>{section(b.dataset.s);beep('key');});
function paintOv(){const today=ymd(new Date());
 const iss=DB.windows.reduce((a,w)=>a+w.issued.filter(t=>ymd(new Date(t.ts))===today).length,0);
 const amt=DB.windows.reduce((a,w)=>a+w.issued.filter(t=>ymd(new Date(t.ts))===today).reduce((x,t)=>x+t.price,0),0);
 $('ovK').innerHTML='<div class="k ac"><div class="n">'+DB.stations.length+'</div><div class="l">车站</div></div><div class="k ac"><div class="n">'+DB.windows.length+'</div><div class="l">窗口</div></div>'
 +'<div class="k"><div class="n">'+DB.users.length+'</div><div class="l">用户</div></div><div class="k"><div class="n">'+iss+'</div><div class="l">今日已制</div></div>'
 +'<div class="k"><div class="n">'+money(amt)+'</div><div class="l">今日票款</div></div><div class="k rd"><div class="n">'+DB.windows.reduce((a,w)=>a+w.voids.length,0)+'</div><div class="l">废票累计</div></div>';
 const b=$('ovW');b.innerHTML='';DB.windows.forEach(w=>{const on=w.on&&Date.now()-w.hb<15000,u=DB.users.find(x=>x.winId===w.id);
  b.insertAdjacentHTML('beforeend','<tr><td>'+esc(sName(w.stationId))+'</td><td>'+w.no+'</td><td>'+esc(u?u.name:'—')+'</td><td>'+w.shift+'</td><td class="rn">'+tno(w.prefix,w.cur)+'</td><td class="num">'+w.issued.filter(t=>ymd(new Date(t.ts))===today).length+'</td><td>'+w.voids.length+'</td><td><span class="pill '+(w.on?'on':'off')+'">'+(w.on?(on?'在线':'启用'):'停用')+'</span></td></tr>');});
 const s=$('ovS');s.innerHTML='';DB.windows.flatMap(w=>w.sets.map(x=>({...x,w:wLabel(w.id)}))).sort((a,b)=>b.ts-a.ts).slice(0,20)
  .forEach(x=>s.insertAdjacentHTML('beforeend','<tr><td>'+esc(x.w)+'</td><td>'+x.date+'</td><td class="rn">'+x.start+'</td><td class="rn">'+x.end+'</td><td class="num">'+money(x.cash)+'</td><td class="num">'+money(x.non)+'</td><td class="num">'+money(x.total)+'</td><td>'+esc(x.clerk)+'</td></tr>'));}
const srt=(a,k,d)=>[...a].sort((x,y)=>{const p=x[k],q=y[k];return(typeof p==='number'?p-q:String(p).localeCompare(String(q),'zh'))*d;});
function bindSort(sc,paint){document.querySelectorAll('#s-'+sc+' th[data-k]').forEach(th=>th.onclick=()=>{const k=th.dataset.k,s=SORT[sc];s.d=s.k===k?-s.d:1;s.k=k;paint();beep('key');});}
function paintStn(){const q=($('stnQ').value||'').toLowerCase();let l=DB.stations.filter(s=>!q||(s.name+s.code+s.pinyin+s.office).toLowerCase().includes(q));l=srt(l,SORT.stn.k,SORT.stn.d);
 const b=$('stnB');b.innerHTML='';l.forEach(s=>{const tr=document.createElement('tr');if(!s.on)tr.className='off';
  tr.innerHTML='<td>'+esc(s.name)+'</td><td>'+esc(s.code)+'</td><td>'+esc(s.pinyin)+'</td><td>'+esc(s.office)+'</td><td>'+DB.windows.filter(w=>w.stationId===s.id).length+'</td><td><span class="pill '+(s.on?'on':'off')+'">'+(s.on?'启用':'停用')+'</span></td><td></td>';
  const td=tr.lastChild,e=document.createElement('button');e.textContent='编辑';e.onclick=()=>openDrawer('stn',s);
  const t=document.createElement('button');t.textContent=s.on?'停用':'启用';t.onclick=()=>{s.on=!s.on;save();paintStn();toast('车站 '+s.name+(s.on?' 已启用':' 已停用'));};
  const d=document.createElement('button');d.className='dgr';d.textContent='删除';d.onclick=()=>{if(DB.windows.some(w=>w.stationId===s.id)){beep('err');msg('i','请先删除该车站下的窗口。');return;}
   msg('?','删除车站 '+s.name+'?','yn',()=>{const i=DB.stations.indexOf(s),[rm]=DB.stations.splice(i,1);save();paintStn();toast('已删除车站 '+s.name,()=>{DB.stations.splice(i,0,rm);save();paintStn();});});};
  td.append(e,t,d);b.appendChild(tr);});}
$('stnQ').oninput=paintStn;$('stnAdd').onclick=()=>openDrawer('stn',null);bindSort('stn',paintStn);
function paintWin(){const q=($('winQ').value||'').toLowerCase();let l=DB.windows.filter(w=>!q||(w.no+sName(w.stationId)).toLowerCase().includes(q));l=srt(l,SORT.win.k,SORT.win.d);
 const b=$('winB');b.innerHTML='';l.forEach(w=>{const tr=document.createElement('tr');if(!w.on)tr.className='off';
  tr.innerHTML='<td>'+w.no+'</td><td>'+esc(sName(w.stationId))+'</td><td class="rn">'+tno(w.prefix,w.cur)+'</td><td>'+w.dayEnd+'</td><td>'+w.nightEnd+'</td><td><span class="pill '+(w.on?'on':'off')+'">'+(w.on?'启用':'停用')+'</span></td><td></td>';
  const td=tr.lastChild,e=document.createElement('button');e.textContent='编辑';e.onclick=()=>openDrawer('win',w);
  const t=document.createElement('button');t.textContent=w.on?'停用':'启用';t.onclick=()=>{w.on=!w.on;save();paintWin();toast('窗口 '+w.no+(w.on?' 已启用':' 已停用'));};
  const d=document.createElement('button');d.className='dgr';d.textContent='删除';d.onclick=()=>msg('?','删除窗口 '+w.no+' 及其票据记录?','yn',()=>{const i=DB.windows.indexOf(w),[rm]=DB.windows.splice(i,1);save();paintWin();toast('已删除窗口 '+w.no,()=>{DB.windows.splice(i,0,rm);save();paintWin();});});
  td.append(e,t,d);b.appendChild(tr);});}
$('winQ').oninput=paintWin;$('winAdd').onclick=()=>openDrawer('win',null);bindSort('win',paintWin);
function paintUsr(){const q=($('usrQ').value||'').toLowerCase(),role=$('usrRole').value;
 let l=DB.users.filter(u=>(!q||(u.uid+u.name+sName(u.stationId)).toLowerCase().includes(q))&&(!role||u.role===role));l=srt(l,SORT.usr.k,SORT.usr.d);
 const b=$('usrB');b.innerHTML='';l.forEach(u=>{const tr=document.createElement('tr');if(!u.on)tr.className='off';
  tr.innerHTML='<td><input type="checkbox" data-u="'+u.uid+'" '+(SEL.has(u.uid)?'checked':'')+'></td><td>'+esc(u.uid)+'</td><td>'+esc(u.name)+'</td><td><span class="pill '+(u.role==='admin'?'adm':'')+'">'+(u.role==='admin'?'管理员':'售票员')+'</span></td><td>'+esc(sName(u.stationId))+'</td><td>'+esc(wLabel(u.winId))+'</td><td><span class="pill '+(u.on?'on':'off')+'">'+(u.on?'启用':'停用')+'</span></td><td></td>';
  tr.querySelector('input').onchange=e=>{e.target.checked?SEL.add(u.uid):SEL.delete(u.uid);};
  const td=tr.lastChild,e=document.createElement('button');e.textContent='编辑';e.onclick=()=>openDrawer('usr',u);
  const t=document.createElement('button');t.textContent=u.on?'停用':'启用';t.onclick=()=>{u.on=!u.on;save();paintUsr();toast('用户 '+u.uid+(u.on?' 已启用':' 已停用'));};
  const d=document.createElement('button');d.className='dgr';d.textContent='删除';d.onclick=()=>delUsr([u]);td.append(e,t,d);b.appendChild(tr);});}
function delUsr(arr){msg('?','删除 '+arr.length+' 个用户?','yn',()=>{const snap=arr.map(u=>({u,i:DB.users.indexOf(u)}));
 arr.forEach(u=>{const i=DB.users.indexOf(u);if(i>=0)DB.users.splice(i,1);SEL.delete(u.uid);});save();paintUsr();
 toast('已删除 '+arr.length+' 个用户',()=>{snap.sort((a,b)=>a.i-b.i).forEach(s=>DB.users.splice(s.i,0,s.u));save();paintUsr();});});}
$('usrQ').oninput=paintUsr;$('usrRole').onchange=paintUsr;$('usrAdd').onclick=()=>openDrawer('usr',null);
$('usrAll').onchange=e=>document.querySelectorAll('#usrB input[type=checkbox]').forEach(c=>{c.checked=e.target.checked;e.target.checked?SEL.add(c.dataset.u):SEL.delete(c.dataset.u);});
$('usrBulkOff').onclick=()=>{if(!SEL.size){toast('请先勾选用户');return;}DB.users.forEach(u=>{if(SEL.has(u.uid))u.on=false;});save();paintUsr();toast('已批量停用 '+SEL.size+' 个用户');SEL.clear();};
$('usrBulkDel').onclick=()=>{if(!SEL.size){toast('请先勾选用户');return;}delUsr(DB.users.filter(u=>SEL.has(u.uid)));};
bindSort('usr',paintUsr);
function paintTrn(){const q=($('trnQ').value||'').toLowerCase();let l=DB.trains.filter(t=>!q||(t.code+t.from+t.to).toLowerCase().includes(q));l=srt(l,SORT.trn.k,SORT.trn.d);
 const b=$('trnB');b.innerHTML='';l.forEach(t=>{const tr=document.createElement('tr');
  tr.innerHTML='<td>'+esc(t.code)+'</td><td>'+esc(t.from)+'</td><td>'+esc(t.to)+'</td><td>'+t.dep+'</td><td>'+t.arr+'</td><td>'+Object.keys(t.seats).length+'</td><td>'+(t.delay||0)+'分</td><td></td>';
  const td=tr.lastChild,e=document.createElement('button');e.textContent='编辑';e.onclick=()=>openDrawer('trn',t);
  const d=document.createElement('button');d.className='dgr';d.textContent='删除';d.onclick=()=>msg('?','删除车次 '+t.code+'?','yn',()=>{const i=DB.trains.indexOf(t),[rm]=DB.trains.splice(i,1);save();paintTrn();toast('已删除车次 '+t.code,()=>{DB.trains.splice(i,0,rm);save();paintTrn();});});
  td.append(e,d);b.appendChild(tr);});}
$('trnQ').oninput=paintTrn;$('trnAdd').onclick=()=>openDrawer('trn',null);bindSort('trn',paintTrn);
function paintLog(){const q=($('logQ').value||'').toLowerCase();const b=$('logB');b.innerHTML='';
 DB.audit.filter(a=>!q||(a.uid+a.act+a.detail).toLowerCase().includes(q)).slice(0,300).forEach(a=>{const d=new Date(a.ts);
  b.insertAdjacentHTML('beforeend','<tr><td>'+ymd(d)+' '+hm(d)+':'+pad(d.getSeconds(),2)+'</td><td>'+esc(a.uid)+'</td><td>'+esc(a.act)+'</td><td>'+esc(a.detail)+'</td></tr>');});}
$('logQ').oninput=paintLog;
$('logClear').onclick=()=>msg('?','清空全部操作日志?','yn',()=>{const snap=DB.audit;DB.audit=[];save();paintLog();toast('日志已清空',()=>{DB.audit=snap;save();paintLog();});});
/* 抽屉 */
const FORMS={
 stn:[['name','站名(不含站字)','text'],['code','电报码','text'],['pinyin','拼音码','text'],['office','售票处代码','text'],['on','启用','check']],
 win:[['stationId','车站','selectstn'],['no','窗口号','text'],['prefix','票卷前缀','text'],['cur','当前票号(数字)','number'],['rollStart','本班始票号(数字)','number'],['shift','班次','select:白班,夜班'],['dayEnd','白班结账时间','text'],['nightEnd','夜班结账时间','text'],['seat','默认席别','select:硬座,软座,硬卧,软卧,无座,二等座,一等座,商务'],['on','启用','check']],
 usr:[['uid','工号','text'],['name','姓名','text'],['pw','密码','text'],['role','角色','select:clerk,admin'],['stationId','车站','selectstn'],['winId','窗口','selectwin'],['on','启用','check']],
 trn:[['code','车次','text'],['type','类型','select:K,T,Z,G,D,C,P'],['from','发站','text'],['to','到站','text'],['dep','开点','text'],['arr','到点','text'],['base','硬座基价','number'],['delay','晚点(分)','number']]};
function fillWinSel(sel,sid,cur){sel.innerHTML='';DB.windows.filter(w=>w.stationId===sid).forEach(w=>sel.insertAdjacentHTML('beforeend','<option value="'+w.id+'">'+w.no+'号</option>'));
 if(cur&&[...sel.options].some(o=>o.value===cur))sel.value=cur;}
function openDrawer(kind,obj){dwCtx={kind,obj,isNew:!obj};$('dwTitle').textContent=(obj?'编辑':'新增')+' · '+{stn:'车站',win:'窗口',usr:'用户',trn:'车次'}[kind];
 const f=$('dwForm');f.innerHTML='';
 FORMS[kind].forEach(([k,label,type])=>{const l=document.createElement('label');l.textContent=label;f.appendChild(l);let inp;
  if(type.startsWith('select:')){inp=document.createElement('select');type.slice(7).split(',').forEach(o=>inp.insertAdjacentHTML('beforeend','<option value="'+o+'">'+(o==='clerk'?'售票员':o==='admin'?'管理员':o)+'</option>'));}
  else if(type==='selectstn'){inp=document.createElement('select');DB.stations.forEach(s=>inp.insertAdjacentHTML('beforeend','<option value="'+s.id+'">'+esc(s.name)+'</option>'));}
  else if(type==='selectwin')inp=document.createElement('select');
  else if(type==='check'){inp=document.createElement('input');inp.type='checkbox';}
  else{inp=document.createElement('input');inp.type=type==='number'?'number':'text';}
  inp.id='dw-'+k;
  let v=obj?obj[k]:(type==='check'?true:(k==='stationId'?DB.stations[0].id:(k==='base'?50:(k==='delay'?0:''))));
  if(kind==='trn'&&k==='base'&&obj)v=obj.seats['硬座']?obj.seats['硬座'].price:(obj.seats[Object.keys(obj.seats)[0]]||{price:50}).price;
  if(type==='check')inp.checked=!!v;else inp.value=v??'';
  f.appendChild(inp);
  if(type==='selectwin')fillWinSel(inp,obj?obj.stationId:$('dw-stationId').value,obj?obj.winId:'');
  if(type==='selectstn'&&kind==='usr')inp.onchange=()=>fillWinSel($('dw-winId'),inp.value,'');});
 $('drawer').classList.add('on');}
function closeDrawer(){$('drawer').classList.remove('on');dwCtx=null;}
$('dwX').onclick=closeDrawer;$('dwCancel').onclick=closeDrawer;
$('dwSave').onclick=()=>{if(!dwCtx)return;const{kind,obj,isNew}=dwCtx,rec=obj||{};
 for(const[k,label,type]of FORMS[kind]){const el=$('dw-'+k);
  let v=type==='check'?el.checked:(type==='number'?parseFloat(el.value)||0:el.value.trim());
  if(type!=='check'&&type!=='number'&&!v){beep('err');toast(label+' 不能为空');return;}rec[k]=v;}
 if(kind==='stn'&&isNew){rec.id='s'+Date.now();DB.stations.push(rec);}
 if(kind==='win'){rec.no=String(rec.no).padStart(3,'0');const nid=rec.stationId+'-'+rec.no;
  if(isNew&&DB.windows.some(w=>w.id===nid)){beep('err');toast('该车站下窗口号已存在');return;}
  rec.id=nid;if(isNew){rec.issued=[];rec.voids=[];rec.sets=[];rec.hb=0;DB.windows.push(rec);}}
 if(kind==='usr'){if(isNew&&DB.users.some(u=>u.uid===rec.uid)){beep('err');toast('工号已存在');return;}
  const w=win(rec.winId);if(w)rec.stationId=w.stationId;if(isNew)DB.users.push(rec);}
 if(kind==='trn'){const base=rec.base;delete rec.base;
  const cls=rec.type==='G'||rec.type==='D'?['二等座','一等座','商务']:['硬座','软座','硬卧','软卧','无座'];
  const seats={};cls.forEach(c=>seats[c]={price:r5(base*MULT[c]),left:hash(rec.code+c)%180});rec.seats=seats;
  if(isNew){rec.stops=[{no:1,st:rec.from,arr:'--',dep:rec.dep,km:0},{no:2,st:rec.to,arr:rec.arr,dep:'--',km:600}];
   if(DB.trains.some(t=>t.code===rec.code)){beep('err');toast('车次已存在');return;}DB.trains.push(rec);}}
 save();closeDrawer();beep('ok');({stn:paintStn,win:paintWin,usr:paintUsr,trn:paintTrn})[kind]();
 toast((isNew?'已新增':'已保存')+' · '+{stn:'车站',win:'窗口',usr:'用户',trn:'车次'}[kind]);};
/* 设置 */
function paintSet(){const s=DB.settings;$('stName').value=s.systemName;$('stFault').value=s.fault;$('stFaultV').textContent=Math.round(s.fault*100)+'%';
 $('stPresale').value=s.presale;$('stWarn').value=s.warnMin;$('stRmin').value=s.respMin;$('stRmax').value=s.respMax;
 $('stSound').classList.toggle('on',s.sound);$('stSound').textContent=s.sound?'开':'关';$('stAnn').value=s.announce;}
$('stFault').oninput=e=>$('stFaultV').textContent=Math.round(e.target.value*100)+'%';
$('stSound').onclick=e=>{const on=!e.target.classList.contains('on');e.target.classList.toggle('on',on);e.target.textContent=on?'开':'关';};
$('stSave').onclick=()=>{const s=DB.settings;s.systemName=$('stName').value.trim()||'售票系统模拟';s.fault=parseFloat($('stFault').value)||0;
 s.presale=Math.max(1,+$('stPresale').value||10);s.warnMin=Math.max(5,+$('stWarn').value||30);
 s.respMin=Math.min(+$('stRmin').value||150,+$('stRmax').value||250);s.respMax=Math.max(+$('stRmin').value||150,+$('stRmax').value||250);
 s.sound=$('stSound').classList.contains('on');s.announce=$('stAnn').value;save();setMuted(!s.sound);
 $('adTitle').textContent=s.systemName+' · 管理台';beep('ok');toast('设置已保存');};
$('stReset').onclick=()=>msg('?','重置全部数据为种子状态?','yn',()=>{DB=seed();save();setMuted(!DB.settings.sound);section('ov');toast('已重置全部数据');});
/* 设计器 */
const DZ={sel:null,zoom:1.4,sample:0,drag:null,grid:true};
function dzSampleTicket(){const w=win(SESS.winId)||DB.windows[0],t=DB.trains[DZ.sample]||DB.trains[0],d=ymd(new Date());
 return{no:tno(w.prefix,w.cur),train:t.code,from:t.from,to:t.to,date:d.slice(4,6)+'/'+d.slice(6,8),dep:t.dep,cls:Object.keys(t.seats)[0],price:t.seats[Object.keys(t.seats)[0]].price,kind:'全',reason:'签'};}
function dzRender(){const p=$('dzPaper');p.innerHTML='';p.style.transform='scale('+DZ.zoom+')';
 const w=win(SESS.winId)||DB.windows[0],node=ticketNode(w,dzSampleTicket(),true);if(DZ.grid)node.classList.add('grid');p.appendChild(node);
 p.style.width=DB.design.w+'mm';p.style.height=DB.design.h+'mm';$('dzStage').style.minHeight=Math.max(430,DB.design.h*MM*DZ.zoom+60)+'px';
 node.querySelectorAll('.tel').forEach(el=>{if(el.dataset.id===DZ.sel)el.classList.add('on');
  el.addEventListener('pointerdown',e=>{e.preventDefault();DZ.sel=el.dataset.id;const m=DB.design.els.find(x=>x.id===DZ.sel);
   DZ.drag={id:DZ.sel,sx:e.clientX,sy:e.clientY,ox:m.x,oy:m.y,el};el.setPointerCapture(e.pointerId);dzSyncProps();dzList();
   node.querySelectorAll('.tel').forEach(x=>x.classList.toggle('on',x.dataset.id===DZ.sel));});
  el.addEventListener('pointermove',e=>{if(!DZ.drag||DZ.drag.id!==el.dataset.id)return;const m=DB.design.els.find(x=>x.id===DZ.drag.id);
   m.x=Math.max(0,Math.round((DZ.drag.ox+(e.clientX-DZ.drag.sx)/(MM*DZ.zoom))*2)/2);m.y=Math.max(0,Math.round((DZ.drag.oy+(e.clientY-DZ.drag.sy)/(MM*DZ.zoom))*2)/2);
   el.style.left=m.x+'mm';el.style.top=m.y+'mm';dzSyncProps();});
  el.addEventListener('pointerup',()=>{DZ.drag=null;save();});});
 dzList();}
function dzList(){const ul=$('dzList');ul.innerHTML='';DB.design.els.forEach((e,i)=>{const li=document.createElement('li');li.draggable=true;
 if(e.id===DZ.sel)li.className='on';li.innerHTML='<span>'+(e.type==='field'?'字段':e.type==='bar'?'条码':'文本')+'</span><span>'+esc(e.type==='text'?e.text:(e.bind||''))+'</span><span class="g">≡</span>';
 li.onclick=()=>{DZ.sel=e.id;dzSyncProps();dzRender();};
 li.addEventListener('dragstart',ev=>ev.dataTransfer.setData('text/plain',e.id));li.addEventListener('dragover',ev=>ev.preventDefault());
 li.addEventListener('drop',ev=>{ev.preventDefault();const id=ev.dataTransfer.getData('text/plain'),from=DB.design.els.findIndex(x=>x.id===id),[m]=DB.design.els.splice(from,1);
  DB.design.els.splice(i,0,m);save();dzRender();});ul.appendChild(li);});}
function dzSyncProps(){const e=DB.design.els.find(x=>x.id===DZ.sel),dis=!e;
 ['pType','pBind','pText','pFont','pSize','pColor','pAlign','pX','pY','pW'].forEach(id=>$(id).disabled=dis);
 $('pBold').disabled=dis;$('pItal').disabled=dis;$('dzDel').disabled=dis;if(!e)return;
 $('pType').value=e.type;$('pBind').value=e.bind||'station';$('pText').value=e.text||'';$('pFont').value=e.font||'default';
 $('pSize').value=e.size;$('pColor').value=e.color;$('pAlign').value=e.align||'left';$('pX').value=e.x;$('pY').value=e.y;$('pW').value=e.w;
 $('pBold').classList.toggle('on',!!e.bold);$('pItal').classList.toggle('on',!!e.ital);}
function dzFonts(){const s=$('pFont'),cur=s.value;s.innerHTML='';fontList().forEach(f=>s.insertAdjacentHTML('beforeend','<option value="'+esc(f)+'">'+esc(fontLabel(f))+'</option>'));if(cur)s.value=cur;}
function dzProp(fn){const e=DB.design.els.find(x=>x.id===DZ.sel);if(!e)return;fn(e);save();dzRender();}
function initDesigner(){dzFonts();$('dzSample').innerHTML='';DB.trains.forEach((t,i)=>$('dzSample').insertAdjacentHTML('beforeend','<option value="'+i+'">'+esc(t.code)+'</option>'));
 $('dzPaperSel').value=DB.design.w+'x'+DB.design.h;
 $('dzZoom').oninput=e=>{DZ.zoom=parseFloat(e.target.value);$('dzZoomV').textContent=DZ.zoom+'×';dzRender();};
 $('dzGrid').onclick=e=>{DZ.grid=!DZ.grid;e.target.classList.toggle('on',DZ.grid);e.target.textContent=DZ.grid?'显示':'隐藏';dzRender();};
 $('dzSample').onchange=e=>{DZ.sample=+e.target.value;dzRender();};
 $('dzPaperSel').onchange=e=>{const[w,h]=e.target.value.split('x').map(Number);DB.design.w=w;DB.design.h=h;save();dzRender();};
 $('dzAddText').onclick=()=>{const id='e'+Date.now();DB.design.els.push({id,type:'text',bind:'',text:'新文本',x:4,y:44,w:30,size:3.5,bold:false,ital:false,color:'#000000',align:'left',font:'default'});DZ.sel=id;save();dzRender();dzSyncProps();};
 $('dzAddField').onclick=()=>{const id='e'+Date.now();DB.design.els.push({id,type:'field',bind:'reason',text:'',x:4,y:44,w:30,size:4,bold:true,ital:false,color:'#c400c4',align:'left',font:'default'});DZ.sel=id;save();dzRender();dzSyncProps();};
 $('dzAddBar').onclick=()=>{const id='e'+Date.now();DB.design.els.push({id,type:'bar',bind:'no',text:'',x:4,y:47,w:24,size:6,bold:false,ital:false,color:'#000000',align:'left',font:'default'});DZ.sel=id;save();dzRender();dzSyncProps();};
 $('dzDel').onclick=()=>{if(!DZ.sel)return;const i=DB.design.els.findIndex(x=>x.id===DZ.sel),[rm]=DB.design.els.splice(i,1);DZ.sel=null;save();dzRender();dzSyncProps();
  toast('已删除元素',()=>{DB.design.els.splice(i,0,rm);save();dzRender();});};
 $('pType').onchange=e=>dzProp(x=>x.type=e.target.value);$('pBind').onchange=e=>dzProp(x=>x.bind=e.target.value);
 $('pText').oninput=e=>dzProp(x=>x.text=e.target.value);$('pFont').onchange=e=>dzProp(x=>x.font=e.target.value);
 $('pSize').oninput=e=>dzProp(x=>x.size=Math.max(1,parseFloat(e.target.value)||3));$('pColor').oninput=e=>dzProp(x=>x.color=e.target.value);
 $('pAlign').onchange=e=>dzProp(x=>x.align=e.target.value);$('pX').oninput=e=>dzProp(x=>x.x=parseFloat(e.target.value)||0);
 $('pY').oninput=e=>dzProp(x=>x.y=parseFloat(e.target.value)||0);$('pW').oninput=e=>dzProp(x=>x.w=Math.max(2,parseFloat(e.target.value)||10));
 $('pBold').onclick=()=>dzProp(x=>x.bold=!x.bold);$('pItal').onclick=()=>dzProp(x=>x.ital=!x.ital);
 $('pUpload').onchange=async e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader();
  rd.onload=async()=>{const name=f.name.replace(/\.[^.]+$/,'');try{const ff=new FontFace(name,'url('+rd.result+')');await ff.load();document.fonts.add(ff);
   DB.fonts.push({name,data:rd.result});save();dzFonts();$('pFont').value=name;dzProp(x=>x.font=name);toast('字体已上传: '+name);beep('ok');}catch(err){beep('err');toast('字体加载失败');}};
  rd.readAsDataURL(f);e.target.value='';};
 $('dzReset').onclick=()=>msg('?','恢复默认票面布局?','yn',()=>{DB.design=seed().design;save();DZ.sel=null;$('dzPaperSel').value=DB.design.w+'x'+DB.design.h;dzRender();dzSyncProps();toast('已恢复默认布局');});
 $('dzExport').onclick=()=>{const blob=new Blob([JSON.stringify(DB.design,null,2)],{type:'application/json'});const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download='ticket-design.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast('已导出 ticket-design.json');};
 $('dzTest').onclick=()=>localPrint(win(SESS.winId)||DB.windows[0],[dzSampleTicket()]);
 dzRender();dzSyncProps();}
/* chrome */
$('adPortal').onclick=()=>location.href='index.html';$('adCounter').onclick=()=>location.href='counter.html';$('adExit').onclick=logout;
$('snd').onclick=()=>setMuted(!muted);
document.addEventListener('keydown',e=>{if(!$('msgbox').hidden){if(e.key==='Enter'||e.key.toLowerCase()==='y')$('mbBtns').firstChild.click();
 if(mbMode==='yn'&&e.key.toLowerCase()==='n')$('mbBtns').lastChild.click();if(mbMode==='ok'&&e.key==='Escape')$('mbX').click();}});
setInterval(()=>{const d=new Date();$('clock').textContent=ymd(d)+' '+hm(d)+':'+pad(d.getSeconds(),2);if(!$('s-ov').hidden)paintOv();if(!$('s-log').hidden)paintLog();},5000);
$('adTitle').textContent=DB.settings.systemName+' · 管理台';setMuted(muted);initDesigner();
section(location.hash==='#design'?'design':'ov');
