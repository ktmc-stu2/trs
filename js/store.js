/* 售票系统模拟 · 数据/认证/声音/票面/本地打印 · 输入守卫（打字时关闭快捷键） */
const DBKEY='trs.db.v3',MM=96/25.4;
const $=id=>document.getElementById(id);
const pad=(n,l=6)=>String(n).padStart(l,'0');
const tno=(p,n)=>p+pad(n);
const money=x=>(Math.round(x*100)/100).toFixed(2);
const r5=x=>Math.round(x*2)/2;
const ymd=d=>d.getFullYear()+pad(d.getMonth()+1,2)+pad(d.getDate(),2);
const hm=d=>pad(d.getHours(),2)+':'+pad(d.getMinutes(),2);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hash=s=>{let v=7;for(const c of String(s))v=(v*31+c.charCodeAt(0))>>>0;return v;};
const MULT={硬座:1,软座:1.6,硬卧:1.8,软卧:2.6,无座:1,二等座:1,一等座:1.6,商务:3};
function T(code,type,from,to,dep,arr,base,cls,stops,delay){const seats={};cls.forEach(c=>seats[c]={price:r5(base*MULT[c]),left:hash(code+c)%180});
 return{code,type,from,to,dep,arr,seats,stops:stops.map((s,i)=>({no:i+1,st:s[0],arr:s[1],dep:s[2],km:s[3]})),delay:delay||0};}
