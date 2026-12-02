/* 售票终端 v9 · 印票直接出票不再确认 · 废票处理/POS刷卡/余票筛选/票号Mismatch 全量还原 */
AU.require('clerk',(err,st)=>{if(err){location.href='index.html#'+err;return;}preBoot(st);});
function preBoot(ST0){
 Promise.all([R('stations').once('value'),R('windows').once('value')]).then(snaps=>{
  DB.stations=snaps[0].val()||{};DB.windows=snaps[1].val()||{};
  const dev=getDevice();
  if(dev&&DB.windows[dev.winId]&&DB.windows[dev.winId].on){startTerminal(ST0,dev.winId);}
  else openBind(ST0,dev?'本机绑定的窗口已停用或不存在，请重新选择。':'此电脑尚未绑定站点，请选择本机所属车站与窗口。');
 }).catch(e=>{alert('读取站点失败：'+(e&&e.code||e));location.href='index.html';});
}
function openBind(ST0,note){
 const dlg=document.createElement('div');dlg.className='dlg narrow';
 dlg.innerHTML='<div class="dtitle">本站绑定（本机设定）</div><div class="dbody center"><div class="warnP">'+esc(note)+'</div>'
  +'<fieldset style="text-align:left"><legend>车站 / 窗口</legend><div class="frm"><label>车站</label><select id="bdSt"></select><label>窗口</label><select id="bdWin"></select></div></fieldset>'
  +'<div class="btns"><button class="pri" id="bdOk">确定绑定[Q]</button><button id="bdOut">返回登录</button></div></div>';
 document.body.appendChild(dlg);
 const stSel=dlg.querySelector('#bdSt'),winSel=dlg.querySelector('#bdWin');
 const fillWin=()=>{winSel.innerHTML='';arrOf(DB.windows).filter(w=>w.stationId===stSel.value&&w.on).forEach(w=>winSel.insertAdjacentHTML('beforeend','<option value="'+w.id+'">'+w.no+'号</option>'));};
 stSel.onchange=fillWin;
 stSel.innerHTML='';arrOf(DB.stations).filter(s=>s.on).forEach(s=>stSel.insertAdjacentHTML('beforeend','<option value="'+s.id+'">'+esc(s.name)+'站</option>'));fillWin();
 dlg.querySelector('#bdOut').onclick=()=>AU.signOut().then(()=>location.href='index.html');
 dlg.querySelector('#bdOk').onclick=()=>{const wid=winSel.value;if(!wid){beep('err');alert('该车站暂无启用窗口。');return;}
  setDevice({stationId:stSel.value,winId:wid,at:Date.now()});dlg.remove();syncDeviceProfile().then(()=>startTerminal(ST0,wid));};
 dlg.querySelector('#bdOk').focus();}
function startTerminal(ST0,WID){
let W=win(WID);
const S={rows:[],sel:-1,printed:0,printedAmt:0,nonCash:0,paused:false,fault:null,forced:false,forcedDone:'',
 last:[],mode:'普通客票',stack:[],menu:null,authCB:null,stationTarget:'f3',dtSel:0,stSel:0,seSel:0,avSel:-1,vsSel:-1,
 vsList:[],vsKind:'始发',thPrice:0,thKind:'普客',idVerified:false,idPax:null,mbMode:'ok',
 phys:0,physInit:false,voidTarget:null,posRows:[],posTimer:null};
const ST=()=>station(W?W.stationId:'')||{name:'?',office:''};
window.onMirror=()=>{W=win(WID);if(W)render();};
syncDeviceProfile();
startMirror(ST0.role,WID,ST0.user.uid,()=>{S.ready=true;W=win(WID);
 if(!S.physInit){S.phys=W.cur;S.physInit=true;}
 render();
 const sv=sessionStorage.getItem('trs.shiftVal');
 if(sv&&!sessionStorage.getItem('trs.shift.'+WID)){W.shift=sv;sessionStorage.setItem('trs.shift.'+WID,ymd(new Date()));}
 if(sessionStorage.getItem('trs.shift.'+WID)!==ymd(new Date()))openShift();else focusGrid();});
const resp=()=>{$('sResp').textContent=((DB.settings.respMin||150)+Math.floor(Math.random()*((DB.settings.respMax||250)-(DB.settings.respMin||150))))+'毫秒';};
function show(id){$(id).hidden=false;S.stack=S.stack.filter(x=>x!==id);S.stack.push(id);kbPaint();}
function hide(id){$(id).hidden=true;S.stack=S.stack.filter(x=>x!==id);kbPaint();}
const ctx=()=>S.stack.length?S.stack[S.stack.length-1]:(S.menu?'menu':'main');
const gridTotal=()=>S.rows.reduce((a,r)=>a+r.sub,0);
const dispTotal=()=>{if(S.sel>=0&&S.rows[S.sel])return S.rows[S.sel].sub;return gridTotal();};
const dispCount=()=>{if(S.sel>=0&&S.rows[S.sel])return S.rows[S.sel].n;return S.rows.reduce((a,r)=>a+r.n,0);};
const curTrain=()=>train($('f2').value);
const GRID=document.querySelector('.gridwrap');
if(GRID){GRID.tabIndex=0;GRID.addEventListener('mousedown',()=>setTimeout(()=>GRID.focus(),0));}
function focusGrid(){if(GRID)GRID.focus();kbPaint();}
function leaveInput(){const a=document.activeElement;if(kbEditable(a))a.blur();kbPaint();}
function onEnter(id,fn){const el=$(id);if(el)el.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();fn();}});}
const NA=name=>()=>{beep('err');msg('i','暂不支持：'+name);};
function render(){if(!W)return;
 $('tbText').textContent=ST().name+'站 '+W.no+'号窗口  现在发售'+S.mode+'  公用  '+W.shift+(S.paused?' · 暂停售票':'');
 $('crhbar').hidden=!(S.mode==='动车组客票');
 $('f5label').textContent=(S.mode.indexOf('通票')>=0||S.mode.indexOf('签证')>=0)?'F5.票种票额':'F5.全';
 const tb=$('gtbody');tb.innerHTML='';let seq=0;
 S.rows.forEach((r,bi)=>{for(let i=0;i<r.n;i++){seq++;
  const tr=document.createElement('tr');if(bi===S.sel)tr.className='sel';
  tr.innerHTML='<td>'+seq+'</td><td>'+esc(r.date)+'</td><td>'+esc(r.train)+'</td><td>'+esc(r.from)+'</td><td>'+esc(r.dep)+'</td><td>'+esc(r.to)+'</td><td>'+esc(r.arr||'')+'</td><td>'+esc(r.coach)+'</td><td>'+pad(i+1,3)+'</td><td>'+esc(r.cls)+'</td><td class="num">'+money(r.price)+'</td><td>'+esc(r.remark||'-')+'</td><td>'+esc(r.kind)+'</td><td>'+esc(r.reason||'')+'</td><td class="rn">'+esc(r.status)+'</td>';
  tr.onclick=()=>{S.sel=bi;render();focusGrid();};tb.appendChild(tr);}});
 $('sPrN').textContent=S.printed;$('sPrA').textContent=money(S.printedAmt);
 $('sToN').textContent=dispCount();$('sToA').textContent=money(dispTotal());
 $('sDue').textContent=dispTotal()?money(dispTotal()):'';
 $('sNext').textContent=tno(W.prefix,W.cur);
 $('btnSeat').textContent=((W.seat||'').indexOf('卧')>=0?'指定铺别':(W.seat||'硬座'))+'[R]';}
function msg(icon,text,mode,cb){mode=mode||'ok';$('mbIcon').textContent=icon==='?'?'?':'ⓘ';$('mbText').textContent=text;S.mbMode=mode;
 const bb=$('mbBtns');bb.innerHTML='';const mk=(l,fn)=>{const b=document.createElement('button');b.textContent=l;b.onclick=()=>{hide('msgbox');fn&&fn();};bb.appendChild(b);};
 if(mode==='ok')mk('确定',cb);else{mk('是[Y]',cb);mk('否[N]',null);}
 beep(icon==='?'?'key':'ok');show('msgbox');bb.firstChild.focus();}
