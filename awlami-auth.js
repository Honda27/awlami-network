/* Awlami Auth: real email/password accounts with email verification. Additive module, one line in index.html.
   Reuses the existing Firebase app/session (project olami-family). Does not touch the main bundle. */
(function(){
  'use strict';
  if (window.__awlamiAuth) return; window.__awlamiAuth = true;
  var CFG = {apiKey:'AIzaSyA04ouAcwWskWTvmwjPCyLtjtvCXE_2Wf0',authDomain:'olami-family.firebaseapp.com',projectId:'olami-family',storageBucket:'olami-family.firebasestorage.app',messagingSenderId:'884028507726',appId:'1:884028507726:web:f6cf0b6bb7240bb8d2651f'};
  var V='10.12.2', BASE='https://www.gstatic.com/firebasejs/'+V+'/';
  var VERIFY_URL='https://honda27.github.io/awlami-network/verify.html';
  var auth=null, db=null, me=null, ui={}, listeners=[], resendAt=0;

  function load(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
  function el(tag, cls, text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  function errAr(code){
    var m={
      'auth/email-already-in-use':'الإيميل ده مسجل قبل كده. جرّب تدخل بيه.',
      'auth/invalid-email':'صيغة الإيميل مش صحيحة.',
      'auth/weak-password':'كلمة السر ضعيفة — ٦ حروف على الأقل.',
      'auth/user-not-found':'مفيش حساب بالإيميل ده. أنشئ حسابًا جديدًا.',
      'auth/wrong-password':'كلمة السر غلط.',
      'auth/invalid-credential':'بيانات الدخول غير صحيحة. تأكد من الإيميل وكلمة السر.',
      'auth/too-many-requests':'محاولات كثيرة. استنى شوية وحاول تاني.',
      'auth/operation-not-allowed':'التسجيل بالإيميل لسه مش متفعّل. جرّب بعدين.',
      'auth/network-request-failed':'مفيش اتصال بالشبكة. تأكد من النت.'
    };
    return m[code]||'حصل خطأ ('+(code||'غير معروف')+'). حاول تاني.';
  }
  function say(msg, kind){ui.msg.textContent=msg;ui.msg.className='aw-auth-msg '+(kind||'');}
  function notify(){listeners.forEach(function(f){try{f(me);}catch(e){}});}

  function css(){
    var s=el('style');s.textContent=[
      '.aw-auth-btn{position:fixed;bottom:18px;left:18px;z-index:9998;min-width:52px;height:52px;border-radius:26px;border:none;background:#17855c;color:#fff;font-family:inherit;font-size:15px;font-weight:700;padding:0 18px;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.4);display:flex;align-items:center;gap:8px;}',
      '.aw-auth-btn.dot::after{content:"";width:9px;height:9px;border-radius:50%;background:#ffd25e;}',
      '.aw-auth-panel{position:fixed;bottom:82px;left:18px;z-index:9999;width:min(340px,calc(100vw - 36px));background:#0f2a21;border:1px solid #1c4034;border-radius:18px;padding:18px;color:#eaf5f0;font-family:inherit;box-shadow:0 14px 44px rgba(0,0,0,.5);direction:rtl;}',
      '.aw-auth-panel h2{margin:0 0 4px;font-size:18px;color:#5ee0a8;}',
      '.aw-auth-tabs{display:flex;gap:8px;margin:10px 0 12px;}',
      '.aw-auth-tabs button{flex:1;padding:8px;border-radius:10px;border:1px solid #1c4034;background:transparent;color:#bcd6cc;font-family:inherit;font-size:14px;cursor:pointer;}',
      '.aw-auth-tabs button.on{background:#17855c;color:#fff;border-color:#17855c;}',
      '.aw-auth-panel input{width:100%;box-sizing:border-box;margin:5px 0;padding:11px 12px;border-radius:10px;border:1px solid #1c4034;background:#0a1f18;color:#eaf5f0;font-family:inherit;font-size:14px;direction:rtl;}',
      '.aw-auth-panel input:focus{outline:2px solid #17855c;}',
      '.aw-auth-go{width:100%;margin-top:10px;padding:12px;border-radius:12px;border:none;background:#17855c;color:#fff;font-family:inherit;font-size:15px;font-weight:700;cursor:pointer;}',
      '.aw-auth-go:disabled{opacity:.5;cursor:default;}',
      '.aw-auth-msg{min-height:20px;margin-top:8px;font-size:13px;line-height:1.7;color:#bcd6cc;}',
      '.aw-auth-msg.err{color:#ff9b8a;}.aw-auth-msg.ok{color:#5ee0a8;}',
      '.aw-auth-alt{margin-top:10px;text-align:center;font-size:13px;color:#6f8d82;}',
      '.aw-auth-alt button{background:none;border:none;color:#5ee0a8;font-family:inherit;font-size:13px;cursor:pointer;text-decoration:underline;}',
      '.aw-auth-row{display:flex;gap:8px;margin-top:10px;}',
      '.aw-auth-row button{flex:1;padding:10px;border-radius:10px;border:1px solid #1c4034;background:transparent;color:#bcd6cc;font-family:inherit;font-size:13px;cursor:pointer;}',
      '.aw-auth-row button.main{background:#17855c;color:#fff;border-color:#17855c;}',
      '.aw-auth-close{position:absolute;top:10px;left:12px;background:none;border:none;color:#6f8d82;font-size:18px;cursor:pointer;}'
    ].join('\n');
    return s;
  }

  function mountBtn(){
    if(ui.btn)return;
    ui.btn=el('button','aw-auth-btn','حسابي');
    ui.btn.addEventListener('click',function(){ui.panel?closePanel():openPanel();});
    document.body.appendChild(ui.btn);
  }
  function paintBtn(){
    if(!ui.btn)return;
    if(me&&me.emailVerified){ui.btn.textContent=(me.displayName||me.email||'حسابي').slice(0,12);ui.btn.classList.remove('dot');}
    else if(me){ui.btn.textContent='حسابي';ui.btn.classList.add('dot');}
    else{ui.btn.textContent='دخول';ui.btn.classList.remove('dot');}
  }
  function closePanel(){if(ui.panel){ui.panel.remove();ui.panel=null;}}

  function field(ph,type){var i=el('input');i.placeholder=ph;i.type=type||'text';return i;}
  function openPanel(){
    closePanel();
    var p=el('div','aw-auth-panel');
    var x=el('button','aw-auth-close','✕');x.addEventListener('click',closePanel);p.appendChild(x);
    ui.msg=el('div','aw-auth-msg','');
    if(me&&me.emailVerified){
      p.appendChild(el('h2',null,'أهلًا '+(me.displayName||''))); 
      p.appendChild(el('div','aw-auth-msg',me.email||''));
      var row=el('div','aw-auth-row');
      var out=el('button',null,'تسجيل الخروج');out.addEventListener('click',function(){auth.signOut();closePanel();});
      row.appendChild(out);p.appendChild(row);
    } else if(me){
      p.appendChild(el('h2',null,'أكّد بريدك الإلكتروني'));
      p.appendChild(el('div','aw-auth-msg','بعثنا رسالة تأكيد على '+(me.email||'')+'. افتح الرابط اللي فيها وبعدها اضغط «حدّث الحالة».'));
      var r2=el('div','aw-auth-row');
      var re=el('button','main','إعادة إرسال رسالة التأكيد');
      re.addEventListener('click',function(){
        var now=Date.now();if(now<resendAt){say('استنى '+Math.ceil((resendAt-now)/1000)+' ثانية قبل إعادة الإرسال.','err');return;}
        re.disabled=true;
        me.sendEmailVerification({url:VERIFY_URL}).then(function(){resendAt=Date.now()+60000;say('اتبعتت رسالة تأكيد جديدة.','ok');re.disabled=false;})
          .catch(function(e){say(errAr(e&&e.code),'err');re.disabled=false;});
      });
      var rf=el('button',null,'حدّث الحالة');
      rf.addEventListener('click',function(){me.reload().then(function(){if(me.emailVerified){notify();closePanel();openPanel();paintBtn();}else{say('لسه مش مؤكد — افتح الرابط من بريدك الأول.','err');}});});
      var o2=el('button',null,'خروج');o2.addEventListener('click',function(){auth.signOut();closePanel();});
      r2.appendChild(re);r2.appendChild(rf);r2.appendChild(o2);
      p.appendChild(r2);p.appendChild(ui.msg);
    } else {
      p.appendChild(el('h2',null,'حساب أولامي'));
      var tabs=el('div','aw-auth-tabs');
      var tIn=el('button','on','دخول'),tUp=el('button',null,'حساب جديد');
      tabs.appendChild(tIn);tabs.appendChild(tUp);p.appendChild(tabs);
      var name=field('الاسم'),mail=field('الإيميل','email'),pass=field('كلمة السر','password'),pass2=field('تأكيد كلمة السر','password');
      var go=el('button','aw-auth-go','دخول');
      var alt=el('div','aw-auth-alt');var altB=el('button',null,'نسيت كلمة السر؟');alt.appendChild(altB);
      var mode='in';
      function paint(){name.style.display=mode==='up'?'':'none';pass2.style.display=mode==='up'?'':'none';go.textContent=mode==='up'?'إنشاء الحساب':'دخول';tIn.className=mode==='in'?'on':'';tUp.className=mode==='up'?'on':'';alt.style.display=mode==='in'?'':'none';say('');}
      tIn.addEventListener('click',function(){mode='in';paint();});
      tUp.addEventListener('click',function(){mode='up';paint();});
      altB.addEventListener('click',function(){
        var em=mail.value.trim();if(!em){say('اكتب إيميلك الأول وبعدها اضغط «نسيت كلمة السر».','err');return;}
        auth.sendPasswordResetEmail(em,{url:VERIFY_URL}).then(function(){say('اتبعتت رسالة إعادة تعيين على '+em,'ok');}).catch(function(e){say(errAr(e&&e.code),'err');});
      });
      go.addEventListener('click',function(){
        var em=mail.value.trim(),pw=pass.value;
        say('');go.disabled=true;
        if(mode==='in'){
          auth.signInWithEmailAndPassword(em,pw).then(function(){closePanel();}).catch(function(e){say(errAr(e&&e.code),'err');}).finally(function(){go.disabled=false;});
        } else {
          var nm=name.value.trim();
          if(!nm){say('اكتب اسمك.','err');go.disabled=false;return;}
          if(pw!==pass2.value){say('كلمتا السر مش متطابقتين.','err');go.disabled=false;return;}
          auth.createUserWithEmailAndPassword(em,pw).then(function(c){
            var u=c.user;
            return u.updateProfile({displayName:nm}).catch(function(){}).then(function(){
              return u.sendEmailVerification({url:VERIFY_URL}).catch(function(){});
            }).then(function(){
              if(db){db.collection('users').doc(u.uid).set({name:nm,email:em,createdAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true}).catch(function(){});}
            });
          }).catch(function(e){say(errAr(e&&e.code),'err');}).finally(function(){go.disabled=false;});
        }
      });
      [name,mail,pass,pass2,go,alt].forEach(function(e2){p.appendChild(e2);});
      p.appendChild(ui.msg);paint();
      mail.focus();
    }
    ui.panel=p;document.body.appendChild(p);
  }

  function onUser(u){
    me=u&&!u.isAnonymous?u:null;
    paintBtn();notify();
  }
  function init(){
    Promise.resolve().then(function(){return window.firebase&&firebase.auth?null:load(BASE+'firebase-app-compat.js');})
    .then(function(){return window.firebase&&firebase.auth?null:Promise.all([load(BASE+'firebase-auth-compat.js'),load(BASE+'firebase-firestore-compat.js')]);})
    .then(function(){
      var app=firebase.apps.length?firebase.app():firebase.initializeApp(CFG);
      auth=firebase.auth(app);try{db=firebase.firestore(app);}catch(e){}
      auth.onAuthStateChanged(onUser);
      mountBtn();
    }).catch(function(){});
  }
  window.AwlamiAuth={
    user:function(){return me;},
    onChange:function(f){listeners.push(f);if(me)f(me);},
    requireVerified:function(){return me&&me.emailVerified?me:null;},
    open:function(){mountBtn();openPanel();}
  };
  if(document.readyState==='complete'||document.readyState==='interactive')init();else window.addEventListener('DOMContentLoaded',init);
})();
