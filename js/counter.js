/* 售票终端 · 车站/窗口/班次 由工号决定 · 本地打印 */
const SESS=sess();
if(!SESS){location.href='index.html';}
const W=win(SESS.winId)||DB.windows[0];
const ST=station(W.stationId)||DB.stations[0];
const S={rows:[],sel:-1,printed:0,printedAmt:0,nonCash:0,payCard:false,paused:false,fault:null,
 forced:false,forcedDone:'',last:[],mode:'普通客票',qaSel:-1};
const resp=()=>{$('sResp').textContent=(DB.settings.respMin+Math.floor(Math.random()*(DB.settings.respMax-DB.settings.respMin)))+'毫秒';};
const show=id=>{$(id).hidden=false;};const hide=id=>{$(id).hidden=true;};
const gridTotal=()=>S.rows.reduce((a,r)=>a+r.sub,0);
function render(){
 $('tbText').textContent=ST.name+'站 '+W.no+'号窗口 现在发售'+S.mode+' 公用 '+W.shift+(S.paused?' · 暂停售票':'');
 const tb=$('gtbody');tb.innerHTML='';
 S.rows.forEach((r,i)=>{const tr=document.createElement('tr');if(i===S.sel)tr.className='sel';
  tr.innerHTML='<td>'+(i+1)+'</td><td>'+(i+1)+'</td><td>'+esc(r.date)+'</td><td>'+esc(r.train)+'</td><td>'+esc(r.from)+'</td><td>'+esc(r.to)+'</td><td>'+esc(r.dep)+'</td><td>'+esc(r.cls)+'</td><td>-</td><td>'+r.price+'</td><td>'+r.n+'</td><td class="num">'+money(r.sub)+'</td><td>'+esc(r.kind)+'</td><td>'+esc(r.reason||'')+'</td><td>'+esc(r.status)+'</td>';
  tr.onclick=()=>{S.sel=i;render();};tb.appendChild(tr);});
 const tn=S.rows.reduce((a,r)=>a+r.n,0);
 $('sPrN').textContent=S.printed;$('sPrA').textContent=money(S.printedAmt);
 $('sToN').textContent=tn;$('sToA').textContent=money(gridTotal());
 $('sDue').textContent=gridTotal()?money(gridTotal()):'';
 $('sNext').textContent=tno(W.prefix,W.cur);$('btnSeat').textContent=W.seat+'[R]';}
/* 提示框 */
let mbMode='ok';
function msg(icon,text,mode='ok',cb=null){$('mbIcon').textContent=icon==='?'?'?':'ⓘ';$('mbText').textContent=text;
 mbMode=mode;const bb=$('mbBtns');bb.innerHTML='';
 const mk=(l,fn)=>{const b=document.createElement('button');b.textContent=l;b.onclick=()=>{hide('msgbox');fn&&fn();};bb.appendChild(b);};
 if(mode==='ok')mk('确定',cb);else{mk('是[Y]',cb);mk('否[N]',null);}
 beep(icon==='?'?'key':'ok');show('msgbox');}
$('mbX').onclick=()=>hide('msgbox');
/* 菜单 */
let menuKey=null;
const MENUS={
 sale:[['售普通票','S',()=>setMode('普通客票')],['售往返票','Y',()=>setMode('往返票')],['查看制票机票号','K',openNo]],
 aux:[['更换票卷','H',openRoll],['密码变更','P',()=>{['pwOld','pwNew','pwNew2'].forEach(i=>$(i).value='');show('dlgPw');$('pwOld').focus();}],['日期输入','Q',()=>{$('f1').focus();$('f1').select();}],['票面设计(管理)','D',()=>{if(SESS.role==='admin')location.href='admin.html#design';else msg('i','仅管理员可进入票面设计。');}]],
 make:[['印票','N',doPrint],['票面预览','P',openPrint],['打印上一批','D',()=>{if(S.last.length)localPrint(W,S.last);else msg('i','本班暂无已制票。');}],['取消票批','E',doCancel]],
 proc:[['制票故障处理','F',()=>S.fault?openFault():msg('i','当前无未处理的制票故障。')]],
 query:[['始发票查询','1',openIssued],['废票查询','2',openVoid],['本班结账记录','3',openSets],['到站余票查询','X',openAvail]],
 shift:[['暂停售票','Z',togglePause],['结账退出','I',()=>openSettle(false)],['不结账退出','O',noSettle]],
 help:[['热键说明','B',()=>msg('i','F1-F5 焦点 · N 印票 · E 取消 · R 席别 · P 预览 · Ctrl+4 刷卡 · G/A/V/L/U/X/B 菜单 · 对话框内见括号热键')],['关于','A',()=>msg('i',DB.settings.systemName+' · 终端 v2.0 · 罗马字 Arial / 汉字 宋体 · 本地打印')]]};