$('mbX').onclick=()=>hide('msgbox');
const MENUS={
 sale:[['售普通票','S',()=>setMode('普通客票'),'Alt+S'],['售动车组票','D',()=>setMode('动车组客票'),'Alt+D'],'-',
  ['售普客到底通票','P',()=>openThrough('普客到底'),'Alt+P'],['售普快到底通票','K',()=>openThrough('普快到底'),'Alt+K'],['售特快到底通票','T',()=>openThrough('特快到底'),'Alt+T'],'-',
  ['普客到底签证','O',()=>openVisa('普客到底'),'Ctrl+P'],['普快到底签证','1',()=>openVisa('普快到底'),'Ctrl+K'],['特快到底签证','2',()=>openVisa('特快到底'),'Ctrl+T'],['中途下车签证','4',()=>openVisa('中途下车'),'Ctrl+H'],'-',
  ['始发签证','Z',()=>openVisa('始发'),'Alt+Z'],['通票始发签证','C',()=>openVisa('通票始发'),'Alt+C'],'-',
  ['售同席孩票','H',openChild,'Alt+H'],'-',
  ['售优惠票','U',openDisc,'Ctrl+U'],['售往返票','Y',()=>setMode('往返票'),'Ctrl+Y'],['售联程票','L',NA('售联程票'),'Ctrl+L'],'-',
  ['进站补票','B',NA('进站补票'),'Ctrl+B']],
 aux:[['切换光标','Q',NA('切换光标'),'F9'],['用途选择','Y',NA('用途选择'),'F11'],['客票取消','K',doCancel,''],'-',
  ['日期输入','R',openDate,'Alt+Q'],['密码变更','M',openPw,''],['特殊功能赋权','S',()=>needAuth('特殊功能赋权',()=>msg('i','赋权完成。')),''],'-',
  ['日历显示','',openDate,'Ctrl+N']],
 make:[['制票机重初始化','2',()=>{S.phys=W.cur;beep('ok');msg('i','制票机已重初始化，物理票号对齐系统票号 '+tno(W.prefix,W.cur)+'。');},''],
  ['查看制票机票号','3',openNo,''],'-',
  ['实名制车票挂失','4',NA('实名制车票挂失'),'Ctrl+G'],'-',
  ['合同制票','H',NA('合同制票'),'Alt+Y']],
 proc:[['废票处理','E',openVoidDlg,'Alt+F'],'-',
  ['空白票处理','K',()=>reconcile('phys'),''],['补制空白票','B',()=>reconcile('sys'),''],'-',
  ['制票故障处理','Z',()=>S.fault?openFault():msg('i','当前无未处理的制票故障。'),''],'-',
  ['用户信息预采集','I',openId,''],['用户信息核验','Y',openId,''],['用户抢注处理','Q',NA('用户抢注处理'),'']],
 query:[['到站余票查询','X',openAvail,''],['余票查询','D',openAvail,'F12'],['指定车次多日余票查询','E',NA('指定车次多日余票查询'),'Alt+W'],['车次余票自动查询','H',NA('车次余票自动查询'),''],'-',
  ['交易显示','T',openTx,'Alt+M'],['废票一览','E',openVoidList,''],['签证一览','O',NA('签证一览'),''],'-',
  ['命令查询','M',NA('命令查询'),''],['新消息查询','T',NA('新消息查询'),'Ctrl+Alt+Z'],['过期消息查询','G',NA('过期消息查询'),'Ctrl+Alt+A']],
 shift:[['暂停售票','Z',()=>{S.paused=!S.paused;render();resp();beep('key');},''],['结账退出','I',()=>openSettle(false),''],['不结账退出','I',noSettle,'']],
 help:[['如何处理制票故障','1',()=>msg('i','处理[L]→制票故障处理[Z]：选择故障情况(H/Z/K)与票面情况(1-4)后按 处理[J]。'),'Shift+F1'],
  ['功能键的使用方法','2',()=>msg('i','F1-F5 切换字段；F9/F11/F12 见辅助/查询；Alt/Ctrl/Shift 组合见菜单右栏；对话框内按括号键。'),'Shift+F2'],
  ['如何选择售票方式','3',()=>msg('i','售票[G] 菜单选择普通/动车/往返/通票/孩票等方式。'),'Shift+F3'],
  ['如何输入售票日期','4',()=>msg('i','F1 回车或 辅助[A]→日期输入[R] 打开日历。'),'Shift+F4'],
  ['如何输入发到站名','5',()=>msg('i','F3/F4 空白回车打开车站查询，支持站名/拼音/电报码，含全国车站表。'),'Shift+F5'],
  ['如何输入申请票额','6',()=>msg('i','F5 输入张数回车；或输入 团/免/学/孩/通 回车进入对应票种。'),'Shift+F6'],'-',
  ['关于本应用程序','7',()=>msg('i','sTRS v5.0 终端模拟 · 仅供学习交流 · Firebase RTDB · 本地打印 · Arial+宋体。'),'Shift+F7'],
  ['查看已制车票','9',openIssued,'Shift+F9']]};
function setMode(m){S.mode=m;render();beep('key');focusGrid();
 if(m==='往返票')msg('i','欢迎使用"往返票"售票功能：首批印票后自动调换发/到站。');}
function openMenu(key,anchor){closeMenu();S.menu=key;const p=$('menuPop');p.innerHTML='';
 MENUS[key].forEach(it=>{if(it==='-'){p.insertAdjacentHTML('beforeend','<hr>');return;}
  const d=document.createElement('div');d.innerHTML='<span>'+esc(it[0])+'[ '+it[1]+' ]</span><span class="hk">'+esc(it[3]||'')+'</span>';
  d.onclick=()=>{closeMenu();it[2]&&it[2]();};p.appendChild(d);});
 const r=(anchor||document.querySelector('.mi[data-m='+key+']')).getBoundingClientRect();
 p.style.left=Math.min(r.left,innerWidth-270)+'px';p.style.top=r.bottom+'px';p.hidden=false;kbPaint();}
function closeMenu(){S.menu=null;$('menuPop').hidden=true;kbPaint();}
document.querySelectorAll('.mi').forEach(m=>m.onclick=e=>{const k=m.dataset.m;S.menu===k?closeMenu():openMenu(k,m);e.stopPropagation();});
document.addEventListener('click',e=>{if(!e.target.closest('#menuPop')&&!e.target.closest('.mi'))closeMenu();});
function comboOf(e){const base=e.key.length===1?e.key.toUpperCase():e.key;
 return (e.ctrlKey?'Ctrl+':'')+(e.altKey?'Alt+':'')+(e.shiftKey?'Shift+':'')+base;}
function noSettle(){msg('?','不结账退出将丢失本班统计，确认退出?','yn',()=>{audit('不结账退出',W.no);AU.signOut().then(()=>location.href='index.html');});}
$('tbExit').onclick=noSettle;
/* 票号 mismatch：系统 vs 物理 */
function reconcile(dir){
 if(dir==='sys'&&W.cur>S.phys){const miss=W.cur-S.phys;
  msg('?','系统票号大于制票机票号 '+miss+' 张：说明多了一张票卷，需补制空白票。确认补制?','yn',async()=>{
   const ps=[];for(let i=0;i<miss;i++)ps.push(pushVoid(WID,{book:tno(W.prefix,S.phys+i),print:tno(W.prefix,S.phys+i),reason:'补制空白',ts:Date.now(),clerk:ST0.uidNo}));
   await Promise.all(ps).catch(e=>writeFail('补制空白',e));
   S.phys=W.cur;beep('ok');msg('i','补制空白票完成，物理票号已对齐 '+tno(W.prefix,W.cur)+'。');});return;}
 if(dir==='phys'&&S.phys>W.cur){const miss=S.phys-W.cur;
  msg('?','制票机票号大于系统票号 '+miss+' 张：制票机拖出空白票。确认按空白票处理?','yn',async()=>{
   const ps=[];for(let i=0;i<miss;i++)ps.push(pushVoid(WID,{book:tno(W.prefix,W.cur+i),print:tno(W.prefix,W.cur+i),reason:'拖白作废',ts:Date.now(),clerk:ST0.uidNo}));
   await allocNumbers(WID,miss).catch(e=>writeFail('空白票配号',e));
   await Promise.all(ps).catch(e=>writeFail('空白票记录',e));
   S.phys=W.cur;beep('ok');msg('i','空白票处理完成，票号已对齐 '+tno(W.prefix,W.cur)+'。');});return;}
 msg('i','系统票号与制票机票号一致（'+tno(W.prefix,W.cur)+'），无需处理。');}