function seed(){return{
 settings:{systemName:'售票系统模拟',fault:.12,respMin:150,respMax:250,sound:true,presale:10,warnMin:30,
  announce:'交班前请完成结账，否则下一班无法开班；制票出错请慢速操作并仔细核对票号。'},
 stations:[{id:'s1',name:'西安',code:'XAY',pinyin:'XA',office:'3947301',on:true},
  {id:'s2',name:'北京西',code:'BXP',pinyin:'BJX',office:'1000101',on:true},
  {id:'s3',name:'南京',code:'NJH',pinyin:'NJ',office:'3054101',on:true},
  {id:'s4',name:'成都',code:'CDW',pinyin:'CD',office:'4001101',on:true}],
 users:[{uid:'999999',name:'系统管理员',pw:'admin',role:'admin',stationId:'s1',winId:'s1-001',on:true},
  {uid:'34680',name:'王莉',pw:'123456',role:'clerk',stationId:'s1',winId:'s1-001',on:true},
  {uid:'34731',name:'李强',pw:'123456',role:'clerk',stationId:'s1',winId:'s1-006',on:true},
  {uid:'34732',name:'赵敏',pw:'123456',role:'clerk',stationId:'s2',winId:'s2-002',on:true},
  {uid:'34733',name:'陈晨',pw:'123456',role:'clerk',stationId:'s3',winId:'s3-001',on:true}],
 windows:[{id:'s1-001',no:'001',stationId:'s1',prefix:'A',cur:21906,rollStart:21906,shift:'白班',dayEnd:'16:00',nightEnd:'00:00',seat:'硬座',on:true,issued:[],voids:[],sets:[],hb:0},
  {id:'s1-006',no:'006',stationId:'s1',prefix:'A',cur:13823,rollStart:13808,shift:'白班',dayEnd:'16:00',nightEnd:'00:00',seat:'硬卧',on:true,issued:[],voids:[],sets:[],hb:0},
  {id:'s2-002',no:'002',stationId:'s2',prefix:'B',cur:30112,rollStart:30112,shift:'白班',dayEnd:'16:00',nightEnd:'00:00',seat:'硬座',on:true,issued:[],voids:[],sets:[],hb:0},
  {id:'s3-001',no:'001',stationId:'s3',prefix:'C',cur:40501,rollStart:40501,shift:'夜班',dayEnd:'16:00',nightEnd:'00:00',seat:'硬座',on:true,issued:[],voids:[],sets:[],hb:0}],
 trains:[
  T('K1032','K','西安','贵阳','18:42','次日17:07',152.5,['硬座','软座','硬卧','软卧','无座'],[['西安','--','18:42',0],['安康','21:30','21:38',259],['重庆北','05:12','05:30',790],['贵阳','17:07','--',1290]]),
  T('K378','K','西安','南京','20:36','次日07:21',279.5,['硬座','硬卧','软卧','无座'],[['西安','--','20:36',0],['洛阳','01:20','01:28',387],['徐州','05:02','05:10',860],['南京','07:21','--',1050]],10),
  T('2672','P','西安','大同','22:53','次日09:16',2,['硬座','无座'],[['西安','--','22:53',0],['延安','02:10','02:18',326],['大同','09:16','--',780]]),
  T('G90','G','西安北','北京西','18:19','22:26',515.5,['二等座','一等座','商务'],[['西安北','--','18:19',0],['郑州东','20:02','20:05',505],['北京西','22:26','--',1216]]),
  T('K84','K','西安','洛阳','10:05','15:02',54.5,['硬座','软座','硬卧','无座'],[['西安','--','10:05',0],['渭南','10:52','10:56',56],['三门峡','12:40','12:44',265],['洛阳','15:02','--',387]]),
  T('8331','P','淮滨','麻城','10:15','14:40',11.5,['硬座','无座'],[['淮滨','--','10:15',0],['潢川','11:02','11:06',60],['麻城','14:40','--',210]]),
  T('8355','P','西安','三原','12:13','12:47',8.5,['硬座','无座'],[['西安','--','12:13',0],['咸阳','12:26','12:29',23],['三原','12:47','--',48]]),
  T('8352','P','西安','渭南','07:20','08:05',6,['硬座','无座'],[['西安','--','07:20',0],['渭南','08:05','--',56]]),
  T('D6115','D','犀浦','青城山','14:17','14:47',10,['二等座','一等座','无座'],[['犀浦','--','14:17',0],['都江堰','14:36','14:38',45],['青城山','14:47','--',60]]),
  T('K736','K','洛阳','洛阳东','19:34','19:56',8,['硬座','无座'],[['洛阳','--','19:34',0],['洛阳东','19:56','--',12]]),
  T('T56','T','西安','平遥','21:15','次日06:03',43.5,['硬座','软座','硬卧','软卧'],[['西安','--','21:15',0],['侯马','02:40','02:46',380],['平遥','06:03','--',560]]),
  T('T7','T','北京西','绵阳','16:49','次日12:20',206,['硬座','软座','硬卧','软卧'],[['北京西','--','16:49',0],['石家庄','19:20','19:26',277],['西安','03:12','03:24',1090],['广元','09:40','09:50',1560],['绵阳','12:20','--',1780]]),
  T('K316','K','西安','成都','11:02','次日06:15',112,['硬座','硬卧','软卧','无座'],[['西安','--','11:02',0],['宝鸡','13:20','13:30',173],['广元','21:10','21:22',669],['成都','06:15','--',1010]]),
  T('1485','P','西安','成都','09:10','次日05:40',78,['硬座','硬卧','无座'],[['西安','--','09:10',0],['宝鸡','11:30','11:40',173],['成都','05:40','--',1010]]),
  T('Z20','Z','西安','北京西','19:55','次日07:10',272.5,['硬卧','软卧','高级软卧'],[['西安','--','19:55',0],['郑州','00:40','00:48',511],['北京西','07:10','--',1200]])],
 audit:[],fonts:[],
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
  {id:'e14',type:'bar',bind:'no',text:'',x:56,y:36,w:20,size:8,bold:false,ital:false,color:'#000000',align:'left',font:'default'}]}};}
function load(){try{const d=JSON.parse(localStorage.getItem(DBKEY));if(d&&d.windows&&d.stations&&d.design&&d.trains)return d;}catch(e){}
 const s=seed();localStorage.setItem(DBKEY,JSON.stringify(s));return s;}
let DB=load();
function save(){localStorage.setItem(DBKEY,JSON.stringify(DB));}
function audit(act,detail){DB.audit.unshift({ts:Date.now(),uid:(sess()||{}).uid||'-',act,detail});DB.audit=DB.audit.slice(0,600);save();}
const sess=()=>{try{return JSON.parse(sessionStorage.getItem('trs.sess'));}catch(e){return null;}};
const setSess=s=>sessionStorage.setItem('trs.sess',JSON.stringify(s));
const logout=()=>{sessionStorage.removeItem('trs.sess');location.href='index.html';};
const station=id=>DB.stations.find(s=>s.id===id);
const win=id=>DB.windows.find(w=>w.id===id);
const user=uid=>DB.users.find(u=>u.uid===uid);
const stName=w=>{const s=station(w.stationId);return s?s.name+'站':'未知站';};
const train=code=>DB.trains.find(t=>t.code===String(code||'').trim().toUpperCase());
function priceFor(tr,cls,kind){const s=tr.seats[cls]||tr.seats[Object.keys(tr.seats)[0]];const base=s.price;
 if(kind==='免')return 0;
 if(kind==='孩')return r5(base*.5);
 if(kind==='学')return r5((tr.type==='G'||tr.type==='D')?base*.75:(tr.seats['硬座']?tr.seats['硬座'].price:base)*.5);
 return base;}
