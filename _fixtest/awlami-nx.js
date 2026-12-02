/* Awlami NX: notification center + unified search. Additive module, loaded by one line in index.html.
   Reads real Firestore data with the user's existing session. Does not touch the main bundle. */
(function(){
  'use strict';
  if (window.__awlamiNX) return; window.__awlamiNX = true;
  var CFG = {apiKey:'AIzaSyA04ouAcwWskWTvmwjPCyLtjtvCXE_2Wf0',authDomain:'olami-family.firebaseapp.com',projectId:'olami-family',storageBucket:'olami-family.firebasestorage.app',messagingSenderId:'884028507726',appId:'1:884028507726:web:f6cf0b6bb7240bb8d2651f'};
  var V='10.12.2', BASE='https://www.gstatic.com/firebasejs/'+V+'/';
  var db=null, auth=null, me=null, unsubs=[], items={}, seenKey='awl_nx_seen', ui={};
  function $(t,c,h){var e=document.createElement(t); if(c)e.className=c; if(h!=null)e.textContent=h; return e;}
  function load(src){return new Promise(function(ok,no){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
  function css(){
    var s=document.createElement('style'); s.textContent=
    '.nx-fab{position:fixed;right:12px;z-index:60;width:44px;height:44px;border-radius:50%;border:1px solid #d4af37;background:#0b0b0d;color:#f0cf6a;font-size:19px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.5)}'+
    '.nx-badge{position:absolute;top:-4px;left:-4px;min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:#d4af37;color:#0b0b0d;font:700 11px/18px system-ui,sans-serif;text-align:center}'+
    '.nx-bg{position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center}'+
    '.nx-sheet{width:100%;max-width:520px;max-height:82vh;overflow:auto;background:#0b0b0d;color:#f3ecd6;border:1px solid #d4af37;border-bottom:0;border-radius:16px 16px 0 0;padding:14px 14px 22px;direction:rtl;font-family:system-ui,"Segoe UI",Tahoma,sans-serif}'+
    '.nx-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}.nx-hd b{color:#f0cf6a;font-size:17px}'+
    '.nx-x{background:none;border:0;color:#f0cf6a;font-size:22px;cursor:pointer}'+
    '.nx-in{width:100%;box-sizing:border-box;padding:11px 12px;border-radius:10px;border:1px solid #6b5a22;background:#141417;color:#f3ecd6;font-size:16px;direction:rtl}'+
    '.nx-it{padding:11px 4px;border-bottom:1px solid #26231a;font-size:15px;line-height:1.5}.nx-it small{display:block;color:#9a9078;font-size:12px}'+
    '.nx-new{border-right:3px solid #d4af37;padding-right:8px}.nx-sec{margin:12px 0 4px;color:#d4af37;font-size:13px}'+
    '.nx-it small{line-height:1.7;margin-top:2px;unicode-bidi:plaintext;white-space:normal}.nx-del{display:block;margin-top:6px;background:none;border:1px solid #6b5a22;border-radius:8px;color:#f0cf6a;padding:4px 12px;font-size:13px;cursor:pointer}.nx-mut{color:#9a9078;padding:14px 4px;font-size:14px}.nx-a{color:#f0cf6a;text-decoration:none}';
    document.head.appendChild(s);
  }
  function seen(){try{return +localStorage.getItem(seenKey+':'+me.uid)||0}catch(e){return 0}}
  function markSeen(){try{localStorage.setItem(seenKey+':'+me.uid,String(Date.now()))}catch(e){}}
  function ms(t){return t&&t.toMillis?t.toMillis():0}
  function ago(t){var m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<1?'الآن':m<60?'منذ '+m+' د':m<1440?'منذ '+Math.round(m/60)+' س':'منذ '+Math.round(m/1440)+' يوم';}
  function unreadCount(){var s=seen(),n=0;Object.keys(items).forEach(function(k){var i=items[k];if(i.kind==='react'){if(i.count>(i.base||0))n+=1;}else if(i.t>s)n++;});return n;}
  function paintBadge(){if(!ui.bell)return;var n=unreadCount();ui.badge.style.display=n?'block':'none';ui.badge.textContent=n>99?'99+':String(n);}
  function stop(){unsubs.forEach(function(u){try{u()}catch(e){}});unsubs=[];items={};}
  function watch(){
    stop();
    var uid=me.uid, postUnsubs={};
    function err(){}
    unsubs.push(db.collection('friendreqs').where('to','==',uid).where('ok','==',true).limit(30).onSnapshot(function(q){
      Object.keys(items).forEach(function(k){if(k.indexOf('fr:')===0)delete items[k];});
      q.forEach(function(d){var x=d.data();items['fr:'+d.id]={kind:'fr',t:ms(x.at)||0,text:(x.fname||'شخص')+' أرسل لك طلب صداقة',id:d.id};});paintBadge();},err));
    unsubs.push(db.collection('follows').where('followee','==',uid).where('ok','==',true).limit(30).onSnapshot(function(q){
      Object.keys(items).forEach(function(k){if(k.indexOf('fo:')===0)delete items[k];});
      q.forEach(function(d){var x=d.data();items['fo:'+d.id]={kind:'fo',t:ms(x.at)||0,text:(x.fname||'شخص')+' بدأ يتابعك'};});paintBadge();},err));
    unsubs.push(db.collection('posts').where('author','==',uid).limit(30).onSnapshot(function(q){
      q.docChanges().forEach(function(ch){
        var pid=ch.doc.id, ptxt=(ch.doc.data().text||'').slice(0,40);
        if(ch.type==='removed'){if(postUnsubs[pid]){postUnsubs[pid]();delete postUnsubs[pid];}return;}
        if(postUnsubs[pid])return;
        var a=db.collection('posts').doc(pid).collection('comments').orderBy('createdAt','desc').limit(15).onSnapshot(function(c){
          Object.keys(items).forEach(function(k){if(k.indexOf('cm:'+pid)===0)delete items[k];});
          c.forEach(function(d){var x=d.data();if(x.author===uid)return;items['cm:'+pid+':'+d.id]={kind:'cm',t:ms(x.createdAt)||Date.now(),text:(x.name||'شخص')+' علّق: '+(x.text||'').slice(0,60),sub:'على منشورك: '+ptxt};});paintBadge();},err);
        var b=db.collection('posts').doc(pid).collection('reactions').onSnapshot(function(r){
          var key='rx:'+pid,cnt=r.size,prev=items[key];var stored=0;try{stored=+localStorage.getItem('awl_nx_rx:'+uid+':'+pid)||0}catch(e){}
          if(cnt>0)items[key]={kind:'react',count:cnt,base:stored,t:Date.now(),text:cnt+' تفاعل على منشورك',sub:ptxt,pid:pid};else delete items[key];paintBadge();},err);
        postUnsubs[pid]=function(){a();b();};
        unsubs.push(postUnsubs[pid]);
      });
    },err));
  }
  function sheet(title){
    var bg=$('div','nx-bg'),sh=$('div','nx-sheet'),hd=$('div','nx-hd'),x=$('button','nx-x','×');
    x.setAttribute('aria-label','إغلاق');hd.appendChild($('b','',title));hd.appendChild(x);sh.appendChild(hd);bg.appendChild(sh);
    function close(){bg.remove();}x.onclick=close;bg.onclick=function(e){if(e.target===bg)close();};
    document.body.appendChild(bg);return {sh:sh,close:close};
  }
  function openNotifs(){
    var s=sheet('الإشعارات'),s0=seen(),list=Object.keys(items).map(function(k){return items[k]}).sort(function(a,b){return b.t-a.t;});
    if(!list.length){s.sh.appendChild($('div','nx-mut','مفيش إشعارات لسه. لما حد يعلّق على منشورك أو يضيفك هتلاقيه هنا.'));}
    list.forEach(function(i){
      var isNew=i.kind==='react'?i.count>(i.base||0):i.t>s0, r=$('div','nx-it'+(isNew?' nx-new':''),i.text);
      var sub=i.sub||(i.t?ago(i.t):'');if(sub){r.appendChild($('small','',sub));}s.sh.appendChild(r);
      if(i.kind==='react'){try{localStorage.setItem('awl_nx_rx:'+me.uid+':'+i.pid,String(i.count))}catch(e){}}
    });
    markSeen();setTimeout(paintBadge,50);
  }
  function openSearch(){
    var s=sheet('بحث'),inp=$('input','nx-in');inp.placeholder='ابحث عن أشخاص أو منشورات';inp.setAttribute('dir','rtl');inp.type='search';
    var out=$('div');s.sh.appendChild(inp);s.sh.appendChild(out);var tm=null,tok=0;
    inp.oninput=function(){clearTimeout(tm);tm=setTimeout(run,350);};
    function run(){
      var q=inp.value.trim(),my=++tok;out.textContent='';if(q.length<2){return;}
      out.appendChild($('div','nx-mut','بنبحث…'));
      var lq=q.toLowerCase().replace(/^@/,'');
      var pName=db.collection('profiles').orderBy('name').startAt(q).endAt(q+'\uf8ff').limit(8).get().catch(function(){return null});
      var pUser=db.collection('profiles').orderBy('username').startAt(lq).endAt(lq+'\uf8ff').limit(8).get().catch(function(){return null});
      var posts=db.collection('posts').where('aud','==','public').limit(100).get().catch(function(){return null});
      Promise.all([pName,pUser,posts]).then(function(r){
        if(my!==tok)return;out.textContent='';
        var seenU={},ppl=[];[r[0],r[1]].forEach(function(snap){if(snap)snap.forEach(function(d){if(!seenU[d.id]){seenU[d.id]=1;ppl.push(d.data());}});});
        out.appendChild($('div','nx-sec','أشخاص'));
        if(!ppl.length)out.appendChild($('div','nx-mut','مفيش أشخاص بالاسم ده.'));
        ppl.forEach(function(p){var row=$('div','nx-it',p.name||'');if(p.username)row.appendChild($('small','','@'+p.username+(p.bio?' · '+p.bio.slice(0,60):'')));
          (p.links||[]).slice(0,3).forEach(function(l){var u=l&&l.url||l;if(typeof u==='string'&&/^https:\/\//.test(u)){var a=$('a','nx-a',(l.label||u).slice(0,40));a.href=u;a.target='_blank';a.rel='noopener noreferrer';var sm=$('small');sm.appendChild(a);row.appendChild(sm);}});
          out.appendChild(row);});
        out.appendChild($('div','nx-sec','منشورات'));
        if(!r[2]){out.appendChild($('div','nx-mut','البحث في المنشورات متاح بعد تأكيد الإيميل.'));return;}
        var hits=[];r[2].forEach(function(d){var x=d.data();if((x.text||'').toLowerCase().indexOf(q.toLowerCase())>-1)hits.push(x);});hits.sort(function(a,b){return ms(b.createdAt)-ms(a.createdAt);});
        if(!hits.length)out.appendChild($('div','nx-mut','مفيش منشورات فيها الكلمة دي.'));
        hits.slice(0,12).forEach(function(x){var row=$('div','nx-it',(x.text||'').slice(0,140));if(x.createdAt)row.appendChild($('small','',ago(ms(x.createdAt))));out.appendChild(row);});
      });
    }
    setTimeout(function(){inp.focus();},50);
  }

  function openBio(){
    var s=sheet('رابط البايو'),box=$('div');s.sh.appendChild(box);box.appendChild($('div','nx-mut','بنحمّل…'));
    var uid=me.uid;
    Promise.all([db.collection('users').doc(uid).get(),db.collection('profiles').doc(uid).get()]).then(function(r){
      box.textContent='';var u=r[0].exists?r[0].data():null,p=r[1].exists?r[1].data():{};
      if(!u||u.ageBand!=='adult'||u.acct==='private'){box.appendChild($('div','nx-mut','صفحة البايو العامة متاحة للحسابات العامة للكبار بس، حفاظا على الخصوصية.'));return;}
      function field(label,val,ph,multi,max){var w=$('div');w.appendChild($('div','nx-sec',label));var i=multi?$('textarea','nx-in'):$('input','nx-in');i.value=val||'';i.placeholder=ph||'';i.maxLength=max;i.setAttribute('dir','rtl');if(multi)i.rows=3;w.appendChild(i);box.appendChild(w);return i;}
      var locked=!!p.username;
      var un=field('اسم المستخدم (حروف إنجليزي صغيرة وأرقام و _، من 3 لـ20، ما يتغيرش بعد الحجز)',p.username||'','username',false,20);un.setAttribute('dir','ltr');if(locked){un.disabled=true;}
      var nm=field('الاسم',p.name||'','اسمك',false,60);
      var bio=field('نبذة',p.bio||'','نبذة قصيرة',true,300);
      var ls=(p.links||[]).slice(0,3),lin=[];
      for(var k=0;k<3;k++){var l=ls[k]||{};var a=field('رابط '+(k+1)+' (الاسم)',l.label||'','مثلا: موقعي',false,30);var b=field('رابط '+(k+1)+' (https://)',l.url||'','https://',false,200);b.setAttribute('dir','ltr');lin.push([a,b]);}
      var msg=$('div','nx-mut','');var btn=$('button','nx-in','حفظ');btn.style.cssText='margin-top:12px;background:#d4af37;color:#0b0b0d;font-weight:700;cursor:pointer';
      box.appendChild(btn);box.appendChild(msg);
      if(p.username){var sh=$('div','nx-it','رابطك: ');var a1=$('a','nx-a','awlami-network/u.html?u='+p.username);a1.href='./u.html?u='+encodeURIComponent(p.username);a1.target='_blank';sh.appendChild(a1);box.appendChild(sh);}
      btn.onclick=function(){
        msg.textContent='';var name=nm.value.trim(),uname=un.value.trim().toLowerCase();
        if(name.length<2||/[<>]/.test(name)||/(:\/\/|www\.)/i.test(name)){msg.textContent='الاسم لازم حرفين على الأقل من غير روابط أو رموز.';return;}
        var links=[];for(var j=0;j<lin.length;j++){var lb=lin[j][0].value.trim(),ur=lin[j][1].value.trim();if(!ur&&!lb)continue;if(!/^https:\/\/[^\s<>"]+$/.test(ur)||!lb){msg.textContent='كل رابط لازم يبقى باسم وبيبدأ بـ https://';return;}links.push({label:lb,url:ur});}
        if(!locked&&uname&&!/^[a-z0-9_]{3,20}$/.test(uname)){msg.textContent='اسم المستخدم: حروف إنجليزي صغيرة وأرقام و _ من 3 لـ20.';return;}
        btn.disabled=true;btn.textContent='بنحفظ…';
        var claim=(!locked&&uname)?db.collection('usernames').doc(uname).get().then(function(d){if(d.exists)throw new Error('taken');return db.collection('usernames').doc(uname).set({uid:uid});}):Promise.resolve();
        claim.then(function(){
          var data={name:name,bio:bio.value.trim().slice(0,300),links:links,updatedAt:firebase.firestore.FieldValue.serverTimestamp()};
          if(!locked&&uname)data.username=uname;
          return db.collection('profiles').doc(uid).set(data,{merge:true});
        }).then(function(){msg.textContent='اتحفظ. افتح الرابط من اسم المستخدم.';btn.disabled=false;btn.textContent='حفظ';if(!locked&&uname){locked=true;un.disabled=true;}})
        .catch(function(e){btn.disabled=false;btn.textContent='حفظ';msg.textContent=(e&&e.message==='taken')?'اسم المستخدم ده محجوز، جرّب غيره.':'ما اتحفظش. جرّب تاني.';});
      };
    }).catch(function(){box.textContent='';box.appendChild($('div','nx-mut','تعذر التحميل. جرّب تاني.'));});
  }

  /* ---- scheduled posts (device-bound, publish when the app is open after the time) ---- */
  function qKey(){return 'awl_nx_q:'+me.uid;}
  function qGet(){try{return JSON.parse(localStorage.getItem(qKey())||'[]')||[]}catch(e){return []}}
  function qSet(a){try{localStorage.setItem(qKey(),JSON.stringify(a))}catch(e){}}
  var pubBusy=false;
  function lockOk(){try{var k='awl_nx_lock:'+me.uid,v=+localStorage.getItem(k)||0;if(Date.now()-v<20000)return false;localStorage.setItem(k,String(Date.now()));return true;}catch(e){return true;}}
  function publishDue(done){
    if(!me||!db||pubBusy)return done&&done();
    var due=qGet().filter(function(x){return x.at<=Date.now();});if(!due.length)return done&&done();
    if(!lockOk())return done&&done();
    pubBusy=true;var uid=me.uid;
    db.collection('users').doc(uid).get().then(function(d){
      var u=d.exists?d.data():null;if(!u||u.ageBand!=='adult'||u.acct==='private')throw new Error('gate');
      return due.reduce(function(p,it){return p.then(function(){
        return db.collection('posts').add({author:uid,aud:'public',text:it.text,allowed:[],createdAt:firebase.firestore.FieldValue.serverTimestamp()}).then(function(){qSet(qGet().filter(function(x){return x.id!==it.id;}));});
      });},Promise.resolve());
    }).catch(function(){}).then(function(){pubBusy=false;done&&done();});
  }
  function openSched(){
    var s=sheet('منشور مؤجل'),box=$('div');s.sh.appendChild(box);
    box.appendChild($('div','nx-mut','المنشور بيتنشر تلقائيا أول ما تفتح أولامي بعد الميعاد (على الجهاز ده). مش بينزل لو التطبيق مقفول.'));
    db.collection('users').doc(me.uid).get().then(function(d){
      var u=d.exists?d.data():null;
      if(!u||u.ageBand!=='adult'||u.acct==='private'){box.appendChild($('div','nx-mut','التأجيل متاح للحسابات العامة للكبار بس.'));return;}
      var t=$('textarea','nx-in');t.rows=4;t.maxLength=280;t.placeholder='اكتب المنشور (لحد 280 حرف)';t.setAttribute('dir','rtl');
      var dt=$('input','nx-in');dt.type='datetime-local';dt.style.marginTop='8px';dt.setAttribute('dir','ltr');
      var btn=$('button','nx-in','جدولة');btn.style.cssText='margin-top:10px;background:#d4af37;color:#0b0b0d;font-weight:700;cursor:pointer';
      var msg=$('div','nx-mut',''),list=$('div');
      box.appendChild(t);box.appendChild(dt);box.appendChild(btn);box.appendChild(msg);box.appendChild(list);
      function paint(){list.textContent='';var q=qGet().sort(function(a,b){return a.at-b.at;});if(q.length)list.appendChild($('div','nx-sec','المجدولة'));
        q.forEach(function(it){var r=$('div','nx-it',it.text.slice(0,90));r.appendChild($('small','',new Date(it.at).toLocaleString('ar-EG',{dateStyle:'medium',timeStyle:'short'})));var x=$('button','nx-del','حذف');x.onclick=function(){qSet(qGet().filter(function(y){return y.id!==it.id;}));paint();};r.appendChild(x);list.appendChild(r);});}
      paint();
      btn.onclick=function(){msg.textContent='';var tx=t.value.trim(),at=dt.value?new Date(dt.value).getTime():0;
        if(!tx){msg.textContent='اكتب المنشور الأول.';return;}
        if(!at||at<Date.now()+60000){msg.textContent='اختار ميعاد بعد دقيقة على الأقل.';return;}
        if(/[<>]/.test(tx)){msg.textContent='ممنوع الرموز < >.';return;}
        var q=qGet();if(q.length>=20){msg.textContent='وصلت للحد (20 منشور).';return;}
        q.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),text:tx,at:at});qSet(q);t.value='';msg.textContent='اتجدول.';paint();};
    }).catch(function(){box.appendChild($('div','nx-mut','تعذر التحميل. جرّب تاني.'));});
  }

  function openToday(){
    var s=sheet('نشرة اليوم'),box=$('div');s.sh.appendChild(box);box.appendChild($('div','nx-mut','بنجمع منشورات آخر ٢٤ ساعة…'));
    db.collection('posts').where('aud','==','public').limit(100).get().then(function(q){
      box.textContent='';var since=Date.now()-864e5,arr=[];
      q.forEach(function(d){var x=d.data();if(ms(x.createdAt)>=since&&x.text)arr.push(x);});
      arr.sort(function(a,b){return ms(b.createdAt)-ms(a.createdAt);});arr=arr.slice(0,10);
      if(!arr.length){box.appendChild($('div','nx-mut','مفيش منشورات عامة جديدة في آخر ٢٤ ساعة.'));return;}
      arr.forEach(function(x){var r=$('div','nx-it',x.text.slice(0,160));r.appendChild($('small','',ago(ms(x.createdAt))));box.appendChild(r);});
      var txt='نشرة أولامي اليوم\n'+arr.slice(0,5).map(function(x,i){return (i+1)+'. '+x.text.slice(0,70);}).join('\n')+'\nhttps://awlami.pages.dev/awlami-network/';
      var a=$('a','nx-in','مشاركة على واتساب');a.href='https://wa.me/?text='+encodeURIComponent(txt);a.target='_blank';a.rel='noopener noreferrer';a.style.cssText='display:block;margin-top:12px;text-align:center;background:#d4af37;color:#0b0b0d;font-weight:700;text-decoration:none';box.appendChild(a);
    }).catch(function(){box.textContent='';box.appendChild($('div','nx-mut','النشرة متاحة بعد تأكيد الإيميل.'));});
  }
  function mount(){
    if(ui.bell)return;css();
    var st=document.createElement('style');st.textContent='.nx-menu{position:fixed;right:12px;bottom:140px;z-index:60;background:#0b0b0d;border:1px solid #d4af37;border-radius:14px;padding:6px;min-width:180px;direction:rtl;box-shadow:0 4px 18px rgba(0,0,0,.6)}.nx-mi{display:flex;align-items:center;gap:10px;width:100%;background:none;border:0;color:#f3ecd6;font:15px system-ui,"Segoe UI",Tahoma,sans-serif;padding:11px 10px;cursor:pointer;text-align:right;text-decoration:none;box-sizing:border-box;border-radius:8px}.nx-mi:active{background:#1c1a12}.nx-mi b{margin-right:auto;min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:#d4af37;color:#0b0b0d;font:700 11px/18px system-ui,sans-serif;text-align:center}';document.head.appendChild(st);ui.style=st;
    ui.bell=$('button','nx-fab','☰');ui.bell.style.bottom='88px';ui.bell.setAttribute('aria-label','القائمة');ui.badge=$('span','nx-badge','0');ui.badge.style.display='none';ui.bell.appendChild(ui.badge);
    function closeMenu(){if(ui.menu){ui.menu.remove();ui.menu=null;}}
    function item(icon,label,fn,href){var b=$(href?'a':'button','nx-mi',icon+'  '+label);if(href){b.href=href;b.target='_blank';b.rel='noopener noreferrer';b.onclick=closeMenu;}else{b.onclick=function(){closeMenu();fn();};}return b;}
    ui.bell.onclick=function(){
      if(ui.menu){closeMenu();return;}
      var m=$('div','nx-menu'),n=unreadCount();
      var nb=item('🔔','الإشعارات',openNotifs);if(n){nb.appendChild($('b','',String(n>99?'99+':n)));}
      m.appendChild(nb);m.appendChild(item('🔍','بحث',openSearch));m.appendChild(item('📰','نشرة اليوم',openToday));m.appendChild(item('🕒','منشور مؤجل',openSched));m.appendChild(item('👤','رابط البايو',openBio));
      m.appendChild(item('🎓','أكاديمية أولامي',null,'https://awlami.pages.dev/awlami-academy/'));
      m.appendChild(item('💬','غرف النقاش',null,'https://awlami.pages.dev/awlami-rooms/'));
      document.body.appendChild(m);ui.menu=m;
      setTimeout(function(){document.addEventListener('click',function h(e){if(ui.menu&&!ui.menu.contains(e.target)&&e.target!==ui.bell&&!ui.bell.contains(e.target)){closeMenu();}document.removeEventListener('click',h);},{once:false});},0);
    };
    document.body.appendChild(ui.bell);ui.srch=null;
  }
  function unmount(){stop();['bell','menu','style'].forEach(function(k){if(ui[k]){ui[k].remove();ui[k]=null;}});}
  function onUser(u){
    if(u&&!u.isAnonymous){me=u;mount();watch();paintBadge();publishDue();if(!ui.tick)ui.tick=setInterval(function(){publishDue();},30000);}else{me=null;unmount();if(ui.tick){clearInterval(ui.tick);ui.tick=null;}}
  }
  function init(){
    (window.__awlFBp||Promise.resolve()).then(function(){if(window.firebase&&firebase.auth&&firebase.firestore)return;return load(BASE+'firebase-app-compat.js').then(function(){return Promise.all([load(BASE+'firebase-auth-compat.js'),load(BASE+'firebase-firestore-compat.js')])})}).then(function(){
      var app=firebase.apps.length?firebase.app():firebase.initializeApp(CFG);
      auth=firebase.auth(app);db=firebase.firestore(app);
      auth.onAuthStateChanged(onUser);
    }).catch(function(){});
  }
  window.AwlamiNX={_today:function(){openToday()},_menu:function(){ui.bell&&ui.bell.click()},_pub:function(){publishDue()},_sched:function(){openSched()},openNotifs:function(){if(me)openNotifs()},openSearch:function(){if(me)openSearch()},_force:function(u,d){me=u;db=d;mount();}};
  if(document.readyState==='complete')init();else window.addEventListener('load',init);
})();