function openNo(){$('noPhys').textContent=tno(W.prefix,S.phys);$('noSys').textContent=tno(W.prefix,W.cur);
 const mis=$('noMis');
 if(W.cur>S.phys){mis.hidden=false;mis.textContent='系统票号大于制票机票号 说明多了一张票卷 需补制空白票';}
 else if(S.phys>W.cur){mis.hidden=false;mis.textContent='制票机票号大于系统票号 制票机拖出空白票 需空白票处理';}
 else mis.hidden=true;
 show('dlgNo');leaveInput();}
$('noReprint').onclick=()=>{hide('dlgNo');reconcile('sys');};
$('noBlank').onclick=()=>{hide('dlgNo');reconcile('phys');};
/* 废票处理对话框 */
function openVoidDlg(){const r=S.rows[S.sel];
 if(!r||r.status!=='V'){msg('i','请选中一条已制票批（状态 V）。');return;}
 const tk=issuedOf(WID).slice().reverse().find(t=>t.train===r.train&&t.date===r.date&&t.status==='正常');
 if(!tk){msg('i','未找到该批可作废车票。');return;}
 S.voidTarget={row:r,tk:tk};
 $('voTrain').textContent=tk.train+'次';$('voTo').textContent=tk.to;$('voDate').textContent=tk.date;
 $('voPrice').textContent=money(tk.price);
 $('voPax').textContent=tk.pax?(tk.pax.name+' '+tk.pax.no):'—';
 $('voBook').value=tk.no;$('voPrint').value=tk.no;
 setRadio('vm','ok');show('dlgVoid');leaveInput();}
$('voDo').onclick=async()=>{const v=S.voidTarget;if(!v)return;
 const fm={ok:'票面完好',blur:'票面不清',cut:'切纸出错',white:'印出白版'}[document.querySelector('input[name=vm]:checked').value];
 try{
  await R('issued/'+WID+'/'+v.tk.id+'/status').set('已废');
  await pushVoid(WID,{book:v.tk.no,print:v.tk.no,reason:fm+'作废',ts:Date.now(),clerk:ST0.uidNo});
  const r=v.row;r.n-=1;r.sub=r5(r.sub-r.price);S.printed-=1;S.printedAmt=r5(S.printedAmt-r.price);
  if(r.pay==='card')S.nonCash=r5(S.nonCash-r.price);
  if(r.n<=0){const i=S.rows.indexOf(r);if(i>=0)S.rows.splice(i,1);S.sel=Math.min(S.sel,S.rows.length-1);}
  S.voidTarget=null;hide('dlgVoid');render();resp();beep('ok');audit('废票',v.tk.no);
  msg('i','作废成功!');
 }catch(e){writeFail('废票写入',e);}};
$('voHelp').onclick=()=>msg('i','废票处理：核对票面信息与票号后按 作废[Z]；票面情况仅作废票原因记录。');
/* POS 刷卡 */
function openPOS(){const rows=S.rows.filter(r=>r.status==='V'&&!r.pay);
 if(!rows.length){msg('i','无待刷卡支付的已制票批。');return;}
 S.posRows=rows;$('posState').textContent='扣款进行中...请刷卡!';$('posState').style.color='var(--red2)';
 $('posNote').hidden=true;$('posOk').disabled=true;show('dlgPOS');beep('key');
 clearTimeout(S.posTimer);
 S.posTimer=setTimeout(()=>{$('posState').textContent='扣款成功!';$('posState').style.color='var(--ok)';
  $('posNote').hidden=false;$('posOk').disabled=false;$('posOk').focus();beep('ding');},1200);}
$('posOk').onclick=()=>{const sum=S.posRows.reduce((a,r)=>a+r.sub,0);
 S.posRows.forEach(r=>r.pay='card');S.nonCash=r5(S.nonCash+sum);
 hide('dlgPOS');render();resp();audit('刷卡',money(sum));msg('i','刷卡支付完成：'+money(sum)+' 元（非现金）。');};
/* 日期/车站/席别 */
function openDate(){const b=$('dtB');b.innerHTML='';S.dtSel=0;const names=['日','一','二','三','四','五','六'];
 for(let i=0;i<(DB.settings.presale||10);i++){const d=new Date();d.setDate(d.getDate()+i);const v=ymd(d);
  const el=document.createElement('div');el.innerHTML='<span>'+v+'</span><span class="c2">星期'+names[d.getDay()]+'</span>';
  el.onclick=()=>{S.dtSel=i;paintDateSel();};
  el.ondblclick=()=>{$('f1').value=v;hide('dlgDate');focusGrid();};if(i===0)el.classList.add('sel');b.appendChild(el);}
 show('dlgDate');leaveInput();}
function paintDateSel(){Array.prototype.forEach.call($('dtB').children,(el,i)=>el.classList.toggle('sel',i===S.dtSel));}
$('dtOk').onclick=()=>{const el=$('dtB').children[S.dtSel];if(el){$('f1').value=el.firstChild.textContent;hide('dlgDate');beep('key');focusGrid();}};
function openStation(target){S.stationTarget=target;$('stQ').value=$(target).value;S.stSel=0;paintStations();show('dlgStation');$('stQ').focus();}
function paintStations(){const b=$('stB');b.innerHTML='';const list=stationSearch($('stQ').value,80);
 if(S.stSel>=list.length)S.stSel=Math.max(0,list.length-1);
 list.forEach((s,i)=>{const el=document.createElement('div');if(i===S.stSel)el.className='sel';
  el.innerHTML='<span>'+esc(s.name)+'</span><span class="c2">'+esc(s.code)+' '+esc(s.py)+'</span>';
  el.onclick=()=>{S.stSel=i;paintStations();};
  el.ondblclick=()=>{$(S.stationTarget).value=s.name;hide('dlgStation');focusGrid();};b.appendChild(el);});}
$('stQ').oninput=()=>{S.stSel=0;paintStations();};
function openSeat(){const t=curTrain();if(!t){msg('i','请先输入车次(F2)。');return;}
 const b=$('seB');b.innerHTML='';S.seSel=0;const keys=Object.keys(t.seats||{});
 keys.forEach((k,i)=>{const tr=document.createElement('tr');if(k===(W.seat||''))S.seSel=i;
  tr.innerHTML='<td>'+k+'</td><td class="bl2">'+money(t.seats[k].price)+'</td><td class="bl2">'+t.seats[k].left+'</td>';
  tr.onclick=()=>{S.seSel=i;Array.prototype.forEach.call(b.children,x=>x.classList.remove('sel'));tr.classList.add('sel');};
  tr.ondblclick=()=>{W.seat=k;wSet(W).catch(e=>writeFail('席别写入',e));hide('dlgSeat');render();focusGrid();};b.appendChild(tr);});
 if(b.children[S.seSel])b.children[S.seSel].classList.add('sel');show('dlgSeat');leaveInput();}
