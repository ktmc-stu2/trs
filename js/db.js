/* RTDB 镜像（容错挂载）+ 写入助手 + 本机站点绑定 + 共享 UI
   v4：样式自愈 —— 若 css/retro.css 未生效（404/路径/缓存/损坏），
   自动从本档内嵌的 RETRO_CSS 注入 <style>，保证 Win32 外观永不丢失。 */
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

/* ================= 内嵌样式（与 css/retro.css 同版） ================= */
const RETRO_CSS=`
:root{--bg:#c0c0c0;--face:#d4d0c8;--cell:#d8d4d0;--white:#fff;--ink:#000;--teal:#008080;--blue:#0000cc;--navy:#000080;--sel:#0a58cc;--red:#cc0000;--red2:#e00000;--yellow:#b8b800;--magenta:#c400c4;--ok:#006000;--mid:#808080;--lo:#404040;--hi:#fff;}
*,*::before,*::after{box-sizing:border-box;font-family:Arial,"SimSun","宋体","NSimSun",sans-serif;transition:none !important;animation:none !important;scroll-behavior:auto !important;}
html,body{margin:0;padding:0;}
body{background:#7d7d7d;color:var(--ink);font-size:14px;padding:12px;display:flex;justify-content:center;}
[hidden]{display:none !important;}
button{background:var(--face);border:2px solid;border-color:var(--hi) var(--lo) var(--lo) var(--hi);font-size:14px;padding:4px 14px;cursor:pointer;color:var(--ink);}
button:active:not(:disabled){border-color:var(--lo) var(--hi) var(--hi) var(--lo);transform:translate(1px,1px);}
button:focus-visible{outline:1px dotted var(--ink);outline-offset:-5px;}
button:disabled{color:var(--mid);cursor:default;}
button.pri{background:var(--teal);color:#fff;}
button.dgr{background:#a03030;color:#fff;}
input,select,textarea{background:var(--white);border:2px solid;border-color:var(--mid) var(--hi) var(--hi) var(--mid);padding:3px 6px;font-size:14px;color:var(--ink);}
input:focus,select:focus,textarea:focus{outline:1px dotted var(--ink);outline-offset:-4px;}
input.tin{background:var(--teal);color:#000;}
input.ro{background:var(--teal);color:#ff0;font-weight:700;}
input:disabled,select:disabled,textarea:disabled{background:var(--face);color:var(--mid);}
textarea{resize:vertical;line-height:1.45;}
*{scrollbar-width:thin;scrollbar-color:var(--face) var(--bg);}
::-webkit-scrollbar{width:14px;height:14px;}
::-webkit-scrollbar-track{background:var(--bg);border:1px solid var(--mid);}
::-webkit-scrollbar-thumb{background:var(--face);border:2px solid;border-color:var(--hi) var(--lo) var(--lo) var(--hi);}
::-webkit-scrollbar-thumb:hover{background:#e2ded6;}
::-webkit-scrollbar-corner{background:var(--bg);}
::selection{background:var(--sel);color:#fff;}
.win{background:var(--bg);border:2px solid;border-color:var(--hi) var(--lo) var(--lo) var(--hi);position:relative;}
.titlebar{background:var(--white);display:flex;align-items:center;gap:6px;padding:4px 8px;border-bottom:1px solid var(--mid);}
.titlebar .tt{flex:1;font-weight:700;}
.ticon{color:#802020;}
.crh{color:#c00000;font-weight:700;border:1px solid #c00000;padding:0 6px;font-size:12px;}
.wbtns b{display:inline-block;background:var(--face);border:1px solid var(--mid);margin-left:3px;padding:0 6px;font-weight:400;}
.wbtns .x{background:#c05050;color:#fff;cursor:pointer;}
.menubar{background:var(--white);display:flex;gap:13px;padding:4px 10px;border-bottom:2px solid var(--mid);align-items:center;flex-wrap:wrap;}
.mi{cursor:pointer;padding:1px 3px;}
.mi:hover,.mi.on{background:var(--sel);color:#fff;}
#clock{margin-left:auto;}
.sndBtn{padding:1px 8px;font-size:12px;}
.sndBtn.off{color:var(--red);}
.authbar{background:var(--navy);color:#fff;display:flex;gap:10px;align-items:center;padding:3px 10px;font-size:12px;}
.authbar button{padding:1px 10px;font-size:12px;}
.authbar .chip{border:1px solid #fff;padding:0 8px;}
.fbar{display:flex;gap:10px;padding:8px 10px;flex-wrap:wrap;}
.fgrp{flex:1;min-width:148px;}
.fgrp label{display:block;color:var(--teal);font-size:22px;font-weight:700;letter-spacing:2px;}
.fgrp input{width:100%;height:36px;font-size:20px;font-weight:700;}
.gridwrap{margin:0 10px;height:300px;overflow:auto;background:var(--bg);border:2px solid;border-color:var(--mid) var(--hi) var(--hi) var(--mid);}
.gridwrap:focus{outline:1px dotted #404040;outline-offset:-3px;}
table.gt{width:100%;border-collapse:collapse;font-size:13px;text-align:center;}
.gt th{background:var(--face);border:1px solid #9a9a9a;padding:3px 4px;font-weight:700;cursor:pointer;white-space:nowrap;}
.gt th:hover{background:#e4e0d8;}
.gt td{border:1px solid #b0b0b0;padding:3px 4px;background:var(--cell);white-space:nowrap;}
.gt tr.sel td{background:var(--sel);color:#fff;}
.gt tr:hover td{background:#e8e4dc;}
.gt tr.sel:hover td{background:var(--sel);}
.gt td.num{color:var(--blue);}
.gt td.rn{color:var(--red);}
.gt td.bl{color:var(--blue);}
.gt tr.off td{color:var(--mid);}
.footer{padding:6px 10px 2px;}
.sums{font-size:16px;font-weight:700;margin-bottom:6px;}
.sums b{color:var(--blue);}
.frow{display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;}
.lbl{font-weight:700;}
.lbl.blue{color:var(--blue);}
.fin{width:120px;height:26px;}
.due{margin-left:auto;color:var(--blue);font-size:18px;font-weight:700;}
.nextno{color:var(--red2);font-size:20px;font-weight:700;background:var(--white);border:2px solid;border-color:var(--mid) var(--hi) var(--hi) var(--mid);padding:2px 14px;}
.resp{text-align:right;font-size:12px;padding:2px 4px 6px;}
.menupop{position:fixed;background:var(--white);border:1px solid var(--lo);box-shadow:2px 2px 0 rgba(0,0,0,.35);min-width:210px;z-index:60;max-height:70vh;overflow:auto;}
.menupop div{padding:4px 12px;cursor:pointer;display:flex;justify-content:space-between;gap:14px;}
.menupop div:hover{background:var(--sel);color:#fff;}
.menupop div .hk{color:var(--mid);}
.menupop div:hover .hk{color:#fff;}
.dlg{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:660px;max-width:96vw;max-height:92vh;overflow:auto;background:var(--bg);border:2px solid #7aa3d4;box-shadow:3px 3px 10px rgba(0,0,0,.4);z-index:40;}
.dlg.narrow{width:540px;}
.dlg.wide{width:900px;}
.dlg.small{width:440px;}
.dtitle{background:var(--face);padding:4px 8px;font-weight:700;display:flex;justify-content:space-between;align-items:center;position:sticky;top:0;z-index:2;}
.dx{background:#d04040;color:#fff;border:1px solid #802020;padding:0 7px;cursor:pointer;}
.dbody{padding:12px;}
fieldset{border:1px solid var(--mid);padding:10px;margin:0 0 8px;}
legend{color:var(--blue);font-weight:700;padding:0 6px;}
.line{margin:6px 0;}
.bl{color:var(--blue);font-weight:700;margin-right:6px;}
.blue{color:var(--blue);}
.red{color:var(--red);}
.warnY{color:var(--yellow);font-weight:700;text-align:center;margin:8px 0;}
.warnP{color:var(--magenta);font-weight:700;text-align:center;border:1px solid var(--mid);background:var(--face);padding:4px;margin-bottom:8px;}
.cols{display:flex;gap:10px;flex-wrap:wrap;}
.cols fieldset{flex:1;min-width:200px;}
.cols label{display:block;margin:7px 0;}
.btns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;}
.btns.col{flex-direction:column;justify-content:flex-start;}
.center{text-align:center;}
.promptB{color:var(--blue);font-weight:700;font-size:16px;margin:10px 0;}
.rollbox{width:76%;margin:0 auto 12px;text-align:left;}
.setcols{display:flex;gap:10px;flex-wrap:wrap;}
.setcols .denbox{width:215px;flex:none;}
.setcols .paybox{flex:1;min-width:320px;}
.den{display:flex;justify-content:space-between;align-items:center;margin:5px 0;font-weight:700;}
.den input{width:105px;text-align:right;}
.setcols hr{border:0;border-top:1px solid var(--mid);margin:7px 0;}
.sgrid{display:grid;grid-template-columns:auto 1fr auto 1fr auto 1fr;gap:6px 8px;align-items:center;}
.sgrid span{font-weight:700;}
.teal{background:var(--teal);color:#ff0;padding:3px 8px;text-align:right;display:block;font-weight:700;}
.teal.big{font-size:15px;}
.win2{width:100%;text-align:right;}
.qtab{width:96%;margin:0 auto 10px;border-collapse:collapse;text-align:center;font-size:13px;}
.qtab th{border:1px solid var(--mid);background:var(--face);padding:4px;}
.qtab td{border:1px solid #b0b0b0;background:var(--cell);padding:3px 4px;}
.qtab td.rn{color:var(--red);}
.qtab td.bl2{color:var(--blue);}
.qtab tr.sel td{background:var(--sel);color:#fff;}
.qtab tr{cursor:pointer;}
.qsum{text-align:center;font-weight:700;margin-bottom:10px;}
.mbox{display:flex;flex-wrap:wrap;align-items:center;gap:12px;}
.micon{font-size:30px;color:#0050c8;font-weight:700;}
.mtext{flex:1;font-size:15px;}
#mbBtns{width:100%;}
.bignum{color:var(--red2);font-size:26px;font-weight:700;background:var(--white);border:2px solid;border-color:var(--mid) var(--hi) var(--hi) var(--mid);padding:4px 22px;display:inline-block;letter-spacing:1px;}
.frm{display:grid;grid-template-columns:auto minmax(0,1fr);gap:9px 12px;align-items:center;}
.frm label{font-weight:700;color:var(--navy);line-height:1.3;white-space:nowrap;}
.frm>input,.frm>select,.frm>textarea{width:100%;min-width:0;}
.frm .cell{display:flex;gap:8px;align-items:center;min-width:0;}
.frm .cell input[type=range]{flex:1;min-width:0;}
.frm .cell .pill{flex:none;min-width:46px;text-align:center;}
.frm .note{grid-column:1/-1;font-size:12px;color:var(--mid);line-height:1.5;margin:-2px 0 2px;}
.frm .full{grid-column:1/-1;}
.frm2{display:grid;grid-template-columns:auto minmax(0,1fr) auto minmax(0,1fr);gap:8px 10px;align-items:center;}
.frm2 label{font-weight:700;color:var(--navy);white-space:nowrap;}
.frm2 .full{grid-column:1/-1;}
.frm2 input,.frm2 select{width:100%;min-width:0;}
.setwrap{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px;max-width:940px;align-items:start;}
.setwrap fieldset{margin:0;height:100%;}
.listbox{height:190px;overflow:auto;border:2px solid;border-color:var(--mid) var(--hi) var(--hi) var(--mid);background:var(--white);}
.listbox div{padding:4px 10px;cursor:pointer;display:flex;gap:14px;}
.listbox div:hover{background:#e8e4dc;}
.listbox div.sel{background:var(--sel);color:#fff;}
.listbox div .c2{margin-left:auto;color:var(--mid);}
.listbox div.sel .c2{color:#fff;}
.ticket{position:relative;background:#fff;border:1px solid #999;overflow:hidden;color:#000;flex:none;}
.ticket .tel{position:absolute;line-height:1.15;white-space:nowrap;overflow:hidden;}
.ticket .tel.ed{outline:1px dashed rgba(10,88,204,.55);outline-offset:1px;cursor:move;}
.ticket .tel.ed.on{outline:2px dashed var(--sel);}
.ticket.grid{background-image:repeating-linear-gradient(0deg,transparent 0 4mm,rgba(0,128,128,.16) 4mm 4.2mm),repeating-linear-gradient(90deg,transparent 0 4mm,rgba(0,128,128,.16) 4mm 4.2mm);}
#printArea{display:none;}
.loginwin{width:780px;max-width:98vw;}
.lgbody{display:grid;grid-template-columns:1fr 310px;}
.lgleft{background:var(--teal);color:#fff;padding:22px 20px;display:flex;flex-direction:column;justify-content:space-between;min-height:340px;border-right:2px solid var(--mid);}
.lgleft h1{margin:0;font-size:30px;letter-spacing:4px;}
.lgleft .sub{font-size:14px;opacity:.9;margin-top:6px;letter-spacing:2px;}
.lgleft .meta{font-size:12px;line-height:1.9;}
.lgleft .meta b{color:#ff0;}
.lgright{padding:18px 16px;background:var(--bg);}
.lgright .frm{grid-template-columns:auto minmax(0,1fr);}
.lgright .next{margin:12px 0;text-align:center;}
.lgright .next .l{font-size:12px;color:var(--mid);font-weight:700;}
.adm{width:1200px;max-width:98vw;}
.shell{display:grid;grid-template-columns:212px minmax(0,1fr);min-height:640px;}
.rail{background:var(--face);border-right:2px solid var(--mid);padding:10px;}
.rail .grp{font-size:12px;font-weight:700;color:var(--teal);letter-spacing:2px;padding:10px 6px 4px;}
.rail button{display:block;width:100%;text-align:left;margin:3px 0;padding:7px 10px;font-size:14px;}
.rail button.on{background:var(--teal);color:#fff;}
.main{padding:14px;overflow:auto;}
.card{background:var(--bg);border:2px solid;border-color:var(--hi) var(--lo) var(--lo) var(--hi);padding:12px;margin:0 0 14px;}
.card>h3{margin:0 0 10px;font-size:16px;color:var(--navy);border-bottom:1px solid var(--mid);padding-bottom:6px;}
.ovc{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:12px;}
.ovc .k{background:var(--white);border:2px solid;border-color:var(--mid) var(--hi) var(--hi) var(--mid);padding:10px;}
.ovc .k .n{font-size:26px;font-weight:700;color:var(--blue);}
.ovc .k.ac .n{color:var(--teal);}
.ovc .k.rd .n{color:var(--red);}
.ovc .k .l{font-size:12px;color:var(--mid);font-weight:700;}
.toolbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px;}
.toolbar input[type=search]{width:210px;}
.pill{display:inline-block;width:max-content;max-width:100%;border:1px solid var(--mid);background:var(--white);padding:1px 8px;font-size:12px;white-space:nowrap;}
.pill.on{color:var(--ok);border-color:var(--ok);}
.pill.off{color:var(--red);border-color:var(--red);}
.pill.adm{color:var(--magenta);border-color:var(--magenta);}
.gt td .pill,.qtab td .pill{display:inline-block;width:max-content;min-width:0;}
.drawer{display:none;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:480px;max-width:94vw;max-height:88vh;background:var(--bg);border:2px solid #7aa3d4;box-shadow:3px 3px 10px rgba(0,0,0,.4);z-index:70;flex-direction:column;}
.drawer.on{display:flex;}
.drawer .dtitle{position:static;flex:none;}
.drawer .dbody{overflow:auto;flex:1;padding:12px;}
.dz{display:grid;grid-template-columns:minmax(0,1fr) 302px;gap:12px;}
.dzstage{background:#9a9a9a;border:2px solid;border-color:var(--mid) var(--hi) var(--hi) var(--mid);padding:20px;overflow:auto;min-height:430px;}
#dzPaper{transform-origin:0 0;margin:0 auto;width:max-content;}
.dzctl{background:var(--face);border:2px solid;border-color:var(--hi) var(--lo) var(--lo) var(--hi);padding:10px;max-height:600px;overflow:auto;}
.dzctl h4{margin:8px 0 6px;font-size:13px;color:var(--teal);letter-spacing:1px;}
.dzctl .row{display:flex;gap:6px;align-items:center;margin:5px 0;flex-wrap:wrap;}
.dzctl .row label{width:62px;font-weight:700;font-size:12px;}
.dzctl .row input[type=number]{width:70px;}
.dzctl .row input[type=text]{flex:1;min-width:90px;}
.dzctl .row input[type=file]{flex:1;min-width:0;}
.dzctl select{flex:1;min-width:0;}
#dzList{list-style:none;margin:0;padding:0;max-height:150px;overflow:auto;border:1px solid var(--mid);background:var(--white);}
#dzList li{padding:4px 8px;cursor:grab;border-bottom:1px solid var(--cell);font-size:12px;display:flex;gap:6px;}
#dzList li.on{background:var(--sel);color:#fff;}
#dzList li .g{margin-left:auto;color:var(--mid);}
.tgl{padding:3px 10px;}
.tgl.on{background:var(--teal);color:#fff;}
#toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);background:var(--navy);color:#fff;padding:9px 18px;border:2px solid;border-color:var(--hi) var(--lo) var(--lo) var(--hi);opacity:1;pointer-events:none;z-index:99;display:none;gap:12px;align-items:center;}
#toast.on{display:flex;pointer-events:auto;}
#toast button{padding:2px 10px;font-size:12px;}
.kbchip{border:1px solid #808080;background:#fff;color:#006000;padding:1px 8px;font-size:12px;font-weight:700;white-space:nowrap;}
.kbchip.busy{color:#a03030;border-color:#a03030;background:#fff0f0;}
input[type=checkbox],input[type=radio]{-webkit-appearance:none;appearance:none;width:15px;height:15px;flex:none;padding:0;background:var(--white);border:2px solid;border-color:var(--mid) var(--hi) var(--hi) var(--mid);position:relative;cursor:pointer;vertical-align:-3px;}
input[type=radio]{border-radius:50%;border-color:var(--mid);box-shadow:inset 1px 1px 0 rgba(0,0,0,.18);}
input[type=checkbox]:checked::after{content:"";position:absolute;left:2px;top:0;width:5px;height:9px;border:solid var(--ink);border-width:0 2px 2px 0;transform:rotate(45deg);}
input[type=radio]:checked::after{content:"";position:absolute;left:3px;top:3px;width:5px;height:5px;border-radius:50%;background:var(--ink);}
input[type=checkbox]:disabled,input[type=radio]:disabled{background:var(--face);cursor:default;}
input[type=checkbox]:focus,input[type=radio]:focus{outline:1px dotted var(--ink);outline-offset:2px;}
.frm input[type=checkbox],.frm input[type=radio],.frm2 input[type=checkbox],.frm2 input[type=radio],.gt input[type=checkbox]{width:15px;}
input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:22px;background:transparent;border:0;padding:0;}
input[type=range]::-webkit-slider-runnable-track{height:10px;background:var(--bg);border:2px solid;border-color:var(--mid) var(--hi) var(--hi) var(--mid);}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:20px;margin-top:-7px;background:var(--face);border:2px solid;border-color:var(--hi) var(--lo) var(--lo) var(--hi);cursor:pointer;}
input[type=range]::-webkit-slider-thumb:hover{background:#e2ded6;}
input[type=range]::-moz-range-track{height:10px;background:var(--bg);border:2px solid;border-color:var(--mid) var(--hi) var(--hi) var(--mid);}
input[type=range]::-moz-range-thumb{width:12px;height:18px;border-radius:0;background:var(--face);border:2px solid;border-color:var(--hi) var(--lo) var(--lo) var(--hi);cursor:pointer;}
input[type=range]:focus{outline:1px dotted var(--ink);outline-offset:2px;}
input[type=color]{width:46px;height:24px;padding:2px;background:var(--face);border:2px solid;border-color:var(--mid) var(--hi) var(--hi) var(--mid);cursor:pointer;}
input[type=file]{width:100%;max-width:100%;background:var(--face);border:2px solid;border-color:var(--mid) var(--hi) var(--hi) var(--mid);padding:3px;font-size:12px;}
input[type=file]::file-selector-button{background:var(--face);border:2px solid;border-color:var(--hi) var(--lo) var(--lo) var(--hi);padding:2px 10px;margin-right:8px;font:12px Arial,"SimSun";cursor:pointer;}
input[type=file]::file-selector-button:hover{background:#e2ded6;}
@media(max-width:900px){
 .shell{grid-template-columns:1fr;}
 .rail{display:flex;flex-wrap:wrap;border-right:0;border-bottom:2px solid var(--mid);}
 .rail button{width:auto;}
 .rail .grp{width:100%;}
 .dz{grid-template-columns:1fr;}
 .lgbody{grid-template-columns:1fr;}
 .lgleft{min-height:150px;border-right:0;border-bottom:2px solid var(--mid);}
 .sgrid{grid-template-columns:auto minmax(0,1fr);}
 .frm2{grid-template-columns:auto minmax(0,1fr);}
 .frm label,.frm2 label{white-space:normal;}
 .setwrap{grid-template-columns:1fr;}
 .fgrp{min-width:44%;}
 .drawer{width:94vw;}
}
@media print{
 @page{size:80mm auto;margin:0;}
 html,body{margin:0 !important;padding:0 !important;background:#fff !important;display:block !important;}
 body>*:not(#printArea){display:none !important;}
 #printArea{display:block !important;}
 #printArea .ticket{border:0;margin:0;page-break-after:always;}
 #printArea .ticket:last-child{page-break-after:auto;}
}
`;

