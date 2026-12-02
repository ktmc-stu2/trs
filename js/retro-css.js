/*  Retro 样式 fallback 载体 v4 —— 仅当 css/retro.css 未生效时由 db.js 注入。
    请勿删改末尾 sentinel 注释，db.js 用它检测档案是否被截断。 */
window.RETRO_SENTINEL='__RETRO_END_v4__';
window.RETRO_CSS=`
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
/*__RETRO_END_v4__*/
`;
