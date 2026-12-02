/* 认证闸 v2：profile 附带 bureau/stationName/nextNo 供登录页还原 */
(function(){
 var ok=false;
 try{
  if(window.firebase&&window.FIREBASE_CONFIG&&!/PASTE_/.test(window.FIREBASE_CONFIG.apiKey)){
   if(!firebase.apps.length)firebase.initializeApp(window.FIREBASE_CONFIG);
   ok=true;}
 }catch(e){ok=false;}
 var AU=window.AU={ok:ok,user:null,profile:null,role:'',approved:false,loaded:false,uidNo:''};
 function emailOf(uidNo){return String(uidNo||'').trim().toLowerCase()+'@trs.sim';}
 AU.login=function(uidNo,pw){
  if(!ok)return Promise.reject(new Error('CONFIG'));
  return firebase.auth().signInWithEmailAndPassword(emailOf(uidNo),pw);};
 AU.signOut=function(){return firebase.auth().signOut();};
 AU.start=function(cb){
  if(!ok){cb('config');return;}
  firebase.auth().onAuthStateChanged(function(u){
   AU.user=u;
   if(!u){AU.profile=null;AU.role='';AU.approved=false;AU.loaded=true;cb(null);return;}
   firebase.database().ref('trs/clerks/'+u.uid).on('value',function(s){
    AU.profile=s.val()||null;
    AU.role=AU.profile?AU.profile.role:'';
    AU.approved=!!(AU.profile&&AU.profile.status==='approved');
    AU.uidNo=AU.profile?AU.profile.uidNo:'';
    if(AU.profile&&AU.profile.winId){
     firebase.database().ref('trs/windows/'+AU.profile.winId).once('value').then(function(ws){
      var w=ws.val()||{};
      firebase.database().ref('trs/stations/'+(w.stationId||'')).once('value').then(function(ss){
       var st=ss.val()||{};
       AU.profile.bureau=st.bureau||'';AU.profile.stationName=st.name||'';
       AU.profile.nextNo=w.prefix&&w.cur?(w.prefix+String(w.cur).padStart(6,'0')):'';
       cb(AU);});}).catch(function(){cb(AU);});
    }else cb(AU);
   },function(){AU.loaded=true;cb('denied-read');});
  });};
 AU.require=function(role,cb){
  var fired=false;
  AU.start(function(st){
   if(fired)return;
   if(st==='config'){fired=true;return cb('config');}
   if(st==='denied-read'){fired=true;return cb('denied');}
   if(!st||!st.user)return;
   if(!st.profile)return;
   fired=true;
   if(!st.approved)return cb('pending');
   if(role==='admin'&&st.role!=='admin')return cb('denied');
   cb(null,st);});};
})();
