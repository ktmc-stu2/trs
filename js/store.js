/* 售票系统模拟 · 共享数据 / 认证 / 声音 / 票面渲染（本地打印，无站点传送） */
const DBKEY='trs.db.v2';
const MM=96/25.4;
const $=id=>document.getElementById(id);
const pad=(n,l=6)=>String(n).padStart(l,'0');
const tno=(p,n)=>p+pad(n);
const money=x=>(Math.round(x*100)/100).toFixed(2);
const ymd=d=>d.getFullYear()+pad(d.getMonth()+1,2)+pad(d.getDate(),2);
const hm=d=>pad(d.getHours(),2)+':'+pad(d.getMinutes(),2);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function seed(){return{
 settings:{systemName:'售票系统模拟',fault:0.15,respMin:150,respMax:250,sound:true,
  announce:'交班前请完成结账，否则下一班无法开班；制票出错请慢速操作并仔细核对票号。'},
 stations:[
  {id:'s1',name:'西安',code:'XAY',pinyin:'XA',office:'3947301',on:true},
  {id:'s2',name:'北京西',code:'BXP',pinyin:'BJX',office:'1000101',on:true},
  {id:'s3',name:'南京',code:'NJH',pinyin:'NJ',office:'3054101',on:true}],
 users:[
  {uid:'999999',name:'系统管理员',pw:'admin',role:'admin',stationId:'s1',winId:'s1-001',on:true},
  {uid:'34680',name:'王莉',pw:'123456',role:'clerk',stationId:'s1',winId:'s1-001',on:true},
  {uid:'34731',name:'李强',pw:'123456',role:'clerk',stationId:'s1',winId:'s1-006',on:true},
  {uid:'34732',name:'赵敏',pw:'123456',role:'clerk',stationId:'s2',winId:'s2-002',on:true},
  {uid:'34733',name:'陈晨',pw:'123456',role:'clerk',stationId:'s3',winId:'s3-001',on:true}],
 windows:[
  {id:'s1-001',no:'001',stationId:'s1',prefix:'A',cur:21906,rollStart:21906,shift:'白班',dayEnd:'16:00',nightEnd:'00:00',seat:'硬座',on:true,issued:[],voids:[],sets:[],hb:0},
  {id:'s1-006',no:'006',stationId:'s1',prefix:'A',cur:13823,rollStart:13808,shift:'白班',dayEnd:'16:00',nightEnd:'00:00',seat:'硬卧',on:true,issued:[],voids:[],sets:[],hb:0},
  {id:'s2-002',no:'002',stationId:'s2',prefix:'B',cur:30112,rollStart:30112,shift:'白班',dayEnd:'16:00',nightEnd:'00:00',seat:'硬座',on:true,issued:[],voids:[],sets:[],hb:0},
  {id:'s3-001',no:'001',stationId:'s3',prefix:'C',cur:40501,rollStart:40501,shift:'夜班',dayEnd:'16:00',nightEnd:'00:00',seat:'硬座',on:true,issued:[],voids:[],sets:[],hb:0}],
 trains:[
  {code:'K1032',from:'西安',to:'贵阳',dep:'18:42',arr:'次日17:07',cls:'硬座',price:152.5},
  {code:'K378',from:'西安',to:'南京',dep:'20:36',arr:'次日07:21',cls:'硬卧',price:279.5},
  {code:'2672',from:'西安',to:'大同',dep:'22:53',arr:'次日09:16',cls:'硬座',price:2.0},
  {code:'G90',from:'西安北',to:'北京西',dep:'18:19',arr:'22:26',cls:'商务',price:1627.5},
  {code:'K84',from:'西安',to:'洛阳',dep:'10:05',arr:'15:02',cls:'硬座',price:54.5},
  {code:'8331',from:'淮滨',to:'麻城',dep:'10:15',arr:'14:40',cls:'硬座',price:11.5},
  {code:'8355',from:'西安',to:'三原',dep:'12:13',arr:'12:47',cls:'硬座',price:8.5},
  {code:'D6115',from:'犀浦',to:'青城山',dep:'14:17',arr:'14:47',cls:'软座',price:10.0},
  {code:'K736',from:'洛阳',to:'洛阳东',dep:'19:34',arr:'19:56',cls:'硬座',price:8.0},
  {code:'T56',from:'西安',to:'平遥',dep:'21:15',arr:'次日06:03',cls:'硬座',price:43.5},
  {code:'G11',from:'北京南',to:'南京南',dep:'09:00',arr:'13:28',cls:'二等座',price:443.5},
  {code:'Z20',from:'西安',to:'北京西',dep:'19:55',arr:'次日07:10',cls:'硬卧',price:272.5},
  {code:'T42',from:'西安',to:'延安',dep:'19:39',arr:'当日22:46',cls:'硬座',price:50.5},
  {code:'K8165',from:'西安',to:'宝鸡',dep:'06:41',arr:'当日08:30',cls:'硬座',price:28.5}],
 fonts:[],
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
  {id:'e11',type:'text',bind:'',text:'限乘当日当次车 · 窗口售票',x:4,y:33,w:50,size:3,bold:false,ital:false,color:'#000000',align:'left',font:'default'},
  {id:'e12',type:'bar',bind:'no',text:'',x:56,y:32,w:20,size:8,bold:false,ital:false,color:'#000000',align:'left',font:'default'}]}};}