function setMode(m){S.mode=m;render();beep('key');
 if(m==='往返票')msg('i','欢迎使用"往返票"售票功能：首批印票后自动调换发/到站。');}
function openMenu(key,anchor){closeMenu();menuKey=key;const p=$('menuPop');p.innerHTML='';
 MENUS[key].forEach(it=>{const d=document.createElement('div');
  d.innerHTML='<span>'+esc(it[0])+'</span><span class="hk">['+it[1]+']</span>';
  d.onclick=()=>{closeMenu();it[2]&&it[2]();};p.appendChild(d);});
 const r=(anchor||document.querySelector('.mi[data-m='+key+']')).getBoundingClientRect();
 p.style.left=Math.min(r.left,innerWidth-210)+'px';p.style.top=r.bottom+'px';show('menuPop');}
function closeMenu(){menuKey=null;hide('menuPop');}
document.querySelectorAll('.mi').forEach(m=>m.onclick=e=>{const k=m.dataset.m;menuKey===k?closeMenu():openMenu(k,m);e.stopPropagation();});
document.addEventListener('click',e=>{if(!e.target.closest('#menuPop')&&!e.target.closest('.mi'))closeMenu();});
function togglePause(){S.paused=!S.paused;render();resp();beep('key');}
function noSettle(){msg('?','不结账退出将丢失本班统计，确认退出?','yn',()=>{beep('err');logout();});}
$('tbExit').onclick=noSettle;
function openNo(){$('noVal').textContent=tno(W.prefix,W.cur);show('dlgNo');}
/* 售票 */
function addRow(){const t=DB.trains.find(x=>x.code===($('f2').value||'').trim().toUpperCase());
 if(!t){beep('err');msg('i','车次不存在: '+$('f2').value);return;}
 const n=Math.max(1,parseInt($('f5').value||'1',10)||1);
 const d=$('f1').value,mmdd=d?d.slice(4,6)+'/'+d.slice(6,8):'--/--';
 S.rows.push({date:mmdd,train:t.code,from:$('f3').value||t.from,to:$('f4').value||t.to,dep:t.dep,cls:t.cls,price:t.price,n,sub:t.price*n,kind:'全',reason:'',status:''});
 S.sel=S.rows.length-1;resp();render();beep('key');}
$('f2').addEventListener('keydown',e=>{if(e.key==='Enter'){const t=DB.trains.find(x=>x.code===e.target.value.trim().toUpperCase());
 if(t){if(!$('f3').value)$('f3').value=t.from;if(!$('f4').value)$('f4').value=t.to;$('f5').focus();}
 else{beep('err');msg('i','车次不存在: '+e.target.value);}}});
$('f5').addEventListener('keydown',e=>{if(e.key==='Enter')addRow();});
$('inPay').addEventListener('input',e=>{const v=parseFloat(e.target.value||0);
 $('sChange').textContent=(gridTotal()>0&&v>=gridTotal())?'余款 '+money(v-gridTotal()):'';});
$('inPay').addEventListener('keydown',e=>{if(e.key==='Enter'){const v=parseFloat(e.target.value||0);
 if(gridTotal()<=0)return;
 if(v>=gridTotal())msg('i','收款 '+money(v)+' 元，余款 '+money(v-gridTotal())+' 元。');
 else{beep('err');msg('i','收款不足，应收 '+money(gridTotal())+' 元。');}}});
