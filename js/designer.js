/* 票面设计器 · mm 画布拖拽 · 字体上传 · 本地试印 */
const DZ={sel:null,zoom:1.4,sample:0,drag:null,grid:true};
function dzSampleTicket(){const w=win(SESS&&SESS.winId)||DB.windows[0];
 const t=DB.trains[DZ.sample]||DB.trains[0];const d=ymd(new Date());
 return {no:tno(w.prefix,w.cur),train:t.code,from:t.from,to:t.to,date:d.slice(4,6)+'/'+d.slice(6,8),dep:t.dep,cls:t.cls,price:t.price,kind:'全'};}
function dzRender(){const paper=$('dzPaper');paper.innerHTML='';paper.style.transform='scale('+DZ.zoom+')';
 const w=win(SESS&&SESS.winId)||DB.windows[0];
 const node=ticketNode(w,dzSampleTicket(),true);
 if(DZ.grid)node.classList.add('grid');
 paper.appendChild(node);
 const holderW=DB.design.w*MM*DZ.zoom,holderH=DB.design.h*MM*DZ.zoom;
 paper.style.width=DB.design.w+'mm';paper.style.height=DB.design.h+'mm';
 $('dzStage').style.minHeight=Math.max(430,holderH+60)+'px';
 node.querySelectorAll('.tel').forEach(el=>{
  if(el.dataset.id===DZ.sel)el.classList.add('on');
  el.addEventListener('pointerdown',e=>{e.preventDefault();DZ.sel=el.dataset.id;
   const m=DB.design.els.find(x=>x.id===DZ.sel);
   DZ.drag={id:DZ.sel,sx:e.clientX,sy:e.clientY,ox:m.x,oy:m.y,el};
   el.setPointerCapture(e.pointerId);dzSyncProps();dzList();
   node.querySelectorAll('.tel').forEach(x=>x.classList.toggle('on',x.dataset.id===DZ.sel));});
  el.addEventListener('pointermove',e=>{if(!DZ.drag||DZ.drag.id!==el.dataset.id)return;
   const m=DB.design.els.find(x=>x.id===DZ.drag.id);
   m.x=Math.max(0,Math.round((DZ.drag.ox+(e.clientX-DZ.drag.sx)/(MM*DZ.zoom))*2)/2);
   m.y=Math.max(0,Math.round((DZ.drag.oy+(e.clientY-DZ.drag.sy)/(MM*DZ.zoom))*2)/2);
   el.style.left=m.x+'mm';el.style.top=m.y+'mm';dzSyncProps();});
  el.addEventListener('pointerup',()=>{DZ.drag=null;save();});});
 dzList();}
function dzList(){const ul=$('dzList');ul.innerHTML='';
 DB.design.els.forEach((e,i)=>{const li=document.createElement('li');li.draggable=true;li.dataset.id=e.id;
  if(e.id===DZ.sel)li.className='on';
  li.innerHTML='<span>'+(e.type==='field'?'字段':e.type==='bar'?'条码':'文本')+'</span><span>'+esc(e.type==='text'?e.text:(e.bind||''))+'</span><span class="g">≡</span>';
  li.onclick=()=>{DZ.sel=e.id;dzSyncProps();dzRender();};
  li.addEventListener('dragstart',ev=>ev.dataTransfer.setData('text/plain',e.id));
  li.addEventListener('dragover',ev=>ev.preventDefault());
  li.addEventListener('drop',ev=>{ev.preventDefault();const id=ev.dataTransfer.getData('text/plain');
   const from=DB.design.els.findIndex(x=>x.id===id);const [m]=DB.design.els.splice(from,1);
   DB.design.els.splice(i,0,m);save();dzRender();});
  ul.appendChild(li);});}
function dzSyncProps(){const e=DB.design.els.find(x=>x.id===DZ.sel);const dis=!e;
 ['pType','pBind','pText','pFont','pSize','pColor','pAlign','pX','pY','pW'].forEach(id=>$(id).disabled=dis);
 $('pBold').disabled=dis;$('pItal').disabled=dis;$('dzDel').disabled=dis;
 if(!e)return;
 $('pType').value=e.type;$('pBind').value=e.bind||'station';$('pText').value=e.text||'';
 $('pFont').value=e.font||'default';$('pSize').value=e.size;$('pColor').value=e.color;
 $('pAlign').value=e.align||'left';$('pX').value=e.x;$('pY').value=e.y;$('pW').value=e.w;
 $('pBold').classList.toggle('on',!!e.bold);$('pItal').classList.toggle('on',!!e.ital);}
function dzFonts(){const s=$('pFont');const cur=s.value;s.innerHTML='';
 fontList().forEach(f=>s.insertAdjacentHTML('beforeend','<option value="'+esc(f)+'">'+esc(fontLabel(f))+'</option>'));
 if(cur)s.value=cur;}
