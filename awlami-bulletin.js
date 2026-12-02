/* Awlami morning bulletin "نشرة الصبح" — additive module for تطبيق أخبار عوالم.
   In-app only (NO FCM, NO email — standing owner rule).
   Banner after 8:00 AM local when today's news.json was updated; tap opens the
   "نشرة الصبح" screen: up to 5 confirmed items (title + summary + source + link),
   readable offline after first load (localStorage cache), entry from app home.
   Fewer than 3 confirmed items: show what exists, no padding.
   No morning news.json update = no bulletin at all.
   Usage: <script src=".../awlami-bulletin.js" data-news-url=".../news.json"></script>
   Exposes window.AwlamiBulletin {shouldShow, items, open, close}. */
(function(){
  'use strict';
  if (window.AwlamiBulletin) return;
  var me = document.currentScript || {};
  var ds = me.dataset || {};
  var NEWS_URL = ds.newsUrl || 'https://raw.githubusercontent.com/honda27/awlami-tools/main/news/news.json';
  var CACHE_KEY = 'awlami_news_cache_v1';
  var HOUR = 8;

  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
  function localDay(d){return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
  function readCache(){try{var r=JSON.parse(localStorage.getItem(CACHE_KEY)||'null');if(r&&r.data)return r.data;}catch(e){}return null;}

  var state={news:null,failed:false};
  function loadNews(){
    var c=readCache();if(c)state.news=c;
    return fetch(NEWS_URL).then(function(r){
      if(!r.ok)throw new Error('http '+r.status);
      return r.json();
    }).then(function(d){
      state.news=d;state.failed=false;
      try{localStorage.setItem(CACHE_KEY,JSON.stringify({ts:Date.now(),data:d}));}catch(e){}
    }).catch(function(){if(!state.news)state.failed=true;});
  }

  /* pure: is there a morning bulletin to show right now? */
  function shouldShow(news,now){
    if(!news||!news.updated)return false;
    now=now||new Date();
    if(now.getHours()<HOUR)return false;
    var up=new Date(news.updated);
    if(isNaN(up))return false;
    return localDay(up)===localDay(now);
  }
  /* pure: up to 5 confirmed items in file order; whatever exists if fewer */
  function items(news){
    if(!news||!news.items)return [];
    return news.items.filter(function(i){return i.trust==='confirmed';}).slice(0,5);
  }

  function css(){
    return '.ab-banner{position:fixed;top:12px;left:12px;right:12px;z-index:99997;background:#0f2a21;border:1px solid #17855c;border-radius:14px;color:#eaf5f0;font-family:inherit;padding:10px 14px;cursor:pointer;direction:rtl;box-shadow:0 4px 16px rgba(0,0,0,.4)}'+
    '.ab-banner b{color:#5ee0a8;font-size:14px;display:block}'+
    '.ab-banner span{font-size:12px;color:#bcd9cd;display:block;margin-top:2px}'+
    '.ab-entry{display:inline-block;background:#0f2a21;border:1px solid #17855c;border-radius:12px;color:#5ee0a8;font-family:inherit;font-size:12px;padding:5px 12px;cursor:pointer;margin:6px}'+
    '.ab-screen{position:fixed;inset:0;z-index:99999;background:#0b0f0d;color:#eaf5f0;direction:rtl;font-family:inherit;overflow-y:auto;padding:16px;display:none}'+
    '.ab-screen.ab-open{display:block}'+
    '.ab-screen h2{color:#5ee0a8;font-size:17px;margin:4px 0 2px}'+
    '.ab-screen .ab-sub{color:#6f8d82;font-size:12px;margin-bottom:10px}'+
    '.ab-close{position:absolute;left:14px;top:14px;background:none;border:1px solid #17855c;border-radius:10px;color:#5ee0a8;font-size:14px;padding:4px 10px;cursor:pointer}'+
    '.ab-item{background:#0f2a21;border:1px solid #1c4034;border-radius:14px;padding:10px 14px;margin:10px 0}'+
    '.ab-item b{font-size:14px;display:block;line-height:1.7}'+
    '.ab-item p{font-size:13px;color:#bcd9cd;margin:4px 0;line-height:1.8}'+
    '.ab-item .ab-src{color:#5ee0a8;font-size:12px}.ab-item .ab-src a{color:#5ee0a8}'+
    '.ab-empty{color:#6f8d82;font-size:13px;margin-top:20px;text-align:center}';
  }
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}

  var screen;
  function open(){
    if(!screen)return;
    renderScreen();
    screen.classList.add('ab-open');
  }
  function close(){if(screen)screen.classList.remove('ab-open');}
  function renderScreen(){
    var list=items(state.news);
    screen.innerHTML='';
    var cb=el('button','ab-close','إغلاق');cb.addEventListener('click',close);screen.appendChild(cb);
    screen.appendChild(el('h2',null,'نشرة الصبح'));
    screen.appendChild(el('div','ab-sub','أهم الأخبار الموثقة — بتتقري أوفلاين بعد أول فتح'));
    if(!list.length){screen.appendChild(el('div','ab-empty','مفيش نشرة متاحة لسه.'));return;}
    list.forEach(function(i){
      var box=el('div','ab-item');
      box.appendChild(el('b',null,i.title||''));
      if(i.summary)box.appendChild(el('p',null,i.summary));
      var src=(i.sources&&i.sources[0])||{};
      var s=el('span','ab-src');
      if(src.url){var a=document.createElement('a');a.href=src.url;a.target='_blank';a.rel='noopener';a.textContent=src.name||'المصدر';s.appendChild(a);}
      else if(src.name)s.textContent=src.name;
      box.appendChild(s);
      screen.appendChild(box);
    });
  }

  function mount(){
    var st=el('style');st.textContent=css();document.head.appendChild(st);
    screen=el('div','ab-screen');screen.setAttribute('role','dialog');screen.setAttribute('aria-label','نشرة الصبح');
    document.body.appendChild(screen);
    loadNews().then(function(){
      if(!state.news)return;
      if(shouldShow(state.news,new Date())){
        var first=items(state.news)[0];
        var b=el('div','ab-banner');
        b.appendChild(el('b',null,'نشرة عوالم: أهم ٥ أخبار الصبح'));
        if(first)b.appendChild(el('span',null,first.title||''));
        b.addEventListener('click',function(){open();b.remove();});
        document.body.appendChild(b);
      }
      /* home entry point: chip the app can place anywhere; default fixed bottom-right */
      var entry=el('button','ab-entry','نشرة الصبح');
      entry.style.position='fixed';entry.style.bottom='12px';entry.style.right='12px';entry.style.zIndex='99996';
      entry.addEventListener('click',open);
      document.body.appendChild(entry);
    });
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);
  else mount();

  window.AwlamiBulletin={shouldShow:shouldShow,items:items,open:open,close:close};
})();
