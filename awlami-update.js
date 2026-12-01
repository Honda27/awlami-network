/* Awlami update notice. Additive module. When a new service worker takes control (a new site version),
   shows one small bar with a reload button, so a visitor is not left on the old version without knowing. */
(function(){
  'use strict';
  if(window.__awlamiUpd||!('serviceWorker' in navigator))return;window.__awlamiUpd=true;
  var had=!!navigator.serviceWorker.controller,shown=false;
  function bar(){
    if(shown||!document.body)return;shown=true;
    var d=document.createElement('div');
    d.style.cssText='position:fixed;left:8px;right:8px;bottom:78px;z-index:2147483000;background:#0b0b0d;color:#f3ecd6;border:1px solid #d4af37;border-radius:12px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:10px;direction:rtl;font:14px system-ui,"Segoe UI",Tahoma,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.6)';
    var t=document.createElement('span');t.textContent='فيه نسخة جديدة من الموقع.';
    var b=document.createElement('button');b.textContent='تحديث';b.style.cssText='background:#d4af37;color:#0b0b0d;border:0;border-radius:8px;padding:7px 14px;font-weight:700;font-size:14px;cursor:pointer';
    b.onclick=function(){location.reload();};
    var x=document.createElement('button');x.textContent='×';x.setAttribute('aria-label','إغلاق');x.style.cssText='background:none;border:0;color:#f0cf6a;font-size:20px;cursor:pointer;padding:0 4px';
    x.onclick=function(){d.remove();};
    var r=document.createElement('span');r.style.cssText='display:flex;align-items:center;gap:6px';r.appendChild(b);r.appendChild(x);
    d.appendChild(t);d.appendChild(r);document.body.appendChild(d);
  }
  navigator.serviceWorker.addEventListener('controllerchange',function(){if(had)bar();had=true;});
  function chk(){navigator.serviceWorker.getRegistration().then(function(r){if(r)r.update().catch(function(){});}).catch(function(){});}
  window.addEventListener('load',function(){setTimeout(chk,3000);});
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')chk();});
  window.AwlamiUpdate={_show:bar};
})();