/* 声音 */
let AC=null,muted=!DB.settings.sound;
function beep(k){if(muted)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
 const t=AC.currentTime,g=AC.createGain();g.connect(AC.destination);
 if(k==='print'){const b=AC.createBuffer(1,AC.sampleRate*.35,AC.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)*.25;const s=AC.createBufferSource();s.buffer=b;s.connect(g);g.gain.value=.5;s.start();return;}
 const o=AC.createOscillator();o.connect(g);o.frequency.value={ok:880,err:180,key:1200,ding:660}[k]||880;o.type=k==='err'?'square':'sine';
 g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+(k==='err'?.3:.15));o.start(t);o.stop(t+.35);}catch(e){}}
function setMuted(m){muted=m;DB.settings.sound=!m;save();document.querySelectorAll('.sndBtn').forEach(b=>{b.textContent=m?'🔇 静音':'🔊 声音';b.classList.toggle('off',m);});}
function toast(msg,undo){let t=$('toast');if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t);}
 t.innerHTML='';t.appendChild(document.createTextNode(msg));
 if(undo){const b=document.createElement('button');b.textContent='撤销';b.onclick=()=>{undo();t.classList.remove('on');};t.appendChild(b);}
 t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),6000);}
/* 字体 */
const FONT_STACK='Arial,"SimSun","宋体","NSimSun",sans-serif';
async function ensureFonts(){for(const f of DB.fonts){try{if(document.fonts.check('12px "'+f.name+'"'))continue;
 const ff=new FontFace(f.name,'url('+f.data+')');await ff.load();document.fonts.add(ff);}catch(e){}}}
const fontList=()=>['default','Arial','SimSun','SimHei','KaiTi','Microsoft JhengHei',...DB.fonts.map(f=>f.name)];
const fontLabel=f=>f==='default'?'Arial + 宋体 (默认)':f;
const fontCSS=f=>(!f||f==='default')?FONT_STACK:'"'+f+'",'+FONT_STACK;
/* 证件 */
const ID_TYPES=['居民身份证','护照','港澳通行证','台胞证','军官证'];
function parseID(type,no){no=String(no||'').trim().toUpperCase();
 if(type==='居民身份证'){if(!/^\d{17}[\dX]$/.test(no))return{ok:false,msg:'身份证号须为18位'};
  const b=no.slice(6,14),y=+b.slice(0,4),m=+b.slice(4,6),d=+b.slice(6,8);
  if(m<1||m>12||d<1||d>31)return{ok:false,msg:'出生日期无效'};
  const now=new Date();let age=now.getFullYear()-y;if(now.getMonth()+1<m||(now.getMonth()+1===m&&now.getDate()<d))age--;
  return{ok:true,age,nation:'中国',kind:age<14?'孩':(age<24?'学':'成'),sex:(+no[16]%2)?'男':'女'};}
 if(!no||no.length<5)return{ok:false,msg:'证件号过短'};
 return{ok:true,age:null,nation:type==='护照'?'':'中国',kind:'成',sex:''};}
/* 票面 */
const ticketData=(w,t)=>({station:stName(w),no:t.no,train:t.train+'次',from:t.from,to:t.to,date:t.date,dep:t.dep,cls:t.cls,price:money(t.price),kind:t.kind||'全',reason:t.reason||''});
function barSVG(s,wmm,hmm){const w=wmm*MM;let x=0,rects='',v=hash(s);
 while(x<w-1){const bw=1+(v%3);v=(v*1103515245+12345)>>>0;if(v%2)rects+='<rect x="'+(x/MM)+'mm" y="0" width="'+(bw/MM)+'mm" height="'+hmm+'mm" fill="#000"/>';x+=bw+1;}
 return '<svg width="'+wmm+'mm" height="'+hmm+'mm" xmlns="http://www.w3.org/2000/svg">'+rects+'</svg>';}