function issueRow(r){const out=[];for(let i=0;i<r.n;i++){
 const t={no:tno(W.prefix,W.cur),train:r.train,from:r.from,to:r.to,date:r.date,dep:r.dep,cls:r.cls,price:r.price,kind:r.kind,status:'正常',ts:Date.now()};
 W.issued.push(t);out.push(t);W.cur++;}
 r.status='V';S.printed+=r.n;S.printedAmt+=r.sub;
 if(S.payCard){S.nonCash+=r.sub;S.payCard=false;}
 return out;}
function afterPrint(){
 if(S.mode==='往返票'){const f=$('f3').value,t=$('f4').value;$('f3').value=t;$('f4').value=f;$('f1').focus();$('f1').select();}}
function doPrint(){if(S.paused){beep('err');msg('i','暂停售票中，无法印票。');return;}
 const rows=S.rows.filter(r=>!r.status);
 if(!rows.length){msg('i','无待印票批。');return;}
 S.last=[];
 for(const r of rows){if(Math.random()<DB.settings.fault){S.fault={no:W.cur,row:r};save();openFault();return;}
  S.last.push(...issueRow(r));}
 save();beep('print');resp();render();afterPrint();openPrint();}
function doCancel(){const i=S.rows.findIndex(r=>!r.status);
 if(i<0){msg('i','无待取消票批。');return;}
 const r=S.rows[i];
 for(let k=0;k<r.n;k++){W.voids.push({book:tno(W.prefix,W.cur),print:tno(W.prefix,W.cur),reason:'正常作废',ts:Date.now()});W.cur++;}
 S.rows.splice(i,1);S.sel=Math.min(S.sel,S.rows.length-1);save();resp();render();beep('err');}
function doCard(){S.payCard=!S.payCard;msg('i','本批收款方式: '+(S.payCard?'刷卡(非现金)':'现金'));}
$('btnPrint').onclick=doPrint;$('btnCancel').onclick=doCancel;$('btnCard').onclick=doCard;
$('btnSeat').onclick=()=>{const c=['硬座','硬卧','软座','商务','二等座','一等座'];W.seat=c[(c.indexOf(W.seat)+1)%c.length];save();render();beep('key');};
/* 故障 */
function openFault(){$('fqNo').textContent=tno(W.prefix,S.fault.no);$('fqFrom').textContent=S.fault.row.from;$('fqTo').textContent=S.fault.row.to;beep('err');show('dlgFault');}
function faultProcess(){const fk=document.querySelector('input[name=fk]:checked').value;
 const fm=document.querySelector('input[name=fm]:checked').value;const f=S.fault;
 if(!f){hide('dlgFault');return;}
 const fmText={ok:'票面完好',blur:'票面不清',cut:'切纸错误',white:'印出白版'}[fm];
 if(fk==='not'){S.fault=null;hide('dlgFault');msg('i','票未制出: 票号保留，请按 印票[N] 重印。');return;}
 if(fk==='blank')for(let i=0;i<2;i++){W.voids.push({book:tno(W.prefix,W.cur),print:tno(W.prefix,W.cur),reason:'拖白作废',ts:Date.now()});W.cur++;}
 if(fm!=='ok'){W.voids.push({book:tno(W.prefix,W.cur),print:tno(W.prefix,W.cur),reason:fmText+'作废',ts:Date.now()});W.cur++;}
 S.last=issueRow(f.row);S.fault=null;hide('dlgFault');save();render();resp();beep('print');afterPrint();
 msg('i','故障处理完成，票批已正常制出。',()=>{});openPrint();}
$('fqDo').onclick=faultProcess;
$('fqHelp').onclick=()=>msg('i','热键: H/Z/K 故障情况 · 1-4 票面情况 · J 处理 · F 返回');
/* 换卷 */
function openRoll(){$('rlTitle').textContent=parseInt(W.no,10)+'号窗口更换票卷';
 const d=new Date();$('rlDate').value=d.getFullYear()+'/'+pad(d.getMonth()+1,2)+'/'+pad(d.getDate(),2);
 $('rlClerk').value=SESS.uid;$('rlSerial').value='';show('dlgRoll');$('rlSerial').focus();}
