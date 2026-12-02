/* 认证闸：工号+密码 → Firebase Auth（email = 工号@trs.sim）→ RTDB clerks/{uid} 角色/状态 */
(function(){
  var ok=false;
  try{
    if(window.firebase&&window.FIREBASE_CONFIG&&!/PASTE_/.test(window.FIREBASE_CONFIG.apiKey)){
      if(!firebase.apps.length)firebase.initializeApp(window.FIREBASE_CONFIG);
      ok=true;
    }
  }catch(e){ok=false;}
  var AU=window.AU={ok:ok,user:null,profile:null,role:'',approved:false,loaded:false,uidNo:''};
  function emailOf(uidNo){return String(uidNo||'').trim().toLowerCase()+'@trs.sim';}
  AU.login=function(uidNo,pw){
    if(!ok)return Promise.reject(new Error('CONFIG'));
    return firebase.auth().signInWithEmailAndPassword(emailOf(uidNo),pw);
  };
  AU.signOut=function(){return firebase.auth().signOut();};
  AU.start=function(cb){
    if(!ok){cb('config');return;}
    firebase.auth().onAuthStateChanged(function(u){
      AU.user=u;
      if(!u){AU.profile=null;AU.role='';AU.approved=false;AU.loaded=true;cb(null);return;}
      var r=firebase.database().ref('trs/clerks/'+u.uid);
      r.on('value',function(s){
        AU.profile=s.val()||null;
        AU.role=AU.profile?AU.profile.role:'';
        AU.approved=!!(AU.profile&&AU.profile.status==='approved');
        AU.uidNo=AU.profile?AU.profile.uidNo:'';
        AU.loaded=true;cb(AU);
      },function(){AU.loaded=true;cb('denied-read');});
    });
  };
  AU.require=function(role,cb){
    AU.start(function(st){
      if(st==='config')return cb('config');
      if(st==='denied-read')return cb('denied');
      if(!st||!st.user)return cb('anon');
      if(!st.profile)return cb('noprofile');
      if(!st.approved)return cb('pending');
      if(role==='admin'&&st.role!=='admin')return cb('denied');
      cb(null,st);
    });
  };
})();