$('seOk').onclick=()=>{const t=curTrain();if(!t)return;W.seat=Object.keys(t.seats)[S.seSel];wSet(W).catch(e=>writeFail('席别写入',e));hide('dlgSeat');render();beep('key');focusGrid();};
/* 余票查询（含筛选台） */
const bandOf=t=>{const h=parseInt(String(t||'00:00').split(':')[0],10);return String(Math.floor(h/6));};
function bureauOf(name){for(const k in DB.stations)if(DB.stations[k].name===name)return DB.stations[k].bureau||'';return '';}
function openAvail(){$('avDate').value=$('f1').value;S.avSel=-1;paintAvail();show('dlgAvail');leaveInput();}
function paintAvail(){const b=$('avB');b.innerHTML='';
 const f1=$('avF1').value,f2=$('avF2').value,f3=document.querySelector('input[name=avF3]:checked').value,f4=document.querySelector('input[name=avF4]:checked').value;
 const here=ST().name,hereB=bureauOf(here);
 const cols=['硬座','软座','硬卧','软卧','无座','二等座','一等座','商务'];
 let list=Object.keys(DB.trains).map(k=>DB.trains[k]).filter(x=>{
  if(f1==='here'&&x.from!==here)return false;
  if(f1==='city'&&!(x.from!==here&&bureauOf(x.from)&&bureauOf(x.from)===hereB))return false;
  if(f2==='emu'&&!/^[GDC]$/.test(x.type))return false;
  if(f2==='norm'&&/^[GDC]$/.test(x.type))return false;
  if(f3!=='all'&&bandOf(x.dep)!==f3)return false;
  if(f4!=='all'&&bandOf((x.arr||'').replace(/次日|当日/,''))!==f4)return false;
  return true;});
 list.forEach((x,i)=>{const si=(x.stops||[]).findIndex(s=>s.st===x.from);
  const tr=document.createElement('tr');
  tr.innerHTML='<td>'+(i+1)+'</td><td>'+(x.from===here?'始':'过')+'</td><td>'+pad(si+1,3)+'</td>'.replace('</td><td>'+pad(si+1,3)+'</td>','</td><td>'+x.code+'</td>')
   +'<td>'+esc(x.from)+'</td><td>'+x.dep+'</td><td>'+esc(x.to)+'</td><td>'+(x.arr||'')+'</td><td>'+(x.delay?'':'√')+'</td>'
   +cols.map(c=>{const L=x.seats[c];if(!L)return '<td>-</td>';
    return L.left>0?'<td class="bl2">'+L.left+'</td>':'<td class="avnone">0</td>';}).join('');
  tr.onclick=()=>{S.avSel=i;Array.prototype.forEach.call(b.children,r=>r.classList.remove('sel'));tr.classList.add('sel');};
  tr.ondblclick=()=>{$('f2').value=x.code;$('f3').value=x.from;$('f4').value=x.to;hide('dlgAvail');$('f5').focus();};
  b.appendChild(tr);});
 if(!list.length)b.innerHTML='<tr><td colspan="16">无符合筛选条件的车次</td></tr>';}
['avF1','avF2'].forEach(id=>{const el=$(id);if(el)el.onchange=paintAvail;});
document.addEventListener('change',e=>{if(e.target&&(e.target.name==='avF3'||e.target.name==='avF4'))paintAvail();});
function openTime(){const t=curTrain();if(!t){msg('i','请先输入车次(F2)。');return;}
 $('tmHead').textContent=t.code+'次 '+t.from+' → '+t.to+(t.delay?' （晚点'+t.delay+'分钟）':'');
 const b=$('tmB');b.innerHTML='';(t.stops||[]).forEach(s=>{b.insertAdjacentHTML('beforeend','<tr><td>'+s.no+'</td><td>'+esc(s.st)+'</td><td>'+s.arr+'</td><td>'+s.dep+'</td><td class="bl2">'+s.km+'</td></tr>');});
 show('dlgTime');leaveInput();}
function openTx(){const b=$('txBody');b.innerHTML='';
 S.rows.forEach((r,i)=>{b.insertAdjacentHTML('beforeend','<tr><td>'+(i+1)+'</td><td>'+(i+1)+'</td><td>'+esc(r.date)+'</td><td>'+esc(r.train)+'</td><td>'+esc(r.from)+'</td><td>'+esc(r.to)+'</td><td>'+esc(r.dep)+'</td><td>'+esc(r.cls)+'</td><td>'+esc(r.berth||'-')+'</td><td>'+r.price+'</td><td>'+r.n+'</td><td class="bl2">'+money(r.sub)+'</td><td>'+esc(r.kind)+'</td><td>'+esc(r.reason||'')+'</td><td>'+esc(r.status)+'</td></tr>');});
 $('txN').textContent=S.rows.reduce((a,r)=>a+r.n,0);$('txA').textContent=money(gridTotal());show('dlgTx');leaveInput();}
function openPw(){['pwOld','pwNew','pwNew2'].forEach(i=>$(i).value='');show('dlgPw');$('pwOld').focus();}
function openDisc(){if(S.sel<0){msg('i','请先选中票批。');return;}show('dlgDisc');$('dcRate').focus();}
function openId(){S.idVerified=false;S.idPax=null;$('idType').innerHTML=ID_TYPES.map(x=>'<option>'+x+'</option>').join('');
 $('idNo').value='';$('idName').value='';$('idName').disabled=false;$('idNation').value='中国';$('idStat').textContent='未核验';$('idLock').hidden=true;
 show('dlgId');$('idNo').focus();}
$('idVerify').onclick=()=>{const r=parseID($('idType').value,$('idNo').value);
 if(!r.ok){beep('err');$('idStat').textContent='核验失败: '+r.msg;return;}
 S.idVerified=true;S.idPax={type:$('idType').value,no:$('idNo').value.trim().toUpperCase(),name:$('idName').value||'旅客',nation:$('idNation').value,kind:r.kind,age:r.age};
 $('idStat').textContent='核验通过 · '+(r.age!=null?r.age+'岁 · ':'')+({孩:'孩票',学:'学生票',成:'成人'})[r.kind]+(r.sex?' · '+r.sex:'');
 if(!$('idName').value)$('idName').value=S.idPax.name;
 $('idName').disabled=true;$('idLock').hidden=false;beep('ok');$('idOk').focus();};
$('idOk').onclick=()=>{if(!S.idVerified){beep('err');msg('i','请先核验证件。');return;}
 hide('dlgId');msg('i','旅客已预采集: '+S.idPax.name+'（'+S.idPax.kind+'）。印票时自动带入。');};
function needTrain(){const t=curTrain();if(!t){msg('i','请先输入车次(F2)。');return null;}return t;}
function addRow(kind,n,extra){const t=curTrain();if(!t)return;const keys=Object.keys(t.seats||{});if(!keys.length)return;
 const cls=t.seats[W.seat]?W.seat:keys[0];
 const unit=priceFor(t,cls,kind);const d=$('f1').value;
 S.rows.push(Object.assign({date:d.slice(4,6)+'/'+d.slice(6,8),train:t.code,from:$('f3').value||t.from,to:$('f4').value||t.to,dep:t.dep,arr:t.arr||'',
  coach:pad((hash(t.code)%8)+1,2),cls:cls,berth:cls.indexOf('卧')>=0?'下':'-',
  price:unit,n:n,sub:r5(unit*n),kind:kind,reason:'',remark:(S.idPax&&S.idPax.no)?'**'+S.idPax.no.slice(-4):'',status:'',pay:null,pax:S.idPax},extra||{}));
 S.sel=S.rows.length-1;resp();render();beep('key');focusGrid();}
function openGroup(){if(!needTrain())return;$('grN').value=20;$('grStand').checked=false;paintGroup();show('dlgGroup');$('grN').focus();$('grN').select();}
function paintGroup(){const t=curTrain();if(!t)return;const n=Math.max(1,+$('grN').value||1);const keys=Object.keys(t.seats||{});const cls=t.seats[W.seat]?W.seat:keys[0];
 const left=t.seats[cls].left;const b=$('grB');b.innerHTML='';
 for(let i=0;i<n;i++){const el=document.createElement('div');el.innerHTML='<span>旅客'+(i+1)+'</span><span class="c2">'+cls+' '+(i<left?pad(i+1,3):'无座')+'</span>';b.appendChild(el);}
 $('grSum').textContent=money(r5(priceFor(t,cls,'全')*n));
 if(n>left&&!$('grStand').checked)$('grSum').textContent+='（余票不足，需勾选无座）';}
$('grN').oninput=paintGroup;$('grStand').onchange=paintGroup;
$('grOk').onclick=()=>{const t=curTrain();const n=Math.max(1,+$('grN').value||1);const keys=Object.keys(t.seats||{});const cls=t.seats[W.seat]?W.seat:keys[0];
 if(n>t.seats[cls].left&&!$('grStand').checked){msg('?','余票不足，是否含无座席位出票?','yn',()=>{$('grStand').checked=true;paintGroup();});return;}
 hide('dlgGroup');addRow('团',n,{reason:'团'});};
function openFree(){if(!needTrain())return;$('frIdType').innerHTML=ID_TYPES.map(x=>'<option>'+x+'</option>').join('');$('frIdNo').value='';show('dlgFree');$('frIdNo').focus();}
$('frOk').onclick=()=>{if(!$('frIdNo').value.trim()){beep('err');msg('i','请输入证件号。');return;}
 hide('dlgFree');addRow('免',1,{reason:$('frType').value,pax:{type:$('frIdType').value,no:$('frIdNo').value.trim(),name:'免票旅客',kind:'免'}});};