function doRoll(){const v=($('rlSerial').value||'').trim().toUpperCase();
 if(!/^[A-Z]\d{6}$/.test(v)){beep('err');msg('i','请输入正确的新卷序列号!');return;}
 W.prefix=v[0];W.cur=parseInt(v.slice(1),10);W.rollStart=W.cur;save();hide('dlgRoll');render();resp();
 msg('i','换卷成功，新卷首号为'+v+'，张数100张!');}
$('rlDo').onclick=doRoll;
/* 密码变更 */
$('pwDo').onclick=()=>{const u=user(SESS.uid);
 if($('pwOld').value!==u.pw){beep('err');msg('i','原密码错误。');return;}
 if(!$('pwNew').value||$('pwNew').value!==$('pwNew2').value){beep('err');msg('i','新密码为空或两次不一致。');return;}
 u.pw=$('pwNew').value;save();hide('dlgPw');beep('ok');msg('i','密码已变更。');};
/* 交班 */
function openSettle(forced){S.forced=forced;$('seBack').disabled=forced;
 $('seDate').textContent=ymd(new Date());$('seOffice').textContent=ST.office;$('seWin').textContent=W.no;
 $('seOp').textContent=SESS.uid;$('seStart').textContent=tno(W.prefix,W.rollStart);$('seEnd').textContent=tno(W.prefix,W.cur-1);
 $('seNon').value=money(S.nonCash);
 ['d100','d50','d20','d10','d5','d1','d05','d01'].forEach(id=>$(id).value=0);
 ['seCheck','seBill','sePay','seWait','seOther'].forEach(id=>$(id).value='0.00');
 settleCalc();show('dlgSettle');}
function settleCalc(){const d=id=>parseFloat($(id).value||0)||0;
 const cash=d('d100')*100+d('d50')*50+d('d20')*20+d('d10')*10+d('d5')*5+d('d1')*1+d('d05')*0.5+d('d01')*0.1;
 const extra=d('seCheck')+d('seBill')+d('sePay')+d('seWait')+d('seOther');
 const total=cash+S.nonCash+extra;
 $('seCash').textContent=money(cash);$('seTotal').textContent=money(total);return total;}
document.querySelectorAll('#dlgSettle input').forEach(i=>i.addEventListener('input',settleCalc));
$('seSum').onclick=()=>{const t=settleCalc();resp();msg('i','汇总完成: 现金 '+$('seCash').textContent+' · 实收款总计 '+money(t));};
$('seHand').onclick=()=>{const total=settleCalc(),target=gridTotal();
 if(Math.abs(total-target)>0.005){beep('err');msg('i','实收款总计与应收不符，请核对!');return;}
 msg('?','确认进行结账操作吗?','yn',()=>{
  W.sets.push({date:ymd(new Date()),start:tno(W.prefix,W.rollStart),end:tno(W.prefix,W.cur-1),cash:parseFloat($('seCash').textContent),non:S.nonCash,total,clerk:SESS.uid,ts:Date.now()});
  S.printed=0;S.printedAmt=0;S.rows=[];S.sel=-1;S.nonCash=0;S.last=[];
  W.rollStart=W.cur;W.shift=W.shift==='白班'?'夜班':'白班';save();hide('dlgSettle');render();resp();beep('ding');
  msg('i','交班成功! 始票号 '+tno(W.prefix,W.rollStart)+' · 止票号 '+tno(W.prefix,W.cur-1));});};
/* 查询 */
function openIssued(){const b=$('qiBody');b.innerHTML='';
 W.issued.forEach((t,i)=>b.insertAdjacentHTML('beforeend','<tr><td>'+(i+1)+'</td><td class="rn">'+t.no+'</td><td class="bl2">'+t.status+'</td><td class="bl2">'+money(t.price)+'</td></tr>'));
 $('qiN').textContent=W.issued.length;$('qiA').textContent=money(W.issued.reduce((a,t)=>a+t.price,0));show('qryI');}
