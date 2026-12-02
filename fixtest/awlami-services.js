/* Awlami Services market (سوق الخدمات). Additive module, loaded by one line in index.html.
   Reads services where active==true. Writes need a verified, adult, non-private account (enforced by the rules).
   Does not touch the main bundle or awlami-nx.js; it only adds one item to the existing menu. */
(function(){
  'use strict';
  if (window.__awlamiSvc) return; window.__awlamiSvc = true;
  var CFG = {apiKey:'AIzaSyA04ouAcwWskWTvmwjPCyLtjtvCXE_2Wf0',authDomain:'olami-family.firebaseapp.com',projectId:'olami-family',storageBucket:'olami-family.firebasestorage.app',messagingSenderId:'884028507726',appId:'1:884028507726:web:f6cf0b6bb7240bb8d2651f'};
  var BASE='https://www.gstatic.com/firebasejs/10.12.2/';
  var CATS={design:'تصميم',dev:'برمجة',writing:'كتابة وترجمة',video:'فيديو',audio:'صوت',marketing:'تسويق',edu:'تعليم',other:'أخرى'};
  var db=null, auth=null, me=null, started=false;
  function $(t,c,h){var e=document.createElement(t); if(c)e.className=c; if(h!=null)e.textContent=h; return e;}
  function load(src){return new Promise(function(ok,no){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
  function ms(t){return t&&t.toMillis?t.toMillis():0;}
  function ago(t){var m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<1?'الآن':m<60?'منذ '+m+' د':m<1440?'منذ '+Math.round(m/60)+' س':'منذ '+Math.round(m/1440)+' يوم';}
  function money(n){return (+n||0)===0?'مجاني / بالاتفاق':String(+n).replace(/\B(?=(\d{3})+(?!\d))/g,',')+' ج.م';}
  function canWrite(){return !!(me&&!me.isAnonymous&&me.emailVerified);}
  function css(){
    if(document.getElementById('svc-css'))return;
    var s=document.createElement('style');s.id='svc-css';s.textContent=
    '.sv-bg{position:fixed;inset:0;z-index:95;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center}'+
    '.sv-sheet{width:100%;max-width:520px;height:86vh;overflow:auto;background:#0b0b0d;color:#f3ecd6;border:1px solid #d4af37;border-bottom:0;border-radius:16px 16px 0 0;padding:14px 14px 24px;direction:rtl;font-family:system-ui,"Segoe UI",Tahoma,sans-serif;box-sizing:border-box}'+
    '.sv-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}.sv-hd b{color:#f0cf6a;font-size:17px}'+
    '.sv-x{background:none;border:0;color:#f0cf6a;font-size:24px;cursor:pointer;line-height:1}'+
    '.sv-tabs{display:flex;gap:6px;margin:6px 0 10px}.sv-tab{flex:1;background:#141417;border:1px solid #3a321a;color:#cfc6aa;border-radius:10px;padding:8px 2px;font-size:14px;cursor:pointer}.sv-tab.on{border-color:#d4af37;color:#f0cf6a;background:#1c1a12}'+
    '.sv-chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}.sv-chip{flex:none;background:#141417;border:1px solid #3a321a;color:#cfc6aa;border-radius:16px;padding:5px 12px;font-size:13px;cursor:pointer}.sv-chip.on{border-color:#d4af37;color:#0b0b0d;background:#d4af37}'+
    '.sv-fab{position:fixed;right:12px;bottom:88px;z-index:60;width:44px;height:44px;border-radius:50%;border:1px solid #d4af37;background:#0b0b0d;color:#f0cf6a;font-size:19px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.5)}'+
    '.sv-card{background:#141417;border:1px solid #2c2714;border-radius:12px;padding:11px 12px;margin:8px 0;cursor:pointer}.sv-card h4{margin:0 0 4px;font-size:16px;color:#f3ecd6;line-height:1.4}'+
    '.sv-meta{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;color:#9a9078}.sv-price{color:#f0cf6a;font-weight:700;font-size:14px}'+
    '.sv-d{font-size:14px;line-height:1.7;color:#d9d0b4;margin:6px 0;white-space:pre-wrap;word-break:break-word;unicode-bidi:plaintext}'+
    '.sv-in{width:100%;box-sizing:border-box;padding:11px 12px;border-radius:10px;border:1px solid #6b5a22;background:#141417;color:#f3ecd6;font-size:16px;direction:rtl;margin:4px 0 8px;font-family:inherit}'+
    '.sv-lb{font-size:13px;color:#d4af37;margin-top:6px}.sv-btn{background:#d4af37;color:#0b0b0d;border:0;border-radius:10px;padding:11px 16px;font-size:15px;font-weight:700;cursor:pointer}.sv-btn.g{background:none;border:1px solid #6b5a22;color:#f0cf6a;font-weight:400;padding:7px 12px;font-size:13px}'+
    '.sv-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.sv-mut{color:#9a9078;padding:16px 4px;font-size:14px;line-height:1.7}.sv-err{color:#ff8a7a;font-size:13px;margin-top:6px;line-height:1.6}.sv-ok{color:#8fd19e;font-size:13px;margin-top:6px}'+
    '.sv-st{display:inline-block;border-radius:8px;padding:1px 8px;font-size:12px;border:1px solid #6b5a22;color:#f0cf6a;margin-right:6px}';
    document.head.appendChild(s);
  }
  var S=null; // sheet state
  function open(){
    css(); close();
    var bg=$('div','sv-bg'),sh=$('div','sv-sheet'),hd=$('div','sv-hd'),x=$('button','sv-x','×');
    x.setAttribute('aria-label','إغلاق');hd.appendChild($('b','','🛒 سوق الخدمات'));hd.appendChild(x);sh.appendChild(hd);
    var tabs=$('div','sv-tabs'),body=$('div');sh.appendChild(tabs);sh.appendChild(body);bg.appendChild(sh);
    x.onclick=close;bg.onclick=function(e){if(e.target===bg)close();};document.body.appendChild(bg);
    S={bg:bg,body:body,tabs:tabs,tab:'browse',cat:'all',list:null};
    paintTabs();show('browse');
  }
  function close(){if(S){S.bg.remove();S=null;}}
  function paintTabs(){
    S.tabs.textContent='';
    [['browse','تصفّح'],['mine','عروضي'],['reqs','طلباتي']].forEach(function(t){
      var b=$('button','sv-tab'+(S.tab===t[0]?' on':''),t[1]);b.onclick=function(){show(t[0]);};S.tabs.appendChild(b);
    });
  }
  function show(tab){S.tab=tab;paintTabs();S.body.textContent='';if(tab==='browse')browse();else if(tab==='mine')mine();else reqs();}
  function needAccount(){
    var d=$('div','sv-mut');
    d.textContent=(!me||me.isAnonymous)?'سجّل الدخول بحسابك الأول عشان تستخدم الجزء ده.':'الحساب لازم يكون موثّق (البريد متفعّل) عشان تنشر أو تطلب خدمة.';
    return d;
  }
  // ---- browse ----
  function browse(){
    var body=S.body;
    var chips=$('div','sv-chips');
    [['all','الكل']].concat(Object.keys(CATS).map(function(k){return [k,CATS[k]];})).forEach(function(c){
      var b=$('button','sv-chip'+(S.cat===c[0]?' on':''),c[1]);
      b.onclick=function(){S.cat=c[0];[].forEach.call(chips.children,function(x){x.className='sv-chip'+(x===b?' on':'');});if(S.list)paintList();};
      chips.appendChild(b);
    });
    body.appendChild(chips);
    var list=$('div');body.appendChild(list);S.listEl=list;
    list.appendChild($('div','sv-mut','جاري التحميل...'));
    db.collection('services').where('active','==',true).limit(60).get().then(function(snap){
      if(!S||S.tab!=='browse')return;
      var a=[];snap.forEach(function(d){var v=d.data();v.id=d.id;a.push(v);});
      a.sort(function(x,y){return ms(y.createdAt)-ms(x.createdAt);});
      S.list=a;paintList();
    }).catch(function(){if(!S||S.tab!=='browse')return;list.textContent='';list.appendChild($('div','sv-err','تعذّر تحميل الخدمات. جرّب تاني بعد شوية.'));});
  }
  function paintList(){
    var l=S.listEl;l.textContent='';
    var a=(S.list||[]).filter(function(v){return S.cat==='all'||v.cat===S.cat;});
    if(!a.length){l.appendChild($('div','sv-mut',S.list&&S.list.length?'مفيش خدمات في القسم ده لسه.':'مفيش خدمات منشورة لسه. كن أول مقدّم خدمة من «عروضي».'));return;}
    a.forEach(function(v){
      var c=$('div','sv-card');c.appendChild($('h4','',v.title||''));
      var m=$('div','sv-meta');m.appendChild($('span','',(v.name||'عضو')+' · '+(CATS[v.cat]||'أخرى')));m.appendChild($('span','sv-price',money(v.price)));c.appendChild(m);
      c.onclick=function(){detail(v);};l.appendChild(c);
    });
  }
  function detail(v){
    var body=S.body;body.textContent='';
    var back=$('button','sv-btn g','← رجوع');back.onclick=function(){show('browse');};body.appendChild(back);
    body.appendChild($('h4','',v.title||'')).style.cssText='font-size:18px;color:#f0cf6a;margin:12px 0 4px';
    var m=$('div','sv-meta');m.appendChild($('span','',(v.name||'عضو')+' · '+(CATS[v.cat]||'أخرى')+(v.createdAt?' · '+ago(ms(v.createdAt)):'')));m.appendChild($('span','sv-price',money(v.price)));body.appendChild(m);
    body.appendChild($('div','sv-d',v.desc||''));
    if(window.AwlamiCart&&!(me&&v.owner===me.uid))body.appendChild(window.AwlamiCart.btn(v));
    if(me&&v.owner===me.uid){body.appendChild($('div','sv-mut','ده عرضك. تعدّله من «عروضي».'));return;}
    if(!canWrite()){body.appendChild(needAccount());return;}
    body.appendChild($('div','sv-lb','رسالتك لمقدّم الخدمة'));
    var t=$('textarea','sv-in');t.rows=4;t.maxLength=500;t.placeholder='اكتب طلبك وتفاصيله';t.setAttribute('dir','rtl');body.appendChild(t);
    var msg=$('div'),go=$('button','sv-btn','أرسل الطلب');body.appendChild(go);body.appendChild(msg);
    go.onclick=function(){
      var txt=t.value.trim();msg.textContent='';
      if(!txt){msg.className='sv-err';msg.textContent='اكتب رسالة الأول.';return;}
      go.disabled=true;
      myName().then(function(nm){
        return db.collection('requests').add({from:me.uid,to:v.owner,sid:v.id,fname:nm,msg:txt.slice(0,500),status:'new',at:firebase.firestore.FieldValue.serverTimestamp()});
      }).then(function(){msg.className='sv-ok';msg.textContent='اتبعت الطلب. هتلاقي ردّه في «طلباتي».';t.value='';t.disabled=true;})
      .catch(function(e){go.disabled=false;msg.className='sv-err';msg.textContent=errMsg(e);});
    };
  }
  function errMsg(e){return e&&e.code==='permission-denied'?'الحساب مش مؤهّل للعملية دي (لازم حساب موثّق وبالغ). لو الحساب خاص، حوّله لعام الأول.':'حصل خطأ. جرّب تاني.';}
  var nameCache=null;
  function myName(){
    if(nameCache)return Promise.resolve(nameCache);
    return db.collection('profiles').doc(me.uid).get().then(function(d){var n=d&&d.exists&&d.data().name;return n||me.displayName||'عضو';}).catch(function(){return me.displayName||'عضو';}).then(function(n){nameCache=String(n).slice(0,60);return nameCache;});
  }
  // ---- my services ----
  function mine(){
    var body=S.body;
    if(!canWrite()){body.appendChild(needAccount());return;}
    var f=$('div');body.appendChild(f);
    var add=$('button','sv-btn','+ أضف خدمة');add.onclick=function(){form(f,add);};body.appendChild(add);
    var l=$('div');body.appendChild(l);l.appendChild($('div','sv-mut','جاري التحميل...'));
    function paint(){
      db.collection('services').where('owner','==',me.uid).limit(50).get().then(function(snap){
        if(!S||S.tab!=='mine')return;var a=[];snap.forEach(function(d){var v=d.data();v.id=d.id;a.push(v);});
        a.sort(function(x,y){return ms(y.createdAt)-ms(x.createdAt);});l.textContent='';
        if(!a.length){l.appendChild($('div','sv-mut','لسه ما نشرتش أي خدمة.'));return;}
        a.forEach(function(v){
          var c=$('div','sv-card');c.style.cursor='default';c.appendChild($('h4','',v.title));
          var m=$('div','sv-meta');m.appendChild($('span','',(CATS[v.cat]||'أخرى')+' · '+(v.active?'منشورة':'مخفية')));m.appendChild($('span','sv-price',money(v.price)));c.appendChild(m);
          var r=$('div','sv-row'),tg=$('button','sv-btn g',v.active?'إخفاء':'نشر'),dl=$('button','sv-btn g','حذف');
          tg.onclick=function(){tg.disabled=true;db.collection('services').doc(v.id).update({owner:v.owner,name:v.name,title:v.title,desc:v.desc,cat:v.cat,price:v.price,createdAt:v.createdAt,active:!v.active}).then(paint).catch(function(e){tg.disabled=false;c.appendChild($('div','sv-err',errMsg(e)));});};
          dl.onclick=function(){if(!confirm('تحذف العرض ده؟'))return;db.collection('services').doc(v.id).delete().then(paint).catch(function(e){c.appendChild($('div','sv-err',errMsg(e)));});};
          r.appendChild(tg);r.appendChild(dl);c.appendChild(r);l.appendChild(c);
        });
      }).catch(function(){l.textContent='';l.appendChild($('div','sv-err','تعذّر تحميل عروضك.'));});
    }
    S.refreshMine=paint;paint();
  }
  function form(f,addBtn){
    f.textContent='';addBtn.style.display='none';
    var box=$('div','sv-card');box.style.cursor='default';f.appendChild(box);
    function fld(lb,el){box.appendChild($('div','sv-lb',lb));el.setAttribute('dir','rtl');box.appendChild(el);return el;}
    var title=$('input','sv-in');title.maxLength=80;title.placeholder='مثال: تصميم شعار لمشروعك';fld('عنوان الخدمة',title);
    var cat=$('select','sv-in');Object.keys(CATS).forEach(function(k){var o=$('option','',CATS[k]);o.value=k;cat.appendChild(o);});fld('القسم',cat);
    var price=$('input','sv-in');price.type='number';price.min='0';price.max='1000000';price.step='1';price.inputMode='numeric';price.placeholder='0 = مجاني / بالاتفاق';fld('السعر بالجنيه',price);
    var desc=$('textarea','sv-in');desc.rows=4;desc.maxLength=600;desc.placeholder='اشرح اللي هتقدّمه ومدّة التسليم';fld('الوصف',desc);
    var msg=$('div');var row=$('div','sv-row'),ok=$('button','sv-btn','نشر الخدمة'),no=$('button','sv-btn g','إلغاء');row.appendChild(ok);row.appendChild(no);box.appendChild(row);box.appendChild(msg);
    no.onclick=function(){f.textContent='';addBtn.style.display='';};
    ok.onclick=function(){
      msg.className='sv-err';msg.textContent='';
      var t=title.value.trim(),d=desc.value.trim(),p=Math.round(+price.value||0);
      if(t.length<3){msg.textContent='العنوان لازم 3 حروف على الأقل.';return;}
      if(/[<>]/.test(t+d)){msg.textContent='ممنوع علامتي < و >.';return;}
      if(p<0||p>1000000){msg.textContent='السعر لازم بين 0 و 1,000,000.';return;}
      ok.disabled=true;
      myName().then(function(nm){
        return db.collection('services').add({owner:me.uid,name:nm,title:t.slice(0,80),desc:d.slice(0,600),cat:cat.value,price:p,active:true,createdAt:firebase.firestore.FieldValue.serverTimestamp()});
      }).then(function(){f.textContent='';addBtn.style.display='';S.list=null;if(S.refreshMine)S.refreshMine();})
      .catch(function(e){ok.disabled=false;msg.textContent=errMsg(e);});
    };
  }
  // ---- requests ----
  var ST={new:'جديد',accepted:'مقبول',declined:'مرفوض',done:'تم'};
  function reqs(){
    var body=S.body;
    if(!canWrite()){body.appendChild(needAccount());return;}
    var l=$('div');body.appendChild(l);l.appendChild($('div','sv-mut','جاري التحميل...'));
    var col=db.collection('requests'),all={};
    function paint(){
      l.textContent='';var a=Object.keys(all).map(function(k){return all[k];}).sort(function(x,y){return ms(y.at)-ms(x.at);});
      if(!a.length){l.appendChild($('div','sv-mut','مفيش طلبات لسه. الطلبات اللي تبعتها أو تستلمها هتظهر هنا.'));return;}
      a.forEach(function(r){
        var inbound=r.to===me.uid,c=$('div','sv-card');c.style.cursor='default';
        var h=$('h4','',inbound?('طلب من '+(r.fname||'عضو')):'طلبك لمقدّم خدمة');h.appendChild($('span','sv-st',ST[r.status]||r.status));c.appendChild(h);
        c.appendChild($('div','sv-d',r.msg||''));c.appendChild($('div','sv-meta',r.at?ago(ms(r.at)):''));
        if(inbound&&r.status!=='done'&&r.status!=='declined'){
          var row=$('div','sv-row');
          [['accepted','قبول'],['declined','رفض'],['done','تم التنفيذ']].forEach(function(s){
            if(s[0]===r.status)return;var b=$('button','sv-btn g',s[1]);
            b.onclick=function(){b.disabled=true;col.doc(r.id).update({status:s[0]}).then(function(){r.status=s[0];paint();}).catch(function(e){b.disabled=false;c.appendChild($('div','sv-err',errMsg(e)));});};
            row.appendChild(b);
          });c.appendChild(row);
        }
        l.appendChild(c);
      });
    }
    var n=0,failed=false;
    function got(snap){snap.forEach(function(d){var v=d.data();v.id=d.id;all[d.id]=v;});if(++n===2&&S&&S.tab==='reqs')paint();}
    function bad(){if(failed)return;failed=true;if(S&&S.tab==='reqs'){l.textContent='';l.appendChild($('div','sv-err','تعذّر تحميل الطلبات.'));}}
    col.where('from','==',me.uid).limit(50).get().then(got).catch(bad);
    col.where('to','==',me.uid).limit(50).get().then(got).catch(bad);
  }
  // ---- entry point: one item added to the existing ☰ menu ----
  function hook(){
    new MutationObserver(function(){
      var m=document.querySelector('.nx-menu');
      if(m&&!m.querySelector('[data-svc]')){
        var b=$('button','nx-mi','🛒  سوق الخدمات');b.setAttribute('data-svc','1');
        b.onclick=function(){m.remove();open();};m.appendChild(b);
      }
    }).observe(document.body,{childList:true});
  }
  var fab=null;
  function paintFab(){
    var signed=me&&!me.isAnonymous;
    if(signed){if(fab){fab.remove();fab=null;}return;}
    if(fab||!document.body)return;css();
    fab=$('button','sv-fab','\uD83D\uDED2');fab.setAttribute('aria-label','سوق الخدمات');fab.onclick=function(){open();};document.body.appendChild(fab);
  }
  function onUser(u){me=u||null;nameCache=null;paintFab();}
  function init(){
    if(started)return;started=true;hook();
    var p=(window.__awlFBp||Promise.resolve()).then(function(){if(window.firebase&&firebase.firestore&&firebase.auth)return;return load(BASE+'firebase-app-compat.js').then(function(){return Promise.all([load(BASE+'firebase-auth-compat.js'),load(BASE+'firebase-firestore-compat.js')]);})});
    p.then(function(){
      var app=firebase.apps.length?firebase.app():firebase.initializeApp(CFG);
      auth=firebase.auth(app);db=firebase.firestore(app);paintFab();auth.onAuthStateChanged(onUser);
    }).catch(function(){});
  }
  window.AwlamiSvc={open:function(){if(db)open();},_force:function(u,d){me=u;db=d;hook();paintFab();}};
  if(document.readyState==='complete')init();else window.addEventListener('load',init);
})();