function openStudent(){if(!needTrain())return;$('stuNo').value='';$('stuRange').value=($('f3').value||'')+'—'+($('f4').value||'');$('stuStat').textContent='未核验';show('dlgStudent');$('stuNo').focus();}
$('stuVerify').onclick=()=>{if($('stuNo').value.trim().length<6){beep('err');$('stuStat').textContent='学生证号无效';return;}
 $('stuStat').textContent='核验通过 · 优惠区间有效';beep('ok');$('stuOk').focus();};
$('stuOk').onclick=()=>{if($('stuStat').textContent.indexOf('核验通过')!==0){beep('err');msg('i','请先核验学生证。');return;}
 hide('dlgStudent');addRow('学',1,{reason:'学'});};
function openChild(){if(!needTrain())return;$('chAdult').value='';show('dlgChild');$('chAdult').focus();}
$('chOk').onclick=()=>{const h=+$('chHeight').value||0;
 if(h<110||h>150){msg('?','身高'+h+'cm 超出孩票范围，仍按孩票出票?','yn',()=>{hide('dlgChild');addRow('孩',1,{reason:'孩'});});return;}
 hide('dlgChild');addRow('孩',1,{reason:'孩'});};
function upgradeStudent(){const r=S.rows[S.sel];if(!r||r.kind!=='学'){msg('i','请选中一条学生票批。');return;}
 const t=train(r.train);r.kind='全';r.price=priceFor(t,r.cls,'全');r.sub=r5(r.price*r.n);r.reason='补全';render();beep('ok');msg('i','已补全至全价票。');}
$('dcOk').onclick=()=>{const r=S.rows[S.sel];if(!r){hide('dlgDisc');return;}const rate=+$('dcRate').value;
 r.price=r5(r.price*rate);r.sub=r5(r.price*r.n);r.reason=rate<1?('折'+Math.round(rate*100)):'';hide('dlgDisc');render();beep('key');focusGrid();};
function openThrough(kind){if(!needTrain())return;S.thKind=kind||'普客到底';$('thKind').value=S.thKind;
 $('thTo').value=$('f4').value;$('thVia').value='';$('thSum').textContent='—';S.thPrice=0;show('dlgThrough');$('thVia').focus();}
$('thCalc').onclick=()=>{const t=curTrain();const via=$('thVia').value.split(/[,，]/).map(x=>x.trim()).filter(Boolean);
 const keys=Object.keys(t.seats||{});const km=(t.stops&&t.stops.length?t.stops[t.stops.length-1].km:600)+via.length*180;
 const price=r5((t.seats[keys[0]].price)*(1+via.length*.35));
 $('thSum').innerHTML=S.thKind+' · 经由 '+esc(via.join('→')||'直达')+' · 里程 '+km+'km · 票价 <b class="red">'+money(price)+'</b> 元';S.thPrice=price;$('thOk').focus();};
$('thOk').onclick=()=>{if(!S.thPrice){beep('err');msg('i','请先计算经由。');return;}const via=$('thVia').value.trim();
 hide('dlgThrough');const t=curTrain();const cls=Object.keys(t.seats)[0];
 S.rows.push({date:$('f1').value.slice(4,6)+'/'+$('f1').value.slice(6,8),train:t.code,from:$('f3').value||t.from,to:$('thTo').value||t.to,dep:t.dep,arr:t.arr||'',coach:pad((hash(t.code)%8)+1,2),cls:cls,berth:'-',
  price:S.thPrice,n:1,sub:S.thPrice,kind:'通',reason:S.thKind+(via?'·经由':''),remark:'',status:'',pay:null,pax:S.idPax});
 S.sel=S.rows.length-1;S.thPrice=0;render();resp();focusGrid();};
/* ===== 印票：直接出票+本地打印，不再确认 ===== */
async function issueRow(r){const start=await allocNumbers(WID,r.n);const out=[];const ps=[];
 for(let i=0;i<r.n;i++){const t={no:tno(W.prefix,start+i),train:r.train,from:r.from,to:r.to,date:r.date,dep:r.dep,cls:r.cls,price:r.price,kind:r.kind,reason:r.reason||'',status:'正常',ts:Date.now(),pax:r.pax||null,win:WID,clerk:ST0.uidNo};
  out.push(t);ps.push(pushIssued(WID,t));}
 await Promise.all(ps);
 r.status='V';S.printed+=r.n;S.printedAmt=r5(S.printedAmt+r.sub);S.phys+=r.n;
 if(Math.random()<0.06){S.phys-=1;}
 return out;}
async function doPrint(){if(!W)return;if(S.paused){beep('err');msg('i','暂停售票中，无法印票。');return;}
 const rows=S.rows.filter(r=>!r.status);if(!rows.length){msg('i','无待印票批。');return;}
 const t=train(rows[0].train);
 const run=async()=>{S.last=[];
  try{for(const r of rows){
   if(Math.random()<(DB.settings.fault||0)){S.fault={no:W.cur,row:r};openFault();return;}
   const got=await issueRow(r);S.last=S.last.concat(got);}
  }catch(e){writeFail('印票配号',e);return;}
  audit('印票',rows.length+'批');beep('print');resp();render();
  localPrint(W,S.last);
  if(S.mode==='往返票'){const f=$('f3').value;$('f3').value=$('f4').value;$('f4').value=f;}
  $('f2').focus();$('f2').select();};
 if(t&&t.delay){msg('?','列车晚点'+t.delay+'分钟，是否重新出票?','yn',run);return;}
 const now=new Date(),p=(t?t.dep:'00:00').split(':');const depMin=(+p[0])*60+(+p[1]);
 const nowMin=now.getHours()*60+now.getMinutes();
 if(t&&depMin-nowMin>0&&depMin-nowMin<=(DB.settings.warnMin||30)){msg('?','距开车不足'+(DB.settings.warnMin||30)+'分钟，仍要售票?','yn',run);return;}
 await run();}
function doCancel(){const i=S.rows.findIndex(r=>!r.status);if(i<0){msg('i','无待取消票批。');return;}
 const r=S.rows[i];
 allocNumbers(WID,r.n).then(start=>{const ps=[];
  for(let k=0;k<r.n;k++)ps.push(pushVoid(WID,{book:tno(W.prefix,start+k),print:tno(W.prefix,start+k),reason:'正常作废',ts:Date.now(),clerk:ST0.uidNo}));
  return Promise.all(ps);}).then(()=>{S.rows.splice(i,1);S.sel=Math.min(S.sel,S.rows.length-1);resp();render();beep('err');focusGrid();})
 .catch(e=>writeFail('取消配号',e));}
$('btnPrint').onclick=doPrint;$('btnCancel').onclick=doCancel;
$('btnCard').onclick=openPOS;
$('btnSeat').onclick=openSeat;
$('inPay').oninput=e=>{const v=parseFloat(e.target.value||0);$('sChange').textContent=(dispTotal()>0&&v>=dispTotal())?'余款 '+money(v-dispTotal()):'';};
$('inPay').addEventListener('keydown',e=>{if(e.key==='Enter'){const v=parseFloat(e.target.value||0);const due=dispTotal();
 if(due<=0)return;
 if(v>=due){S.rows.forEach(r=>{if(r.status==='V'&&!r.pay)r.pay='cash';});
  msg('i','收款 '+money(v)+' 元，余款 '+money(v-due)+' 元。');}
 else{beep('err');msg('i','收款不足，应收 '+money(due)+' 元。');}}});
$('f2').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){const t=curTrain();
 if(t){if(!$('f3').value)$('f3').value=t.from;if(!$('f4').value)$('f4').value=t.to;$('f5').focus();$('f5').select();}
 else{beep('err');msg('i','车次不存在: '+e.target.value);}}});
$('f5').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){const v=e.target.value.trim();
 if(/^[团免学孩通]$/.test(v)){({团:openGroup,免:openFree,学:openStudent,孩:openChild,通:()=>openThrough('普客到底')})[v]();return;}
 const n=Math.max(1,parseInt(v||'1',10)||1);if(!curTrain()){beep('err');msg('i','请先输入车次。');return;}addRow('全',n);}});