function ticketNode(w,t,editableTicket){const d=DB.design,n=document.createElement('div');n.className='ticket';n.style.width=d.w+'mm';n.style.height=d.h+'mm';
 const data=ticketData(w,t);
 for(const e of d.els){const el=document.createElement('div');el.className='tel'+(editableTicket?' ed':'');el.dataset.id=e.id;
  el.style.left=e.x+'mm';el.style.top=e.y+'mm';el.style.width=e.w+'mm';el.style.fontSize=e.size+'mm';
  el.style.fontWeight=e.bold?'700':'400';el.style.fontStyle=e.ital?'italic':'normal';el.style.color=e.color;el.style.textAlign=e.align||'left';el.style.fontFamily=fontCSS(e.font);
  if(e.type==='bar'){el.innerHTML=barSVG(String(data[e.bind]||'0'),e.w,e.size);el.style.height=e.size+'mm';}
  else el.textContent=e.type==='text'?e.text:String(data[e.bind]??'');
  n.appendChild(el);}
 return n;}
function localPrint(w,tickets){const pa=$('printArea');if(!pa)return;pa.innerHTML='';tickets.forEach(t=>pa.appendChild(ticketNode(w,t,false)));
 beep('print');setTimeout(()=>window.print(),60);}

/* ================= 输入守卫：打字时关闭快捷键 ================= */
const KB_TEXT_TYPES=new Set(['text','password','number','search','tel','email','url','date','datetime-local','month','week','time','']);
let kbComposing=false;
function kbEditable(el){
 if(!el||el===document.body||el===document.documentElement)return false;
 if(el.isContentEditable)return true;
 const tag=el.tagName;
 if(tag==='TEXTAREA')return !el.readOnly&&!el.disabled;
 if(tag==='SELECT')return !el.disabled;
 if(tag==='INPUT'){const t=(el.getAttribute('type')||'text').toLowerCase();
  return KB_TEXT_TYPES.has(t)&&!el.readOnly&&!el.disabled;}
 return false;}
function isTyping(e){const el=(e&&e.target&&e.target.tagName)?e.target:document.activeElement;
 return kbComposing||!!(e&&e.isComposing)||kbEditable(el);}
const KB_PASS=new Set(['Escape','Enter','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End','PageUp','PageDown','Backspace','Delete','Shift','Control','Alt','Meta','CapsLock']);
document.addEventListener('compositionstart',()=>{kbComposing=true;kbPaint();},true);
document.addEventListener('compositionend',()=>{kbComposing=false;kbPaint();},true);
document.addEventListener('keydown',e=>{
 if(e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key==='4')return;
 if(e.ctrlKey||e.metaKey||e.altKey){e.stopPropagation();return;}
 if(!isTyping(e))return;
 if(KB_PASS.has(e.key)||/^F\d{1,2}$/.test(e.key))return;
 e.stopPropagation();
},true);
function kbPaint(){const c=$('kbState');if(!c)return;
 const busy=isTyping({target:document.activeElement});
 c.textContent=busy?'輸入中 · 快捷鍵暫停':'快捷鍵 就緒';
 c.title=busy?'正在输入：字母/数字快捷键已暂停（Enter / Esc / 方向键 / F1-F5 仍有效）':'快捷键已就绪：可直接按括号内热键操作';
 c.classList.toggle('busy',busy);}
function kbInit(){const bar=document.querySelector('.menubar');if(!bar||$('kbState'))return;
 if(!$('kbGuardStyle')){const st=document.createElement('style');st.id='kbGuardStyle';
  st.textContent='.kbchip{border:1px solid #808080;background:#fff;color:#006000;padding:1px 8px;font-size:12px;font-weight:700;white-space:nowrap}'
  +'.kbchip.busy{color:#a03030;border-color:#a03030;background:#fff0f0}'
  +'.gridwrap:focus{outline:1px dotted #404040;outline-offset:-3px}';
  document.head.appendChild(st);}
 const chip=document.createElement('span');chip.id='kbState';chip.className='kbchip';
 bar.insertBefore(chip,$('clock')||null);
 document.addEventListener('focusin',kbPaint);
 document.addEventListener('focusout',()=>setTimeout(kbPaint,0));
 document.addEventListener('keyup',kbPaint);
 document.addEventListener('mouseup',()=>setTimeout(kbPaint,0));
 kbPaint();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',kbInit);else kbInit();