function dzProp(fn){const e=DB.design.els.find(x=>x.id===DZ.sel);if(!e)return;fn(e);save();dzRender();}
function initDesigner(){
 dzFonts();
 $('dzSample').innerHTML='';DB.trains.forEach((t,i)=>$('dzSample').insertAdjacentHTML('beforeend','<option value="'+i+'">'+esc(t.code)+'</option>'));
 $('dzPaperSel').value=DB.design.w+'x'+DB.design.h;
 $('dzZoom').oninput=e=>{DZ.zoom=parseFloat(e.target.value);$('dzZoomV').textContent=DZ.zoom+'×';dzRender();};
 $('dzGrid').onclick=e=>{DZ.grid=!DZ.grid;e.target.classList.toggle('on',DZ.grid);e.target.textContent=DZ.grid?'显示':'隐藏';dzRender();};
 $('dzSample').onchange=e=>{DZ.sample=+e.target.value;dzRender();};
 $('dzPaperSel').onchange=e=>{const [w,h]=e.target.value.split('x').map(Number);DB.design.w=w;DB.design.h=h;save();dzRender();};
 $('dzAddText').onclick=()=>{const id='e'+Date.now();DB.design.els.push({id,type:'text',bind:'',text:'新文本',x:4,y:40,w:30,size:3.5,bold:false,ital:false,color:'#000000',align:'left',font:'default'});DZ.sel=id;save();dzRender();dzSyncProps();};
 $('dzAddField').onclick=()=>{const id='e'+Date.now();DB.design.els.push({id,type:'field',bind:'no',text:'',x:4,y:40,w:30,size:4,bold:true,ital:false,color:'#cc0000',align:'left',font:'default'});DZ.sel=id;save();dzRender();dzSyncProps();};
 $('dzAddBar').onclick=()=>{const id='e'+Date.now();DB.design.els.push({id,type:'bar',bind:'no',text:'',x:4,y:44,w:24,size:7,bold:false,ital:false,color:'#000000',align:'left',font:'default'});DZ.sel=id;save();dzRender();dzSyncProps();};
 $('dzDel').onclick=()=>{if(!DZ.sel)return;const i=DB.design.els.findIndex(x=>x.id===DZ.sel);
  const [rm]=DB.design.els.splice(i,1);DZ.sel=null;save();dzRender();dzSyncProps();
  toast('已删除元素',()=>{DB.design.els.splice(i,0,rm);save();dzRender();});};
 $('pType').onchange=e=>dzProp(x=>x.type=e.target.value);
 $('pBind').onchange=e=>dzProp(x=>x.bind=e.target.value);
 $('pText').oninput=e=>dzProp(x=>x.text=e.target.value);
 $('pFont').onchange=e=>dzProp(x=>x.font=e.target.value);
 $('pSize').oninput=e=>dzProp(x=>x.size=Math.max(1,parseFloat(e.target.value)||3));
 $('pColor').oninput=e=>dzProp(x=>x.color=e.target.value);
 $('pAlign').onchange=e=>dzProp(x=>x.align=e.target.value);
 $('pX').oninput=e=>dzProp(x=>x.x=parseFloat(e.target.value)||0);
 $('pY').oninput=e=>dzProp(x=>x.y=parseFloat(e.target.value)||0);
 $('pW').oninput=e=>dzProp(x=>x.w=Math.max(2,parseFloat(e.target.value)||10));
 $('pBold').onclick=()=>dzProp(x=>x.bold=!x.bold);
 $('pItal').onclick=()=>dzProp(x=>x.ital=!x.ital);
 $('pUpload').onchange=async e=>{const f=e.target.files[0];if(!f)return;
  const rd=new FileReader();rd.onload=async()=>{const name=f.name.replace(/\.[^.]+$/,'');
   try{const ff=new FontFace(name,'url('+rd.result+')');await ff.load();document.fonts.add(ff);
    DB.fonts.push({name,data:rd.result});save();dzFonts();$('pFont').value=name;dzProp(x=>x.font=name);
    toast('字体已上传: '+name);beep('ok');}catch(err){beep('err');toast('字体加载失败');}};
  rd.readAsDataURL(f);e.target.value='';};
 $('dzReset').onclick=()=>msg('?','恢复默认票面布局?','yn',()=>{DB.design=seed().design;save();DZ.sel=null;
  $('dzPaperSel').value=DB.design.w+'x'+DB.design.h;dzRender();dzSyncProps();toast('已恢复默认布局');});
 $('dzExport').onclick=()=>{const blob=new Blob([JSON.stringify(DB.design,null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='ticket-design.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast('已导出 ticket-design.json');};
 $('dzTest').onclick=()=>{const w=win(SESS&&SESS.winId)||DB.windows[0];localPrint(w,[dzSampleTicket()]);};
 dzRender();dzSyncProps();}