$('f1').addEventListener('keydown',e=>{if(e.key==='Enter')openDate();});
$('f3').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.target.value)openStation('f3');});
$('f4').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.target.value)openStation('f4');});
onEnter('rlSerial',doRoll);onEnter('idNo',()=>$('idVerify').click());onEnter('idName',()=>$('idVerify').click());
onEnter('grN',()=>$('grOk').click());onEnter('frIdNo',()=>$('frOk').click());onEnter('stuNo',()=>$('stuVerify').click());
onEnter('stuRange',()=>$('stuOk').click());onEnter('chAdult',()=>$('chOk').click());onEnter('chHeight',()=>$('chOk').click());
onEnter('dcRate',()=>$('dcOk').click());onEnter('vsId',()=>$('vsSearch').click());onEnter('qoId',()=>$('qoDo').click());
onEnter('thTo',()=>$('thCalc').click());onEnter('thVia',()=>$('thCalc').click());onEnter('auUid',()=>$('auOk').click());
onEnter('auPw',()=>$('auOk').click());onEnter('pwNew2',()=>$('pwDo').click());
['d100','d50','d20','d10','d5','d1','d05','d01','seCheck','seBill','sePay','seWait','seOther'].forEach(id=>onEnter(id,()=>$('seSum').click()));
function openFault(){$('fqNo').textContent=tno(W.prefix,S.fault.no);$('fqFrom').textContent=S.fault.row.from;$('fqTo').textContent=S.fault.row.to;
 beep('err');show('dlgFault');leaveInput();}
async function faultProcess(){const fk=document.querySelector('input[name=fk]:checked').value,fm=document.querySelector('input[name=fm]:checked').value,f=S.fault;
 if(!f){hide('dlgFault');return;}
 const fmText={ok:'票面完好',blur:'票面不清',cut:'切纸错误',white:'印出白版'}[fm];
 if(fk==='not'){S.phys+=1;S.fault=null;hide('dlgFault');msg('i','票未制出: 票号保留，请按 印票[N] 重印。（制票机已拖出一张，注意票号核对）');return;}
 try{
  if(fk==='blank'){const s=await allocNumbers(WID,2);const ps=[];
   for(let i=0;i<2;i++)ps.push(pushVoid(WID,{book:tno(W.prefix,s+i),print:tno(W.prefix,s+i),reason:'拖白作废',ts:Date.now(),clerk:ST0.uidNo}));
   await Promise.all(ps);S.phys+=2;}
  if(fm!=='ok'){const s=await allocNumbers(WID,1);
   await pushVoid(WID,{book:tno(W.prefix,s),print:tno(W.prefix,s),reason:fmText+'作废',ts:Date.now(),clerk:ST0.uidNo});S.phys+=1;}
  S.last=await issueRow(f.row);
 }catch(e){writeFail('故障处理配号',e);return;}
 S.fault=null;hide('dlgFault');render();resp();beep('print');localPrint(W,S.last);}
$('fqDo').onclick=faultProcess;$('fqHelp').onclick=()=>msg('i','H/Z/K 故障情况 · 1-4 票面情况 · J 处理 · F 返回');
function openRoll(){$('rlTitle').textContent=parseInt(W.no,10)+'号窗口更换票卷';const d=new Date();
 $('rlDate').value=d.getFullYear()+'/'+pad(d.getMonth()+1,2)+'/'+pad(d.getDate(),2);$('rlClerk').value=ST0.uidNo;$('rlSerial').value='';show('dlgRoll');$('rlSerial').focus();}
function doRoll(){const v=($('rlSerial').value||'').trim().toUpperCase();if(!/^[A-Z]\d{6}$/.test(v)){beep('err');msg('i','请输入正确的新卷序列号!');return;}
 wSet(Object.assign({},W,{prefix:v[0],cur:parseInt(v.slice(1),10),rollStart:parseInt(v.slice(1),10)})).then(()=>{
  S.phys=parseInt(v.slice(1),10);hide('dlgRoll');render();resp();audit('换卷',v);
  msg('i','换卷成功，新卷首号为'+v+'，张数100张!');
 }).catch(e=>writeFail('换卷写入',e));}
$('rlDo').onclick=doRoll;
$('pwDo').onclick=()=>{const nw=$('pwNew').value;
 if(!nw||nw!==$('pwNew2').value){beep('err');msg('i','新密码为空或两次不一致。');return;}
 const cred=firebase.auth.EmailAuthProvider.credential(ST0.user.email,$('pwOld').value);
 ST0.user.reauthenticateWithCredential(cred).then(()=>ST0.user.updatePassword(nw)).then(()=>{hide('dlgPw');beep('ok');msg('i','密码已变更。');})
 .catch(e=>{beep('err');msg('i',e.code==='auth/wrong-password'?'原密码错误。':e.message);});};
function needAuth(why,cb){S.authCB=cb;$('auWhy').textContent=why;$('auUid').value='';$('auPw').value='';show('dlgAuth');$('auUid').focus();}
$('auOk').onclick=()=>{const no=$('auUid').value.trim(),pw=$('auPw').value;
 if(!no||!pw){beep('err');msg('i','请输入主管工号与密码。');return;}
 const sec=secApp('sup');
 sec.auth().signInWithEmailAndPassword(no+'@trs.sim',pw).then(async cred=>{
  const snap=await sec.database().ref('trs/clerks/'+cred.user.uid).once('value');const v=snap.val()||{};
  await sec.auth().signOut().catch(()=>{});
  if(v.role!=='admin'||v.status!=='approved'){beep('err');msg('i','该工号无主管权限。');return;}
  hide('dlgAuth');const cb=S.authCB;S.authCB=null;beep('ok');audit('主管授权',no);cb&&cb();
 }).catch(()=>{beep('err');msg('i','主管工号或密码错误。');});};
function openVisa(kind){S.vsKind=kind||'始发';$('vsKind').textContent=S.vsKind;
 $('vsId').value='';$('vsB').innerHTML='';$('vsTarget').textContent=$('f2').value||'—';$('vsNote').textContent='';S.vsSel=-1;S.vsList=[];
 show('dlgVisa');$('vsId').focus();}
function searchOrders(idVal){const out=[];for(const wid in DB.issued)Object.keys(DB.issued[wid]).forEach(k=>{
 const t=Object.assign({id:k,winId:wid},DB.issued[wid][k]);if(t.pax&&t.pax.no===idVal)out.push(t);});return out;}
$('vsSearch').onclick=()=>{const id=$('vsId').value.trim().toUpperCase();const list=searchOrders(id);const b=$('vsB');b.innerHTML='';S.vsSel=-1;S.vsList=list;
 list.forEach((t,i)=>{const tr=document.createElement('tr');
  tr.innerHTML='<td>'+(i+1)+'</td><td class="rn">'+t.no+'</td><td>'+t.date+'</td><td>'+t.train+'</td><td>'+esc(t.from)+'→'+esc(t.to)+'</td><td>'+t.cls+'</td><td class="bl2">'+money(t.price)+'</td><td>'+t.status+'</td>';
  tr.onclick=()=>{S.vsSel=i;Array.prototype.forEach.call(b.children,x=>x.classList.remove('sel'));tr.classList.add('sel');$('vsDo').focus();};b.appendChild(tr);});
 $('vsNote').textContent=list.length?('['+S.vsKind+'] 选中后按 改签[J]'):'未检索到该证件下的车票。';
 if(list.length){S.vsSel=0;b.firstChild.classList.add('sel');$('vsDo').focus();}else leaveInput();};