/* ================= 样式自愈：外部 css 失效时注入内嵌版 ================= */
(function ensureRetroCSS(){
 function applied(){
  const p=document.createElement('span');p.className='kbchip';
  p.style.cssText='position:absolute;left:-9999px;top:0;';
  (document.body||document.documentElement).appendChild(p);
  const cs=getComputedStyle(p);
  const ok=cs.borderTopWidth==='1px'&&/SimSun|宋体/i.test(cs.fontFamily);
  p.remove();return ok;}
 function inject(css,src){const st=document.createElement('style');st.id='retroInjected';st.setAttribute('data-src',src);st.textContent=css;document.head.appendChild(st);}
 function warn(msg){let b=$('cssFail');
  if(!b){b=document.createElement('div');b.id='cssFail';
   b.style.cssText='position:fixed;left:0;right:0;top:0;background:#a03030;color:#fff;padding:8px 14px;font:14px Arial,"SimSun",sans-serif;z-index:999';
   document.body.appendChild(b);}
  b.style.display='block';b.textContent=msg;}
 function run(){
  if(applied())return;
  inject(RETRO_CSS,'js/db.js#RETRO_CSS');
  if(applied()){console.warn('[retro] css/retro.css 未生效，已改用 db.js 内嵌样式。请检查 css/retro.css 路径/内容/缓存。');return;}
  warn('样式注入失败：请硬刷新（Ctrl+Shift+R）并确认 js/db.js 为最新版。');}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();

/* ================= RTDB ================= */
const DB=window.DB={settings:{},stations:{},windows:{},trains:{},clerks:{},design:{w:80,h:55,els:[]},fonts:{},issued:{},voids:{},sets:{}};
const DBERR=window.DBERR={};
const R=p=>firebase.database().ref('trs/'+p);
function secApp(name){try{return firebase.app(name);}catch(e){return firebase.initializeApp(window.FIREBASE_CONFIG,name);}}
(function(){try{const orig=firebase.functions.bind(firebase);firebase.functions=function(region){return orig(region||'asia-east1');};}catch(e){}})();
/* 本机站点绑定 */
const DEVKEY='trs.device';
function getDevice(){try{return JSON.parse(localStorage.getItem(DEVKEY))||null;}catch(e){return null;}}
function setDevice(d){try{localStorage.setItem(DEVKEY,JSON.stringify(d));}catch(e){}}
function clearDevice(){try{localStorage.removeItem(DEVKEY);}catch(e){}}
function syncDeviceProfile(){const d=getDevice();if(!d||!AU||!AU.user)return Promise.resolve();
 const p={};const cur=AU.profile||{};
 if(cur.winId!==d.winId)p.winId=d.winId;
 if(cur.stationId!==d.stationId)p.stationId=d.stationId;
 if(!Object.keys(p).length)return Promise.resolve();
 return R('clerks/'+AU.user.uid).update(p).catch(()=>{});}
function deviceLabel(){const d=getDevice();if(!d)return '未绑定';
 const w=DB.windows[d.winId],s=DB.stations[d.stationId];
 return (s?s.name:'?')+'站 '+(w?w.no:'?')+'号窗口';}
/* 镜像 */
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
 let pending=paths.length,finished=false;
 const finish=()=>{if(finished)return;finished=true;paintDbErr();done&&done(Object.keys(DBERR).length?Object.assign({},DBERR):null);};
 paths.forEach(p=>{let first=true;
  R(p).on('value',s=>{delete DBERR[p];applyPath(p,s.val());if(first){first=false;if(pending>0&&--pending===0)finish();}paintDbErr();},
   e=>{DBERR[p]=(e&&e.code)||'PERMISSION_DENIED';if(first){first=false;if(pending>0&&--pending===0)finish();}paintDbErr();});});
 setTimeout(finish,9000);
}
function paintDbErr(){
 const keys=Object.keys(DBERR);let bar=$('dbErrBar');
 if(!keys.length){if(bar)bar.remove();return;}
 if(!bar){bar=document.createElement('div');bar.id='dbErrBar';
  bar.style.cssText='position:fixed;left:0;right:0;top:0;z-index:998;background:#a03030;color:#fff;padding:6px 12px;font:13px Arial,"SimSun";display:flex;gap:10px;align-items:center;flex-wrap:wrap';
  document.body.appendChild(bar);}
 bar.innerHTML='';
 const t=document.createElement('span');
 t.textContent='资料节点读取被拒：'+keys.join('、')+'（请重新发布 database.rules.json）';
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
 out.push({path:'css',state:document.getElementById('retroInjected')?'内嵌注入':'外部 css/retro.css'});
 await probe('diag/'+uid+'/probe',{ts:Date.now()});
 if(AU.role==='admin'){await probe('settings/__probe',{v:1});await probe('stations/__probe',{id:'__probe',name:'探测',on:true});}
 const d=getDevice();if(d&&d.winId)await probe('windows/'+d.winId+'/__probe',1);
 console.table(out);return out;
}
window.trsDiag=trsDiag;
/* 写入 */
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
function audit(act,detail){if(!AU.user)return;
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
/* 声音 */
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
/* 字体 */
const FONT_STACK='Arial,"SimSun","宋体","NSimSun",sans-serif';
async function ensureFonts(){for(const k in DB.fonts){const f=DB.fonts[k];try{
 if(document.fonts.check('12px "'+f.name+'"'))continue;
 const ff=new FontFace(f.name,'url('+f.data+')');await ff.load();document.fonts.add(ff);}catch(e){}}}
const fontList=()=>['default','Arial','SimSun','SimHei','KaiTi','Microsoft JhengHei'].concat(Object.keys(DB.fonts).map(k=>DB.fonts[k].name));
const fontLabel=f=>f==='default'?'Arial + 宋体 (默认)':f;
const fontCSS=f=>(!f||f==='default')?FONT_STACK:'"'+f+'",'+FONT_STACK;
/* 证件 */
const ID_TYPES=['居民身份证','护照','港澳通行证','台胞证','军官证'];
function parseID(type,no){no=String(no||'').trim().toUpperCase();
 if(type==='居民身份证'){if(!/^\d{17}[\dX]$/.test(no))return{ok:false,msg:'身份证号须为18位'};
 const b=no.slice(6,14),y=+b.slice(0,4),m=+b.slice(4,6),d=+b.slice(6,8);
 if(m<1||m>12||d<1||d>31)return{ok:false,msg:'出生日期无效'};
 const now=new Date();let age=now.getFullYear()-y;if(now.getMonth()+1<m||(now.getMonth()+1===m&&now.getDate()<d))age--;
 return{ok:true,age:age,nation:'中国',kind:age<14?'孩':(age<24?'学':'成'),sex:(+no[16]%2)?'男':'女'};}
 if(!no||no.length<5)return{ok:false,msg:'证件号过短'};
 return{ok:true,age:null,nation:type==='护照'?'':'中国',kind:'成',sex:''};}
/* 票面 */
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
/* 输入守卫 */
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
 if(e.ctrlKey||e.metaKey||e.altKey){e.stopPropagation();return;}
 if(!isTyping(e))return;
 if(KB_PASS.has(e.key)||/^F\d{1,2}$/.test(e.key))return;
 e.stopPropagation();
},true);
function kbPaint(){const c=$('kbState');if(!c)return;
 const busy=isTyping({target:document.activeElement});
 c.textContent=busy?'輸入中 · 快捷鍵暫停':'快捷鍵 就緒';
 c.title=busy?'正在输入：字母/数字快捷键已暂停（Enter / Esc / 方向键 / F1-F5 仍有效）':'快捷键已就绪';
 c.classList.toggle('busy',busy);}
