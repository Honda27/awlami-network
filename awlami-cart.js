/* Awlami Services cart (سلة الخدمات). Additive module, loaded by one line in index.html.
   MODE 'test': cart and orders live only in this browser (localStorage). No payment, no Firestore writes.
   MODE 'live' is disabled until payment keys and rules are ready (see REAL_CHECKOUT). */
(function(){
  'use strict';
  if (window.__awlamiCart) return; window.__awlamiCart = true;
  var MODE='test', KC='awlami_cart_v1', KO='awlami_orders_test_v1';
  function $(t,c,h){var e=document.createElement(t); if(c)e.className=c; if(h!=null)e.textContent=h; return e;}
  function rd(k){try{var a=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}}
  function wr(k,a){try{localStorage.setItem(k,JSON.stringify(a));return true;}catch(e){return false;}}
  function money(n){return (+n||0)===0?'بالاتفاق':String(+n).replace(/\B(?=(\d{3})+(?!\d))/g,',')+' ج.م';}
  function total(a){return a.reduce(function(s,i){return s+(+i.price||0);},0);}
  function inCart(id){return rd(KC).some(function(i){return i.id===id;});}
  function add(v){var a=rd(KC);if(!v||!v.id||a.some(function(i){return i.id===v.id;}))return false;
    a.push({id:String(v.id),title:String(v.title||'').slice(0,80),price:+v.price||0,owner:String(v.owner||''),name:String(v.name||'عضو').slice(0,40)});return wr(KC,a);}
  function rm(id){wr(KC,rd(KC).filter(function(i){return i.id!==id;}));}
  function css(){
    if(document.getElementById('ct-css'))return;
    var s=document.createElement('style');s.id='ct-css';s.textContent=
    '.ct-bg{position:fixed;inset:0;z-index:97;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center}'+
    '.ct-sheet{width:100%;max-width:520px;height:80vh;overflow:auto;background:#0b0b0d;color:#f3ecd6;border:1px solid #d4af37;border-bottom:0;border-radius:16px 16px 0 0;padding:14px 14px 24px;direction:rtl;font-family:system-ui,"Segoe UI",Tahoma,sans-serif;box-sizing:border-box}'+
    '.ct-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}.ct-hd b{color:#f0cf6a;font-size:17px}.ct-x{background:none;border:0;color:#f0cf6a;font-size:24px;cursor:pointer}'+
    '.ct-test{background:#2a2410;border:1px solid #6b5a22;color:#f0cf6a;border-radius:10px;padding:8px 10px;font-size:13px;line-height:1.6;margin:6px 0 10px}'+
    '.ct-it{background:#141417;border:1px solid #2c2714;border-radius:12px;padding:10px 12px;margin:8px 0;display:flex;justify-content:space-between;align-items:center;gap:8px}'+
    '.ct-it h4{margin:0 0 3px;font-size:15px;line-height:1.4}.ct-m{font-size:12.5px;color:#9a9078}.ct-p{color:#f0cf6a;font-weight:700;font-size:14px}'+
    '.ct-btn{background:#d4af37;color:#0b0b0d;border:0;border-radius:10px;padding:11px 16px;font-size:15px;font-weight:700;cursor:pointer}.ct-btn.g{background:none;border:1px solid #6b5a22;color:#f0cf6a;font-weight:400}.ct-btn:disabled{opacity:.5}'+
    '.ct-tot{display:flex;justify-content:space-between;font-size:16px;margin:12px 2px;color:#f0cf6a}.ct-mut{color:#9a9078;padding:16px 4px;font-size:14px;line-height:1.7}.ct-ok{color:#8fd19e;font-size:14px;line-height:1.7;margin-top:8px}.ct-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}'+
    '.ct-st{display:inline-block;border-radius:8px;padding:1px 8px;font-size:12px;border:1px solid #6b5a22;color:#f0cf6a}';
    document.head.appendChild(s);
  }
  var S=null;
  function close(){if(S){S.bg.remove();S=null;}}
  function open(tab){
    css();close();
    var bg=$('div','ct-bg'),sh=$('div','ct-sheet'),hd=$('div','ct-hd'),x=$('button','ct-x','×');
    x.setAttribute('aria-label','إغلاق');x.onclick=close;hd.appendChild($('b','','🧺 سلة الخدمات'));hd.appendChild(x);sh.appendChild(hd);
    var tabs=$('div','ct-row'),body=$('div');
    var b1=$('button','ct-btn g','السلة'),b2=$('button','ct-btn g','طلباتي التجريبية');tabs.appendChild(b1);tabs.appendChild(b2);
    sh.appendChild(tabs);sh.appendChild(body);bg.appendChild(sh);
    bg.onclick=function(e){if(e.target===bg)close();};document.body.appendChild(bg);
    S={bg:bg,body:body};
    b1.onclick=function(){cartView();};b2.onclick=function(){ordersView();};
    if(tab==='orders')ordersView();else cartView();
  }
  function banner(){return $('div','ct-test','وضع تجريبي: مفيش دفع ولا خصم ولا بيانات بتروح لأي حد. الطلب بيتسجّل على جهازك بس.');}
  function cartView(){
    var b=S.body;b.textContent='';b.appendChild(banner());
    var a=rd(KC);
    if(!a.length){b.appendChild($('div','ct-mut','السلة فاضية. افتح أي خدمة من «سوق الخدمات» واضغط «أضف للسلة».'));return;}
    a.forEach(function(i){
      var r=$('div','ct-it'),l=$('div');l.appendChild($('h4','',i.title));l.appendChild($('div','ct-m',i.name+' · '+money(i.price)));
      var d=$('button','ct-btn g','حذف');d.onclick=function(){rm(i.id);refresh();cartView();};r.appendChild(l);r.appendChild(d);b.appendChild(r);
    });
    var t=$('div','ct-tot');t.appendChild($('span','','الإجمالي'));t.appendChild($('b','',money(total(a))));b.appendChild(t);
    var go=$('button','ct-btn','إتمام الطلب (تجريبي)'),msg=$('div');b.appendChild(go);b.appendChild(msg);
    go.onclick=function(){
      go.disabled=true;
      if(MODE!=='test'){msg.className='ct-mut';msg.textContent='الدفع الحقيقي لسه مش متفعّل.';return;}
      var o=rd(KO);var id='T'+Date.now().toString(36).toUpperCase();
      o.unshift({id:id,at:Date.now(),items:a,total:total(a),status:'تجريبي'});
      if(!wr(KO,o.slice(0,30))){go.disabled=false;msg.className='ct-mut';msg.textContent='تعذّر الحفظ على الجهاز.';return;}
      wr(KC,[]);refresh();msg.className='ct-ok';msg.textContent='تم تسجيل الطلب التجريبي رقم '+id+'. هتلاقيه في «طلباتي التجريبية».';
      setTimeout(function(){if(S)ordersView();},1200);
    };
  }
  function ordersView(){
    var b=S.body;b.textContent='';b.appendChild(banner());
    var o=rd(KO);
    if(!o.length){b.appendChild($('div','ct-mut','مفيش طلبات تجريبية لسه.'));return;}
    o.forEach(function(x){
      var r=$('div','ct-it'),l=$('div');l.appendChild($('h4','','طلب '+x.id));
      l.appendChild($('div','ct-m',x.items.length+' خدمة · '+money(x.total)+' · '+new Date(x.at).toLocaleDateString('ar-EG')));
      l.appendChild($('div','ct-m',x.items.map(function(i){return i.title;}).join('، ')));
      r.appendChild(l);r.appendChild($('span','ct-st',x.status));b.appendChild(r);
    });
    var c=$('button','ct-btn g','مسح الطلبات التجريبية');c.onclick=function(){wr(KO,[]);ordersView();};b.appendChild(c);
  }
  var cb=null;
  function refresh(){if(cb)cb.textContent='🧺  السلة'+(rd(KC).length?' ('+rd(KC).length+')':'');}
  function hook(){
    new MutationObserver(function(){
      var m=document.querySelector('.nx-menu');
      if(m&&!m.querySelector('[data-cart]')){
        cb=$('button','nx-mi','');cb.setAttribute('data-cart','1');refresh();
        cb.onclick=function(){m.remove();open();};m.appendChild(cb);
      }
    }).observe(document.body,{childList:true});
  }
  window.AwlamiCart={open:open,mode:MODE,btn:function(v){
    var b=$('button','ct-btn',inCart(v.id)?'✓ في السلة':'🧺 أضف للسلة');b.style.marginTop='10px';
    b.onclick=function(){if(inCart(v.id)){open();return;}if(add(v)){b.textContent='✓ في السلة';refresh();}};return b;}};
  function start(){hook();}
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