$('vsDo').onclick=()=>{if(S.vsSel<0){msg('i','请先选中一条原票。');return;}
 const old=S.vsList[S.vsSel],t=curTrain();if(!t){msg('i','请先在 F2 输入改签目标车次。');return;}
 if(old.status!=='正常'){msg('i','该票已'+old.status+'，不可改签。');return;}
 const exec=()=>{const now=new Date(),p=old.dep.split(':');const passed=now.getHours()*60+now.getMinutes()>(+p[0])*60+(+p[1]);
  const run=async()=>{try{
   await R('issued/'+old.winId+'/'+old.id+'/status').set('已签');
   await pushVoid(old.winId,{book:old.no,print:old.no,reason:'改签作废',ts:Date.now(),clerk:ST0.uidNo});
   const keys=Object.keys(t.seats);const cls=t.seats[W.seat]?W.seat:keys[0];const price=priceFor(t,cls,old.kind||'全');
   const got=await issueRow({train:t.code,from:t.from,to:t.to,date:$('f1').value.slice(4,6)+'/'+$('f1').value.slice(6,8),dep:t.dep,arr:t.arr||'',coach:pad((hash(t.code)%8)+1,2),cls:cls,price:price,n:1,kind:old.kind||'全',reason:'签'+S.vsKind,pax:old.pax,status:'',remark:''});
   S.last=got;hide('dlgVisa');render();resp();beep('print');localPrint(W,got);audit('改签',old.no+'→'+got[0].no);
  }catch(e){writeFail('改签写入',e);}};
  if(passed){needAuth('发车超时改签需主管授权',run);return;}
  const depMin=(+p[0])*60+(+p[1]),nowMin=now.getHours()*60+now.getMinutes();
  if(depMin-nowMin>0&&depMin-nowMin<=(DB.settings.warnMin||30)){msg('?','原票临近发车，确认改签?','yn',run);return;}
  run();};
 const ot=train(old.train);if(ot&&ot.delay){msg('?','原车次晚点'+ot.delay+'分钟，是否重新出票?','yn',exec);return;}exec();};
function openIssued(){const b=$('qiBody');b.innerHTML='';const list=issuedOf(WID);
 list.forEach((t,i)=>b.insertAdjacentHTML('beforeend','<tr><td>'+(i+1)+'</td><td class="rn">'+t.no+'</td><td>'+t.train+'</td><td>'+t.kind+'</td><td class="bl2">'+t.status+'</td><td class="bl2">'+money(t.price)+'</td></tr>'));
 $('qiN').textContent=list.length;$('qiA').textContent=money(list.reduce((a,t)=>a+t.price,0));show('qryI');leaveInput();}
function openVoidList(){const b=$('qvBody');b.innerHTML='';const list=voidsOf(WID);
 list.forEach((t,i)=>b.insertAdjacentHTML('beforeend','<tr><td>'+(i+1)+'</td><td class="rn">'+t.book+'</td><td class="bl2">'+t.print+'</td><td class="bl2">'+esc(t.reason)+'</td></tr>'));
 $('qvN').textContent=list.length;show('qryV');leaveInput();}
function openSets(){const b=$('qsBody');b.innerHTML='';
 setsOf(WID).forEach(s=>b.insertAdjacentHTML('beforeend','<tr><td>'+s.date+'</td><td class="rn">'+s.start+'</td><td class="rn">'+s.end+'</td><td class="bl2">'+money(s.cash)+'</td><td class="bl2">'+money(s.non)+'</td><td class="bl2">'+money(s.total)+'</td></tr>'));
 show('qryS');leaveInput();}
$('qoDo').onclick=()=>{const list=searchOrders($('qoId').value.trim().toUpperCase());const b=$('qoB');b.innerHTML='';
 list.forEach((t,i)=>b.insertAdjacentHTML('beforeend','<tr><td>'+(i+1)+'</td><td class="rn">'+t.no+'</td><td>'+t.date+'</td><td>'+t.train+'</td><td>'+esc(t.from)+'→'+esc(t.to)+'</td><td>'+t.cls+'</td><td class="bl2">'+money(t.price)+'</td><td>'+t.status+'</td><td>'+esc((DB.windows[t.winId]||{}).no||'')+'</td></tr>'));
 if(!list.length)b.innerHTML='<tr><td colspan="9">未检索到记录</td></tr>';leaveInput();};
/* 交班 */
function openSettle(forced){S.forced=forced;$('seBack').disabled=forced;
 $('seDate').textContent=ymd(new Date());$('seOffice').textContent=ST().office||'';$('seWin').textContent=W.no;$('seOp').textContent=ST0.uidNo;
 $('seStart').textContent=tno(W.prefix,W.rollStart);$('seEnd').textContent=tno(W.prefix,W.cur-1);$('seNon').value=money(S.nonCash);
 ['d100','d50','d20','d10','d5','d1','d05','d01'].forEach(id=>$(id).value=0);
 ['seCheck','seBill','sePay','seWait','seOther'].forEach(id=>$(id).value='0.00');settleCalc();show('dlgSettle');leaveInput();}
function settleCalc(){const d=id=>parseFloat($(id).value||0)||0;
 const cash=d('d100')*100+d('d50')*50+d('d20')*20+d('d10')*10+d('d5')*5+d('d1')*1+d('d05')*.5+d('d01')*.1;
 const total=cash+S.nonCash+d('seCheck')+d('seBill')+d('sePay')+d('seWait')+d('seOther');
 $('seCash').textContent=money(cash);$('seTotal').textContent=money(total);return total;}
document.querySelectorAll('#dlgSettle input').forEach(i=>i.addEventListener('input',settleCalc));
$('seSum').onclick=()=>{const t=settleCalc();resp();msg('i','汇总完成: 现金 '+$('seCash').textContent+' · 实收款总计 '+money(t));};
$('seHand').onclick=()=>{const total=settleCalc(),target=S.printedAmt;
 if(Math.abs(total-target)>0.005){beep('err');msg('i','实收款总计与已制票款不符，请核对!');return;}
 msg('?','确认进行结账操作吗?','yn',()=>{
  pushSet(WID,{date:ymd(new Date()),start:tno(W.prefix,W.rollStart),end:tno(W.prefix,W.cur-1),cash:parseFloat($('seCash').textContent),non:S.nonCash,total:total,clerk:ST0.uidNo,ts:Date.now()}).catch(e=>writeFail('结账记录',e));
  audit('交班',W.no+' '+money(total));
  const ns=W.shift==='白班'?'夜班':'白班';
  S.printed=0;S.printedAmt=0;S.rows=[];S.sel=-1;S.nonCash=0;S.last=[];S.phys=W.cur;
  W.shift=ns;W.rollStart=W.cur;render();hide('dlgSettle');resp();beep('ding');focusGrid();
  wSet(Object.assign({},W,{})).catch(e=>writeFail('交班写入',e));
  msg('i','交班成功! 始票号 '+tno(W.prefix,W.rollStart)+' · 止票号 '+tno(W.prefix,W.cur-1));});};
async function openPrint(){if(!S.last.length){msg('i','本班暂无已制票，先印票[N]。');return;}
 await ensureFonts();const box=$('pvBox');box.innerHTML='';
 S.last.forEach(t=>{const holder=document.createElement('div');holder.style.width=(DB.design.w*MM*1.5)+'px';holder.style.height=(DB.design.h*MM*1.5)+'px';
  const wrap=document.createElement('div');wrap.style.transform='scale(1.5)';wrap.style.transformOrigin='top left';
  wrap.appendChild(ticketNode(W,t,false));holder.appendChild(wrap);box.appendChild(holder);});
 show('dlgPrint');leaveInput();}
