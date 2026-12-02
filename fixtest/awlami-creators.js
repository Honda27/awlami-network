/* Awlami Creators platform (منصة المبدعين). Additive module, loaded by one line in index.html.
   Creator profile + published works (links to the creator's own content). No payments, no earnings, no auto-posting.
   Reads creators/works where active==true. Writes need a verified, adult, non-private account (enforced by the rules). */
(function(){
  'use strict';
  if (window.__awlamiCr) return; window.__awlamiCr = true;
  var CFG = {apiKey:'AIzaSyA04ouAcwWskWTvmwjPCyLtjtvCXE_2Wf0',authDomain:'olami-family.firebaseapp.com',projectId:'olami-family',storageBucket:'olami-family.firebasestorage.app',messagingSenderId:'884028507726',appId:'1:884028507726:web:f6cf0b6bb7240bb8d2651f'};
  var BASE='https://www.gstatic.com/firebasejs/10.12.2/';
  var CATS={video:'فيديو',writing:'كتابة',design:'تصميم',audio:'صوت وبودكاست',edu:'تعليم',games:'ألعاب',other:'أخرى'};
  var URLRE=/^https?:\/\/[^ ]+[.][^ ]{2,}$/;
  var db=null, auth=null, me=null, started=false;
  function $(t,c,h){var e=document.createElement(t); if(c)e.className=c; if(h!=null)e.textContent=h; return e;}
  function load(src){return new Promise(function(ok,no){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
  function ms(t){return t&&t.toMillis?t.toMillis():0;}
  function ago(t){var m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<1?'الآن':m<60?'منذ '+m+' د':m<1440?'منذ '+Math.round(m/60)+' س':'منذ '+Math.round(m/1440)+' يوم';}
  function canWrite(){return !!(me&&!me.isAnonymous&&me.emailVerified);}
  function host(u){try{return new URL(u).hostname.replace(/^www\./,'');}catch(e){return '';}}
  function css(){
    if(document.getElementById('cr-css'))return;
    var s=document.createElement('style');s.id='cr-css';s.textContent=
    '.cr-bg{position:fixed;inset:0;z-index:96;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center}'+
    '.cr-sheet{width:100%;max-width:520px;height:86vh;overflow:auto;background:#0b0b0d;color:#f3ecd6;border:1px solid #d4af37;border-bottom:0;border-radius:16px 16px 0 0;padding:14px 14px 24px;direction:rtl;font-family:system-ui,"Segoe UI",Tahoma,sans-serif;box-sizing:border-box}'+
    '.cr-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}.cr-hd b{color:#f0cf6a;font-size:17px}'+
    '.cr-x{background:none;border:0;color:#f0cf6a;font-size:24px;cursor:pointer;line-height:1}'+
    '.cr-tabs{display:flex;gap:6px;margin:6px 0 10px}.cr-tab{flex:1;background:#141417;border:1px solid #3a321a;color:#cfc6aa;border-radius:10px;padding:8px 2px;font-size:14px;cursor:pointer}.cr-tab.on{border-color:#d4af37;color:#f0cf6a;background:#1c1a12}'+
    '.cr-chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}.cr-chip{flex:none;background:#141417;border:1px solid #3a321a;color:#cfc6aa;border-radius:16px;padding:5px 12px;font-size:13px;cursor:pointer}.cr-chip.on{border-color:#d4af37;color:#0b0b0d;background:#d4af37}'+
    '.cr-fab{position:fixed;right:12px;bottom:138px;z-index:60;width:44px;height:44px;border-radius:50%;border:1px solid #d4af37;background:#0b0b0d;color:#f0cf6a;font-size:19px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.5)}'+
    '.cr-card{background:#141417;border:1px solid #2c2714;border-radius:12px;padding:11px 12px;margin:8px 0;cursor:pointer}.cr-card h4{margin:0 0 4px;font-size:16px;color:#f3ecd6;line-height:1.4}'+
    '.cr-meta{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;color:#9a9078}.cr-host{color:#f0cf6a;direction:ltr;unicode-bidi:plaintext}'+
    '.cr-d{font-size:14px;line-height:1.7;color:#d9d0b4;margin:6px 0;white-space:pre-wrap;word-break:break-word;unicode-bidi:plaintext}'+
    '.cr-in{width:100%;box-sizing:border-box;padding:11px 12px;border-radius:10px;border:1px solid #6b5a22;background:#141417;color:#f3ecd6;font-size:16px;direction:rtl;margin:4px 0 8px;font-family:inherit}'+
    '.cr-lb{font-size:13px;color:#d4af37;margin-top:6px}.cr-btn{background:#d4af37;color:#0b0b0d;border:0;border-radius:10px;padding:11px 16px;font-size:15px;font-weight:700;cursor:pointer;text-decoration:none;display:inline-block}.cr-btn.g{background:none;border:1px solid #6b5a22;color:#f0cf6a;font-weight:400;padding:7px 12px;font-size:13px}'+
    '.cr-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.cr-mut{color:#9a9078;padding:16px 4px;font-size:14px;line-height:1.7}.cr-err{color:#ff8a7a;font-size:13px;margin-top:6px;line-height:1.6}.cr-ok{color:#8fd19e;font-size:13px;margin-top:6px}'+
    '.cr-note{font-size:12.5px;color:#9a9078;line-height:1.6;margin-top:8px}';
    document.head.appendChild(s);
  }
  var S=null;
  function open(){
    css(); close();
    var bg=$('div','cr-bg'),sh=$('div','cr-sheet'),hd=$('div','cr-hd'),x=$('button','cr-x','×');
    x.setAttribute('aria-label','إغلاق');hd.appendChild($('b','','🎬 منصة المبدعين'));hd.appendChild(x);sh.appendChild(hd);
    var tabs=$('div','cr-tabs'),body=$('div');sh.appendChild(tabs);sh.appendChild(body);bg.appendChild(sh);
    x.onclick=close;bg.onclick=function(e){if(e.target===bg)close();};document.body.appendChild(bg);
    S={bg:bg,body:body,tabs:tabs,tab:'browse',cat:'all',list:null};
    show('browse');
  }
  function close(){if(S){S.bg.remove();S=null;}}
  function paintTabs(){
    S.tabs.textContent='';
    [['browse','أعمال المبدعين'],['profile','ملفي'],['works','أعمالي']].forEach(function(t){
      var b=$('button','cr-tab'+(S.tab===t[0]?' on':''),t[1]);b.onclick=function(){show(t[0]);};S.tabs.appendChild(b);
    });
  }
  function show(tab){S.tab=tab;paintTabs();S.body.textContent='';if(tab==='browse')browse();else if(tab==='profile')profile();else works();}
  function needAccount(){
    var d=$('div','cr-mut');
    d.textContent=(!me||me.isAnonymous)?'سجّل الدخول بحسابك الأول عشان تنضم كمبدع وتنشر أعمالك.':'الحساب لازم يكون موثّق (البريد متفعّل) وبالغ وغير خاص عشان تنضم كمبدع.';
    return d;
  }
  function errMsg(e){return e&&e.code==='permission-denied'?'الحساب مش مؤهّل للعملية دي (لازم حساب موثّق وبالغ وغير خاص، وملف مبدع مفعّل للنشر).':'حصل خطأ. جرّب تاني.';}
  // ---- browse ----
  function browse(){
    var body=S.body,chips=$('div','cr-chips');
    [['all','الكل']].concat(Object.keys(CATS).map(function(k){return [k,CATS[k]];})).forEach(function(c){
      var b=$('button','cr-chip'+(S.cat===c[0]?' on':''),c[1]);
      b.onclick=function(){S.cat=c[0];[].forEach.call(chips.children,function(x){x.className='cr-chip'+(x===b?' on':'');});if(S.list)paintList();};
      chips.appendChild(b);
    });
    body.appendChild(chips);
    var list=$('div');body.appendChild(list);S.listEl=list;list.appendChild($('div','cr-mut','جاري التحميل...'));
    db.collection('works').where('active','==',true).limit(60).get().then(function(snap){
      if(!S||S.tab!=='browse')return;
      var a=[];snap.forEach(function(d){var v=d.data();v.id=d.id;a.push(v);});
      a.sort(function(x,y){return ms(y.createdAt)-ms(x.createdAt);});S.list=a;paintList();
    }).catch(function(){if(!S||S.tab!=='browse')return;list.textContent='';list.appendChild($('div','cr-err','تعذّر تحميل الأعمال. جرّب تاني بعد شوية.'));});
  }
  function paintList(){
    var l=S.listEl;l.textContent='';
    var a=(S.list||[]).filter(function(v){return S.cat==='all'||v.cat===S.cat;});
    if(!a.length){l.appendChild($('div','cr-mut',S.list&&S.list.length?'مفيش أعمال في القسم ده لسه.':'مفيش أعمال منشورة لسه. كن أول مبدع ينشر من «ملفي» ثم «أعمالي».'));return;}
    a.forEach(function(v){
      var c=$('div','cr-card');c.appendChild($('h4','',v.title||''));
      var m=$('div','cr-meta');m.appendChild($('span','',(v.cname||'مبدع')+' · '+(CATS[v.cat]||'أخرى')));m.appendChild($('span','cr-host',host(v.url)));c.appendChild(m);
      c.onclick=function(){detail(v);};l.appendChild(c);
    });
  }
  function detail(v){
    var body=S.body;body.textContent='';
    var back=$('button','cr-btn g','← رجوع');back.onclick=function(){show('browse');};body.appendChild(back);
    body.appendChild($('h4','',v.title||'')).style.cssText='font-size:18px;color:#f0cf6a;margin:12px 0 4px';
    body.appendChild($('div','cr-meta',(v.cname||'مبدع')+' · '+(CATS[v.cat]||'أخرى')+(v.createdAt?' · '+ago(ms(v.createdAt)):'')));
    body.appendChild($('div','cr-d',v.desc||''));
    if(URLRE.test(v.url||'')){
      var a=$('a','cr-btn','افتح العمل ↗');a.href=v.url;a.target='_blank';a.rel='noopener noreferrer nofollow';a.style.marginTop='10px';body.appendChild(a);
      body.appendChild($('div','cr-note','رابط خارجي ('+host(v.url)+'). المبدع هو المسؤول عن محتواه وأولامي ما بتراجعوش مسبقاً.'));
    }
  }
  // ---- my creator profile ----
  function profile(){
    var body=S.body;
    if(!canWrite()){body.appendChild(needAccount());return;}
    body.appendChild($('div','cr-mut','جاري التحميل...'));
    db.collection('creators').doc(me.uid).get().then(function(d){
      if(!S||S.tab!=='profile')return;body.textContent='';
      pform(body,d&&d.exists?d.data():null);
    }).catch(function(){if(!S||S.tab!=='profile')return;body.textContent='';body.appendChild($('div','cr-err','تعذّر تحميل ملفك.'));});
  }
  function pform(body,cur){
    var box=$('div','cr-card');box.style.cursor='default';body.appendChild(box);
    box.appendChild($('div','cr-d',cur?(cur.active?'ملفك منشور. أعمالك بتظهر للزوار.':'ملفك مخفي. مفيش أعمال بتظهر.'):'انضم كمبدع عشان تنشر أعمالك (روابط لمحتواك) في أولامي. مفيش أي أرباح أو دفع في النسخة دي.'));
    function fld(lb,el){el.setAttribute('dir','rtl');box.appendChild($('div','cr-lb',lb));box.appendChild(el);return el;}
    var name=$('input','cr-in');name.maxLength=60;name.value=cur?cur.name:'';name.placeholder='اسمك كمبدع';fld('اسم المبدع',name);
    var cat=$('select','cr-in');Object.keys(CATS).forEach(function(k){var o=$('option','',CATS[k]);o.value=k;cat.appendChild(o);});if(cur)cat.value=cur.cat;fld('مجالك',cat);
    var bio=$('textarea','cr-in');bio.rows=3;bio.maxLength=300;bio.value=cur?cur.bio:'';bio.placeholder='نبذة قصيرة عنك وعن اللي بتقدّمه';fld('نبذة',bio);
    var link=$('input','cr-in');link.type='url';link.maxLength=200;link.value=cur?cur.link:'';link.placeholder='https:// (اختياري)';link.setAttribute('dir','ltr');fld('رابط قناتك أو موقعك',link);
    var msg=$('div'),row=$('div','cr-row'),ok=$('button','cr-btn',cur?'حفظ':'انضم كمبدع');row.appendChild(ok);
    var tg=null;if(cur){tg=$('button','cr-btn g',cur.active?'إخفاء ملفي':'إظهار ملفي');row.appendChild(tg);}
    box.appendChild(row);box.appendChild(msg);
    function save(active,btn){
      msg.className='cr-err';msg.textContent='';
      var n=name.value.trim(),b=bio.value.trim(),l=link.value.trim();
      if(n.length<2){msg.textContent='الاسم لازم حرفين على الأقل.';return;}
      if(/[<>]/.test(n+b)){msg.textContent='ممنوع علامتي < و >.';return;}
      if(l&&!URLRE.test(l)){msg.textContent='الرابط لازم يبدأ بـ https:// وصحيح.';return;}
      btn.disabled=true;
      var data={name:n,bio:b,cat:cat.value,link:l,active:active};
      var ref=db.collection('creators').doc(me.uid);
      (cur?ref.update({name:data.name,bio:data.bio,cat:data.cat,link:data.link,active:data.active,createdAt:cur.createdAt}):ref.set(Object.assign({createdAt:firebase.firestore.FieldValue.serverTimestamp()},data)))
      .then(function(){S.body.textContent='';return db.collection('creators').doc(me.uid).get();})
      .then(function(d){S.list=null;pform(S.body,d.exists?d.data():null);var o=$('div','cr-ok','اتحفظ.');S.body.insertBefore(o,S.body.firstChild);})
      .catch(function(e){btn.disabled=false;msg.textContent=errMsg(e);});
    }
    ok.onclick=function(){save(cur?cur.active:true,ok);};
    if(tg)tg.onclick=function(){save(!cur.active,tg);};
  }
  // ---- my works ----
  function works(){
    var body=S.body;
    if(!canWrite()){body.appendChild(needAccount());return;}
    body.appendChild($('div','cr-mut','جاري التحميل...'));
    db.collection('creators').doc(me.uid).get().then(function(d){
      if(!S||S.tab!=='works')return;body.textContent='';
      if(!d||!d.exists||!d.data().active){body.appendChild($('div','cr-mut','لازم تنضم كمبدع وملفك يكون منشور الأول. روح تبويب «ملفي».'));return;}
      wlist(body,d.data());
    }).catch(function(){if(!S||S.tab!=='works')return;body.textContent='';body.appendChild($('div','cr-err','تعذّر التحميل.'));});
  }
  function wlist(body,cr){
    var f=$('div');body.appendChild(f);
    var add=$('button','cr-btn','+ أضف عمل');add.onclick=function(){wform(f,add,cr);};body.appendChild(add);
    var l=$('div');body.appendChild(l);l.appendChild($('div','cr-mut','جاري التحميل...'));
    function paint(){
      db.collection('works').where('owner','==',me.uid).limit(50).get().then(function(snap){
        if(!S||S.tab!=='works')return;var a=[];snap.forEach(function(d){var v=d.data();v.id=d.id;a.push(v);});
        a.sort(function(x,y){return ms(y.createdAt)-ms(x.createdAt);});l.textContent='';
        if(!a.length){l.appendChild($('div','cr-mut','لسه ما نشرتش أي عمل.'));return;}
        a.forEach(function(v){
          var c=$('div','cr-card');c.style.cursor='default';c.appendChild($('h4','',v.title));
          var m=$('div','cr-meta');m.appendChild($('span','',(CATS[v.cat]||'أخرى')+' · '+(v.active?'منشور':'مخفي')));m.appendChild($('span','cr-host',host(v.url)));c.appendChild(m);
          var r=$('div','cr-row'),tg=$('button','cr-btn g',v.active?'إخفاء':'نشر'),dl=$('button','cr-btn g','حذف');
          tg.onclick=function(){tg.disabled=true;db.collection('works').doc(v.id).update({owner:v.owner,cname:v.cname,title:v.title,desc:v.desc,url:v.url,cat:v.cat,createdAt:v.createdAt,active:!v.active}).then(paint).catch(function(e){tg.disabled=false;c.appendChild($('div','cr-err',errMsg(e)));});};
          dl.onclick=function(){if(!confirm('تحذف العمل ده؟'))return;db.collection('works').doc(v.id).delete().then(paint).catch(function(e){c.appendChild($('div','cr-err',errMsg(e)));});};
          r.appendChild(tg);r.appendChild(dl);c.appendChild(r);l.appendChild(c);
        });
      }).catch(function(){l.textContent='';l.appendChild($('div','cr-err','تعذّر تحميل أعمالك.'));});
    }
    S.refreshWorks=paint;paint();
  }
  function wform(f,addBtn,cr){
    f.textContent='';addBtn.style.display='none';
    var box=$('div','cr-card');box.style.cursor='default';f.appendChild(box);
    function fld(lb,el){el.setAttribute('dir','rtl');box.appendChild($('div','cr-lb',lb));box.appendChild(el);return el;}
    var title=$('input','cr-in');title.maxLength=80;title.placeholder='عنوان العمل';fld('العنوان',title);
    var cat=$('select','cr-in');Object.keys(CATS).forEach(function(k){var o=$('option','',CATS[k]);o.value=k;cat.appendChild(o);});cat.value=cr.cat;fld('القسم',cat);
    var url=$('input','cr-in');url.type='url';url.maxLength=300;url.placeholder='https://...';url.setAttribute('dir','ltr');fld('رابط العمل',url);
    var desc=$('textarea','cr-in');desc.rows=3;desc.maxLength=500;desc.placeholder='وصف قصير';fld('الوصف',desc);
    var msg=$('div'),row=$('div','cr-row'),ok=$('button','cr-btn','نشر العمل'),no=$('button','cr-btn g','إلغاء');row.appendChild(ok);row.appendChild(no);box.appendChild(row);box.appendChild(msg);
    no.onclick=function(){f.textContent='';addBtn.style.display='';};
    ok.onclick=function(){
      msg.className='cr-err';msg.textContent='';
      var t=title.value.trim(),d=desc.value.trim(),u=url.value.trim();
      if(t.length<3){msg.textContent='العنوان لازم 3 حروف على الأقل.';return;}
      if(/[<>]/.test(t+d)){msg.textContent='ممنوع علامتي < و >.';return;}
      if(!URLRE.test(u)){msg.textContent='الرابط لازم يبدأ بـ https:// وصحيح.';return;}
      ok.disabled=true;
      db.collection('works').add({owner:me.uid,cname:cr.name,title:t.slice(0,80),desc:d.slice(0,500),url:u.slice(0,300),cat:cat.value,active:true,createdAt:firebase.firestore.FieldValue.serverTimestamp()})
      .then(function(){f.textContent='';addBtn.style.display='';S.list=null;if(S.refreshWorks)S.refreshWorks();})
      .catch(function(e){ok.disabled=false;msg.textContent=errMsg(e);});
    };
  }
  // ---- entry points ----
  function hook(){
    new MutationObserver(function(){
      var m=document.querySelector('.nx-menu');
      if(m&&!m.querySelector('[data-cr]')){
        var b=$('button','nx-mi','🎬  منصة المبدعين');b.setAttribute('data-cr','1');
        b.onclick=function(){m.remove();open();};m.appendChild(b);
      }
    }).observe(document.body,{childList:true});
  }
  var fab=null;
  function paintFab(){
    var signed=me&&!me.isAnonymous;
    if(signed){if(fab){fab.remove();fab=null;}return;}
    if(fab||!document.body)return;css();
    fab=$('button','cr-fab','\uD83C\uDFAC');fab.setAttribute('aria-label','منصة المبدعين');fab.onclick=function(){open();};document.body.appendChild(fab);
  }
  function onUser(u){me=u||null;paintFab();}
  function init(){
    if(started)return;started=true;hook();
    var p=(window.__awlFBp||Promise.resolve()).then(function(){if(window.firebase&&firebase.firestore&&firebase.auth)return;return load(BASE+'firebase-app-compat.js').then(function(){return Promise.all([load(BASE+'firebase-auth-compat.js'),load(BASE+'firebase-firestore-compat.js')]);})});
    p.then(function(){
      var app=firebase.apps.length?firebase.app():firebase.initializeApp(CFG);
      auth=firebase.auth(app);db=firebase.firestore(app);paintFab();auth.onAuthStateChanged(onUser);
    }).catch(function(){});
  }
  window.AwlamiCreators={open:function(){if(db)open();},_force:function(u,d){me=u;db=d;hook();paintFab();}};
  if(document.readyState==='complete')init();else window.addEventListener('load',init);
})();