function openVoid(){const b=$('qvBody');b.innerHTML='';
 W.voids.forEach((t,i)=>b.insertAdjacentHTML('beforeend','<tr><td>'+(i+1)+'</td><td class="rn">'+t.book+'</td><td class="bl2">'+t.print+'</td><td class="bl2">'+esc(t.reason)+'</td></tr>'));
 $('qvN').textContent=W.voids.length;show('qryV');}
function openSets(){const b=$('qsBody');b.innerHTML='';
 W.sets.forEach(s=>b.insertAdjacentHTML('beforeend','<tr><td>'+s.date+'</td><td class="rn">'+s.start+'</td><td class="rn">'+s.end+'</td><td class="bl2">'+money(s.cash)+'</td><td class="bl2">'+money(s.non)+'</td><td class="bl2">'+money(s.total)+'</td></tr>'));
 show('qryS');}
function openAvail(){const b=$('qaBody');b.innerHTML='';S.qaSel=-1;
 const f=$('f3').value,t=$('f4').value;
 const list=DB.trains.filter(x=>(!f||x.from===f)&&(!t||x.to===t));
 list.forEach((x,i)=>{let v=0;for(const c of x.code+$('f1').value)v=(v*31+c.charCodeAt(0))>>>0;
  const left=v%120;const tr=document.createElement('tr');
  tr.innerHTML='<td>'+(i+1)+'</td><td>'+esc(x.code)+'</td><td>'+esc(x.from)+'</td><td>'+esc(x.to)+'</td><td>'+esc(x.dep)+'</td><td>'+esc(x.cls)+'</td><td class="bl2">'+left+'</td><td>'+(x.from===ST.name?'始':'过')+'</td>';
  tr.onclick=()=>{S.qaSel=i;b.querySelectorAll('tr').forEach(r=>r.classList.remove('sel'));tr.classList.add('sel');};
  tr.ondblclick=()=>{$('f2').value=x.code;$('f3').value=x.from;$('f4').value=x.to;hide('qryA');$('f5').focus();};
  b.appendChild(tr);});
 show('qryA');}
/* 票面预览 / 本地打印 */
async function openPrint(){if(!S.last.length){msg('i','本班暂无已制票，先印票[N]。');return;}
 await ensureFonts();const box=$('pvBox');box.innerHTML='';
 S.last.forEach(t=>{const wrap=document.createElement('div');wrap.style.transform='scale(1.5)';wrap.style.transformOrigin='top left';
  const holder=document.createElement('div');holder.style.width=(DB.design.w*MM*1.5)+'px';holder.style.height=(DB.design.h*MM*1.5)+'px';
  wrap.appendChild(ticketNode(W,t,false));holder.appendChild(wrap);box.appendChild(holder);});
 show('dlgPrint');}
$('pvDo').onclick=()=>{hide('dlgPrint');localPrint(W,S.last);};
/* 热键 */
function ctx(){if(!$('msgbox').hidden)return'mb';if(!$('dlgShift').hidden)return'shift';
 if(!$('dlgFault').hidden)return'fault';if(!$('dlgRoll').hidden)return'roll';if(!$('dlgSettle').hidden)return'settle';
 if(!$('qryI').hidden)return'qi';if(!$('qryV').hidden)return'qv';if(!$('qryS').hidden)return'qs';
 if(!$('qryA').hidden)return'qa';if(!$('dlgNo').hidden)return'no';if(!$('dlgPw').hidden)return'pw';
 if(!$('dlgPrint').hidden)return'pv';if(menuKey)return'menu';return'main';}