$('pvDo').onclick=()=>{hide('dlgPrint');localPrint(W,S.last);focusGrid();};
const setRadio=(n,v)=>{const el=document.querySelector('input[name='+n+'][value='+v+']');if(el)el.checked=true;};
document.addEventListener('keydown',e=>{
 if(e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key==='4'){e.preventDefault();if(ctx()==='main')openPOS();return;}
 if(['F1','F2','F3','F4','F5'].includes(e.key)&&ctx()==='main'){e.preventDefault();$('f'+e.key[1]).focus();return;}
 const c=ctx(),k=e.key.toLowerCase();
 if(c==='msgbox'){if(e.key==='Enter'||k==='y')$('mbBtns').firstChild.click();
  if(S.mbMode==='yn'&&k==='n')$('mbBtns').lastChild.click();if(S.mbMode==='ok'&&e.key==='Escape')hide('msgbox');return;}
 if(c==='menu'){
  const code=comboOf(e);
  let it=MENUS[S.menu].find(x=>x!=='-'&&x[3]&&x[3].toUpperCase().replace(/\s/g,'')===code.toUpperCase().replace(/\s/g,''));
  if(!it&&!e.ctrlKey&&!e.altKey&&!e.shiftKey)it=MENUS[S.menu].find(x=>x!=='-'&&x[1].toLowerCase()===k);
  if(it){e.preventDefault();closeMenu();it[2]&&it[2]();}else if(e.key==='Escape')closeMenu();return;}
 if(c==='dlgShift'){if(k==='2')setRadio('sh','夜班');if(k==='3')setRadio('sh','白班');
  if(k==='q'||e.key==='Enter')$('shOk').click();paintShiftDates();return;}
 if(c==='dlgDate'){if(e.key==='ArrowDown'){S.dtSel=Math.min(S.dtSel+1,$('dtB').children.length-1);paintDateSel();e.preventDefault();}
  if(e.key==='ArrowUp'){S.dtSel=Math.max(0,S.dtSel-1);paintDateSel();e.preventDefault();}
  if(k==='q'||e.key==='Enter')$('dtOk').click();if(k==='f'||e.key==='Escape')hide('dlgDate');return;}
 if(c==='dlgStation'){if(e.key==='ArrowDown'){S.stSel++;paintStations();e.preventDefault();}
  if(e.key==='ArrowUp'){S.stSel=Math.max(0,S.stSel-1);paintStations();e.preventDefault();}
  if(e.key==='Enter'){const el=$('stB').children[S.stSel];if(el)el.ondblclick();}
  if(k==='f'||e.key==='Escape'){hide('dlgStation');focusGrid();}return;}
 if(c==='dlgSeat'){if(k==='q'||e.key==='Enter')$('seOk').click();if(k==='f'||e.key==='Escape')hide('dlgSeat');return;}
 if(c==='dlgAvail'){if(k==='r'){$('avDate').value=$('f1').value;}
  if(k==='f'||e.key==='Escape'){hide('dlgAvail');focusGrid();}
  if(e.key==='Enter'&&S.avSel>=0){const tr=$('avB').children[S.avSel];if(tr)tr.ondblclick();}return;}
 if(c==='dlgTx'){if(k==='f'||e.key==='Escape'){hide('dlgTx');focusGrid();}return;}
 if(c==='dlgNo'){if(k==='b')$('noReprint').click();if(k==='k')$('noBlank').click();if(k==='f'||e.key==='Escape')hide('dlgNo');return;}
 if(c==='dlgVoid'){if('1234'.includes(k))setRadio('vm',['ok','blur','cut','white'][+k-1]);
  if(k==='z')$('voDo').click();if(k==='f'||e.key==='Escape')hide('dlgVoid');if(k==='b')$('voHelp').click();return;}
 if(c==='dlgPOS'){if(e.key==='Enter'&&!$('posOk').disabled)$('posOk').click();if(k==='f'||e.key==='Escape')hide('dlgPOS');return;}
 if(c==='dlgTime'||c==='qryI'||c==='qryV'||c==='qryS'){if(k==='f'||e.key==='Escape'){hide(c);focusGrid();}return;}
 if(c==='qryO'){if(k==='h')$('qoDo').click();if(k==='f'||e.key==='Escape'){hide('qryO');focusGrid();}return;}
 if(c==='dlgId'){if(k==='h')$('idVerify').click();if(k==='q')$('idOk').click();if(k==='f'||e.key==='Escape')hide('dlgId');return;}
 if(c==='dlgGroup'){if(k==='q')$('grOk').click();if(k==='f'||e.key==='Escape')hide('dlgGroup');return;}
 if(c==='dlgFree'){if(k==='q')$('frOk').click();if(k==='f'||e.key==='Escape')hide('dlgFree');return;}
 if(c==='dlgStudent'){if(k==='h')$('stuVerify').click();if(k==='q')$('stuOk').click();if(k==='f'||e.key==='Escape')hide('dlgStudent');return;}
 if(c==='dlgChild'){if(k==='q')$('chOk').click();if(k==='f'||e.key==='Escape')hide('dlgChild');return;}
 if(c==='dlgDisc'){if(k==='q')$('dcOk').click();if(k==='f'||e.key==='Escape')hide('dlgDisc');return;}
 if(c==='dlgVisa'){if(k==='h')$('vsSearch').click();if(k==='j')$('vsDo').click();if(k==='f'||e.key==='Escape')hide('dlgVisa');return;}
 if(c==='dlgThrough'){if(k==='h')$('thCalc').click();if(k==='q')$('thOk').click();if(k==='f'||e.key==='Escape')hide('dlgThrough');return;}
 if(c==='dlgAuth'){if(k==='q')$('auOk').click();if(k==='f'||e.key==='Escape')hide('dlgAuth');return;}
 if(c==='dlgPrint'){if(k==='p')$('pvDo').click();if(k==='f'||e.key==='Escape'){hide('dlgPrint');focusGrid();}return;}
 if(c==='dlgPw'){if(k==='q')$('pwDo').click();if(k==='f'||e.key==='Escape')hide('dlgPw');return;}
 if(c==='dlgRoll'){if(k==='h')doRoll();if(k==='f'||e.key==='Escape')hide('dlgRoll');if(k==='s')$('rlSerial').focus();return;}
 if(c==='dlgFault'){if(k==='h')setRadio('fk','printed');if(k==='z')setRadio('fk','not');if(k==='k')setRadio('fk','blank');
  if('1234'.includes(k))setRadio('fm',['ok','blur','cut','white'][+k-1]);
  if(k==='j')faultProcess();if(k==='f'||e.key==='Escape')hide('dlgFault');if(k==='b')$('fqHelp').click();return;}
 if(c==='dlgSettle'){if(k==='z')$('d100').focus();if(k==='h')$('seSum').click();if(k==='j')$('seHand').click();
  if((k==='f'||e.key==='Escape')&&!S.forced){hide('dlgSettle');focusGrid();}return;}
 if(c==='main'){
  const code=comboOf(e);
  for(const mk in MENUS){const it=MENUS[mk].find(x=>x!=='-'&&x[3]&&x[3].toUpperCase().replace(/\s/g,'')===code.toUpperCase().replace(/\s/g,''));
   if(it){e.preventDefault();it[2]&&it[2]();return;}}
  const mkey={g:'sale',a:'aux',v:'make',l:'proc',u:'query',x:'shift',b:'help'}[k];
  if(mkey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey){openMenu(mkey);return;}
  if(e.ctrlKey||e.altKey||e.shiftKey)return;
  if(k==='n')doPrint();if(k==='e')doCancel();if(k==='r')openSeat();if(k==='p')openPrint();}});
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{hide(b.dataset.close);focusGrid();});
$('snd').onclick=()=>setMuted(!muted);setMuted(muted);
function accDate(shift){const d=new Date();if(shift==='夜班')d.setDate(d.getDate()+1);return d.getFullYear()+'/'+pad(d.getMonth()+1,2)+'/'+pad(d.getDate(),2);}
function paintShiftDates(){$('shAcc').textContent=accDate(document.querySelector('#dlgShift input[name=sh]:checked').value);
 $('shWork').textContent=ymd(new Date()).replace(/(\d{4})(\d{2})(\d{2})/,'$1/$2/$3');}
document.querySelectorAll('#dlgShift input[name=sh]').forEach(r=>r.onchange=paintShiftDates);
function openShift(){if(!W)return;paintShiftDates();setRadio('sh',W.shift||'白班');paintShiftDates();show('dlgShift');leaveInput();}
$('shOk').onclick=()=>{if(!W)return;const v=document.querySelector('#dlgShift input[name=sh]:checked').value;
 W.shift=v;sessionStorage.setItem('trs.shift.'+WID,ymd(new Date()));sessionStorage.removeItem('trs.shiftVal');
 hide('dlgShift');render();resp();beep('ok');focusGrid();
 wSet(Object.assign({},W,{shift:v})).then(()=>audit('开班',v)).catch(e=>writeFail('班次写入',e));};
$('f1').value=ymd(new Date());
setInterval(()=>{const d=new Date();$('clock').textContent=ymd(d)+' '+hm(d)+':'+pad(d.getSeconds(),2);
 if(!$('dlgShift').hidden)$('shNow').textContent=hm(d)+':'+pad(d.getSeconds(),2);
 if(W&&S.ready){R('windows/'+WID+'/hb').set(Date.now()).catch(()=>{});
  const end=W.shift==='白班'?(W.dayEnd||'16:00'):(W.nightEnd||'00:00');
  if(hm(d)===end&&S.forcedDone!==end&&ctx()==='main'){S.forcedDone=end;msg('i','结账时间已到，请结账交班!','ok',()=>openSettle(true));}}},1000);
kbInit();render();resp();ensureStationData();
}
