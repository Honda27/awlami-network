/* Awlami network polish. Additive module (one script line in index.html). Fixes seen at 390px:
   content hidden under floating buttons / install bar, small tap targets, empty verify text,
   and a value block for first-time visitors and empty feeds. Never edits the main bundle. */
(function(){
  'use strict';
  if (window.__awlamiPolish) return; window.__awlamiPolish = true;
  var AC='https://honda27.github.io/awlami-academy/';
  var COURSES=[['أساسيات الذكاء الاصطناعي','ai-basics','٤ دروس + اختبار + شهادة'],['ابدأ قناتك على يوتيوب','youtube-start','٤ دروس + اختبار + شهادة'],['مهارات الحاسوب الأساسية','computer-skills','٤ دروس + اختبار + شهادة']];
  function $(t,c,h){var e=document.createElement(t); if(c)e.className=c; if(h!=null)e.textContent=h; return e;}
  var css=document.createElement('style');css.id='pl-css';css.textContent=
    '#root{padding-bottom:110px}'+
    'button[aria-label="إغلاق"],#ol-install-no{min-width:44px;min-height:44px}'+
    '#awl-id-top{min-height:38px}'+
    'body.pl-auth .cr-fab,body.pl-auth .sv-fab{display:none!important}'+
    '.pl-card{background:#10201a;border:1px solid #2a6a55;border-radius:16px;padding:16px;margin:14px 0;direction:rtl;text-align:right;color:#e6f3ee;font-family:inherit}'+
    '.pl-card h3{margin:0 0 6px;font-size:17px;color:#8fd4bc}.pl-card p{margin:0 0 10px;font-size:14px;line-height:1.7;color:#b9d2c8}'+
    '.pl-a{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:2px;min-height:48px;padding:10px 14px;margin:6px 0;border-radius:12px;background:#0b1a15;border:1px solid #1f4a3c;color:#e6f3ee;text-decoration:none;font-size:15px}'+
    '.pl-a small{color:#8fb3a4;font-size:12.5px}';
  document.head.appendChild(css);
  function card(title,sub,links){
    var c=$('div','pl-card');c.setAttribute('data-pl','1');c.appendChild($('h3','',title));c.appendChild($('p','',sub));
    links.forEach(function(l){var a=$('a','pl-a');a.href=l[1];a.appendChild($('span','',l[0]));if(l[2])a.appendChild($('small','',l[2]));c.appendChild(a);});
    return c;
  }
  function visitor(){
    var s=document.querySelector('.ol-authcol .ol-sites');
    if(!s||document.querySelector('[data-pl=visitor]'))return;
    var c=card('جرّب قبل ما تسجّل','شبكة بلا إعلانات ولا بيع بيانات. دول مفتوحين من غير حساب:',
      COURSES.map(function(k){return ['🎓 '+k[0],AC+'#c='+k[1],k[2]];}).concat([['🔍 بحث في كل مواقع الشبكة','https://honda27.github.io/awlami-search/','']]));
    c.setAttribute('data-pl','visitor');s.parentNode.insertBefore(c,s);
  }
  function feed(){
    var el=[].slice.call(document.querySelectorAll('#root p,#root div')).filter(function(e){return e.children.length===0&&/^لا منشورات بعد/.test(e.textContent.trim());})[0];
    if(!el||document.querySelector('[data-pl=feed]'))return;
    var c=card('ابدأ من هنا','لسه مفيش منشورات. وانت بتبني دايرتك، تعلّم حاجة جديدة مجاناً:',COURSES.map(function(k){return ['🎓 '+k[0],AC+'#c='+k[1],k[2]];}));
    c.setAttribute('data-pl','feed');el.parentNode.insertBefore(c,el.nextSibling);
  }
  function fixText(){
    var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
    while((n=w.nextNode())){var t=n.nodeValue;if(t&&t.indexOf('أرسلنا رابط التحقق إلى .')>-1)n.nodeValue=t.replace('أرسلنا رابط التحقق إلى .','أرسلنا رابط التحقق إلى بريدك.');}
  }
  var busy=false;
  function run(){
    if(busy)return;busy=true;
    try{
      document.body.classList.toggle('pl-auth',!!document.querySelector('.ol-auth'));
      if(document.querySelector('.ol-auth'))visitor();
      feed();fixText();
    }catch(e){}
    busy=false;
  }
  var tm=null;
  new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(run,250);}).observe(document.body,{childList:true,subtree:true});
  run();
})();