function kbInit(){const bar=document.querySelector('.menubar');if(!bar||$('kbState'))return;
 const chip=document.createElement('span');chip.id='kbState';chip.className='kbchip';
 bar.insertBefore(chip,$('clock')||null);
 document.addEventListener('focusin',kbPaint);
 document.addEventListener('focusout',()=>setTimeout(kbPaint,0));
 document.addEventListener('keyup',kbPaint);
 document.addEventListener('mouseup',()=>setTimeout(kbPaint,0));
 kbPaint();}
/* 种子 */
function seedData(){const T=(code,type,from,to,dep,arr,base,cls,stops,delay)=>{const seats={};cls.forEach(c=>seats[c]={price:r5(base*MULT[c]),left:hash(code+c)%180});
  return{code:code,type:type,from:from,to:to,dep:dep,arr:arr,delay:delay||0,seats:seats,stops:stops};};
 return{
  settings:{systemName:'售票系统模拟',fault:.12,respMin:150,respMax:250,presale:10,warnMin:30,announce:'交班前请完成结账，否则下一班无法开班。'},
  stations:{s1:{id:'s1',name:'西安',code:'XAY',pinyin:'XA',office:'3947301',on:true},
   s2:{id:'s2',name:'北京西',code:'BXP',pinyin:'BJX',office:'1000101',on:true},
   s3:{id:'s3',name:'南京',code:'NJH',pinyin:'NJ',office:'3054101',on:true}},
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