function load(){try{const d=JSON.parse(localStorage.getItem(DBKEY));if(d&&d.windows&&d.stations&&d.design)return d;}catch(e){}
 const s=seed();localStorage.setItem(DBKEY,JSON.stringify(s));return s;}
let DB=load();
function save(){localStorage.setItem(DBKEY,JSON.stringify(DB));}
const sess=()=>{try{return JSON.parse(sessionStorage.getItem('trs.sess'));}catch(e){return null;}};
const setSess=s=>sessionStorage.setItem('trs.sess',JSON.stringify(s));
const logout=()=>{sessionStorage.removeItem('trs.sess');location.href='index.html';};
const station=id=>DB.stations.find(s=>s.id===id);
const win=id=>DB.windows.find(w=>w.id===id);
const user=uid=>DB.users.find(u=>u.uid===uid);
const stName=w=>{const s=station(w.stationId);return s?s.name+'站':'未知站';};
/* 声音 */
let AC=null,muted=!DB.settings.sound;
function beep(kind){if(muted)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();
 if(AC.state==='suspended')AC.resume();const t=AC.currentTime,g=AC.createGain();g.connect(AC.destination);
 if(kind==='print'){const b=AC.createBuffer(1,AC.sampleRate*0.35,AC.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)*0.25;
  const s=AC.createBufferSource();s.buffer=b;s.connect(g);g.gain.value=0.5;s.start();return;}
 const o=AC.createOscillator();o.connect(g);o.frequency.value={ok:880,err:180,key:1200,ding:660}[kind]||880;
 o.type=kind==='err'?'square':'sine';g.gain.setValueAtTime(0.12,t);
 g.gain.exponentialRampToValueAtTime(0.001,t+(kind==='err'?0.3:0.15));o.start(t);o.stop(t+0.35);}catch(e){}}
function setMuted(m){muted=m;DB.settings.sound=!m;save();
 document.querySelectorAll('.sndBtn').forEach(b=>{b.textContent=m?'🔇 静音':'🔊 声音';b.classList.toggle('off',m);});}
/* toast + undo */
function toast(msg,undo){let t=$('toast');if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t);}
 t.innerHTML='';t.appendChild(document.createTextNode(msg));
 if(undo){const b=document.createElement('button');b.textContent='撤销';b.onclick=()=>{undo();t.classList.remove('on');};t.appendChild(b);}
 t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),6000);}
/* 字体：罗马字 Arial，汉字 宋体；上传字体优先 */
const FONT_STACK='Arial,"SimSun","宋体","NSimSun",sans-serif';
async function ensureFonts(){for(const f of DB.fonts){try{if(document.fonts.check('12px "'+f.name+'"'))continue;
 const ff=new FontFace(f.name,'url('+f.data+')');await ff.load();document.fonts.add(ff);}catch(e){}}}
const fontList=()=>['default','Arial','SimSun','SimHei','KaiTi','Microsoft JhengHei',...DB.fonts.map(f=>f.name)];
const fontLabel=f=>f==='default'?'Arial + 宋体 (默认)':f;
const fontCSS=f=>(!f||f==='default')?FONT_STACK:'"'+f+'",'+FONT_STACK;
/* 票面渲染：mm 物理尺寸 */
const ticketData=(w,t)=>({station:stName(w),no:t.no,train:t.train+'次',from:t.from,to:t.to,date:t.date,dep:t.dep,cls:t.cls,price:money(t.price),kind:t.kind||'全'});
function barSVG(s,wmm,hmm){const w=wmm*MM,h=hmm*MM;let x=0,rects='',v=0;
 for(const c of s)v=(v*31+c.charCodeAt(0))>>>0;
 while(x<w-1){const bw=1+(v%3);v=(v*1103515245+12345)>>>0;
  if(v%2)rects+='<rect x="'+(x/MM)+'mm" y="0" width="'+(bw/MM)+'mm" height="'+hmm+'mm" fill="#000"/>';x+=bw+1;}
 return '<svg width="'+wmm+'mm" height="'+hmm+'mm" xmlns="http://www.w3.org/2000/svg">'+rects+'</svg>';}
function ticketNode(w,t,editable){const d=DB.design,n=document.createElement('div');n.className='ticket';
 n.style.width=d.w+'mm';n.style.height=d.h+'mm';
 const data=ticketData(w,t);
 for(const e of d.els){const el=document.createElement('div');el.className='tel'+(editable?' ed':'');el.dataset.id=e.id;
  el.style.left=e.x+'mm';el.style.top=e.y+'mm';el.style.width=e.w+'mm';el.style.fontSize=e.size+'mm';
  el.style.fontWeight=e.bold?'700':'400';el.style.fontStyle=e.ital?'italic':'normal';
  el.style.color=e.color;el.style.textAlign=e.align||'left';el.style.fontFamily=fontCSS(e.font);
  if(e.type==='bar'){el.innerHTML=barSVG(String(data[e.bind]||'0'),e.w,e.size);el.style.height=e.size+'mm';}
  else el.textContent=e.type==='text'?e.text:String(data[e.bind]??'');
  n.appendChild(el);}
 return n;}
/* 本地打印：写入 #printArea 后 window.print()，不传送 */
function localPrint(w,tickets){const pa=$('printArea');pa.innerHTML='';
 tickets.forEach(t=>pa.appendChild(ticketNode(w,t,false)));
 beep('print');setTimeout(()=>window.print(),60);}