const setRadio=(n,v)=>{document.querySelector('input[name='+n+'][value='+v+']').checked=true;};
document.addEventListener('keydown',e=>{
 if(e.ctrlKey&&e.key==='4'){e.preventDefault();if(ctx()==='main')doCard();return;}
 if(['F1','F2','F3','F4','F5'].includes(e.key)&&ctx()==='main'){e.preventDefault();$('f'+e.key[1]).focus();return;}
 const c=ctx(),k=e.key.toLowerCase();
 if(c==='mb'){if(e.key==='Enter'||k==='y')$('mbBtns').firstChild.click();
  if(mbMode==='yn'&&k==='n')$('mbBtns').lastChild.click();if(mbMode==='ok'&&e.key==='Escape')hide('msgbox');return;}
 if(c==='shift'){if(k==='2')setRadio('sh','夜班');if(k==='3')setRadio('sh','白班');
  if(k==='q'||e.key==='Enter')$('shOk').click();return;}
 if(c==='menu'){const it=MENUS[menuKey].find(i=>i[1].toLowerCase()===k);
  if(it){closeMenu();it[2]&&it[2]();}else if(e.key==='Escape')closeMenu();return;}
 if(c==='fault'){if(k==='h')setRadio('fk','printed');if(k==='z')setRadio('fk','not');if(k==='k')setRadio('fk','blank');
  if('1234'.includes(k))setRadio('fm',['ok','blur','cut','white'][+k-1]);
  if(k==='j')faultProcess();if(k==='f')hide('dlgFault');if(k==='b')$('fqHelp').click();return;}
 if(c==='roll'){if(k==='h')doRoll();if(k==='f')hide('dlgRoll');if(k==='s')$('rlSerial').focus();return;}
 if(c==='settle'){if(k==='z')$('d100').focus();if(k==='h')$('seSum').click();if(k==='j')$('seHand').click();
  if(k==='f'&&!S.forced)hide('dlgSettle');return;}
 if(c==='qi'){if(k==='f')hide('qryI');return;}
 if(c==='qv'){if(k==='f')hide('qryV');return;}
 if(c==='qs'){if(k==='f')hide('qryS');return;}
 if(c==='qa'){if(k==='f')hide('qryA');
  if(e.key==='Enter'&&S.qaSel>=0){const tr=$('qaBody').children[S.qaSel];if(tr)tr.ondblclick();}return;}
 if(c==='no'){if(k==='f'||e.key==='Escape')hide('dlgNo');return;}
 if(c==='pw'){if(k==='q')$('pwDo').click();if(k==='f')hide('dlgPw');return;}
 if(c==='pv'){if(k==='p')$('pvDo').click();if(k==='f')hide('dlgPrint');return;}
 const mk={g:'sale',a:'aux',v:'make',l:'proc',u:'query',x:'shift',b:'help'}[k];
 if(mk){openMenu(mk);return;}
 if(k==='n')doPrint();if(k==='e')doCancel();if(k==='r')$('btnSeat').click();if(k==='p')openPrint();});
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>hide(b.dataset.close));
$('snd').onclick=()=>setMuted(!muted);
/* 班次选定 */
function openShift(){$('shAcc').textContent=ymd(new Date());$('shWork').textContent=ymd(new Date());
 setRadio('sh',W.shift);show('dlgShift');}
$('shOk').onclick=()=>{W.shift=document.querySelector('input[name=sh]:checked').value;save();
 sessionStorage.setItem('trs.shift.'+W.id,ymd(new Date()));hide('dlgShift');render();resp();beep('ok');};
/* 时钟 / 心跳 / 强制交班 */
$('f1').value=ymd(new Date());
setInterval(()=>{const d=new Date();
 $('clock').textContent=ymd(d)+' '+hm(d)+':'+pad(d.getSeconds(),2);
 if(!$('dlgShift').hidden)$('shNow').textContent=hm(d)+':'+pad(d.getSeconds(),2);
 W.hb=Date.now();save();
 const end=W.shift==='白班'?W.dayEnd:W.nightEnd;
 if(hm(d)===end&&S.forcedDone!==end&&ctx()==='main'){S.forcedDone=end;
  msg('i','结账时间已到，请结账交班!','ok',()=>openSettle(true));}},1000);
setMuted(muted);render();resp();
if(sessionStorage.getItem('trs.shift.'+W.id)!==ymd(new Date()))openShift();
