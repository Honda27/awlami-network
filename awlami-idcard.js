/* بطاقة هوية أولامي ID - طبقة منفصلة فوق شبكة أولامي. قراءة فقط: لا تصرف ولا تكسب نقاط. */
(function(){
  if(window.__awlCard) return; window.__awlCard=1;
  var TIERS=[[0,'عضو','#9fb3a8'],[100,'فضي','#c9d1d6'],[300,'ذهبي','#f5c542'],[800,'ماسي','#6fe3ff']];
  function tier(n){var t=TIERS[0],nx=null;for(var i=0;i<TIERS.length;i++){if(n>=TIERS[i][0]){t=TIERS[i];nx=TIERS[i+1]||null}}return {name:t[1],color:t[2],next:nx,lvl:TIERS.indexOf(t)+1}}
  function info(){var I=window.AwlamyID;if(!I||!I.user())return null;var u=I.user(),d=I.doc()||{};var earned=d.earnedTotal||d.points||0;
    return {name:d.name||u.displayName||(u.email||'').split('@')[0]||'عضو أولامي',code:(window.AwlamyEye?window.AwlamyEye.idNumber(u.uid):'AWL-'+String(u.uid||'').slice(0,6).toUpperCase()),points:d.points||0,earned:earned,t:tier(earned),since:d.created?new Date(d.created).toLocaleDateString('ar-EG',{year:'numeric',month:'long'}):''}}
  var css=document.createElement('style');css.textContent=
  '#awc-btn{position:fixed;top:8px;left:92px;z-index:2147482998;background:#10261d;color:#f5c542;border:1px solid #f5c542;border-radius:999px;padding:6px 12px;font:700 13px system-ui,sans-serif;cursor:pointer;display:none}'+
  '#awc-ov{position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:2147483100;display:none;align-items:center;justify-content:center;padding:16px}'+
  '#awc-card{width:100%;max-width:340px;border-radius:20px;padding:18px;color:#fff;font-family:system-ui,sans-serif;direction:rtl;background:linear-gradient(145deg,#0f2d22,#07140f);border:2px solid var(--c);box-shadow:0 10px 40px rgba(0,0,0,.6),0 0 24px var(--c)}'+
  '#awc-card .r{display:flex;justify-content:space-between;align-items:center}'+
  '#awc-card .av{width:54px;height:54px;border-radius:50%;background:var(--c);color:#111;display:flex;align-items:center;justify-content:center;font:800 24px system-ui}'+
  '#awc-card .b{display:inline-block;background:var(--c);color:#111;border-radius:999px;padding:3px 12px;font-weight:800;font-size:13px}'+
  '#awc-card .bar{height:8px;border-radius:8px;background:#ffffff22;margin:12px 0 4px;overflow:hidden}#awc-card .bar i{display:block;height:100%;background:var(--c)}'+
  '.awc-chip{display:inline-block;margin:0 6px;padding:1px 8px;border-radius:999px;font:700 11px system-ui;background:var(--c);color:#111;vertical-align:middle}';
  document.head.appendChild(css);
  var btn=document.createElement('button');btn.id='awc-btn';btn.textContent='بطاقتي';document.body.appendChild(btn);
  var ov=document.createElement('div');ov.id='awc-ov';document.body.appendChild(ov);
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function show(){var x=info();if(!x)return;var pct=x.t.next?Math.min(100,Math.round((x.earned-TIERS[x.t.lvl-1][0])/(x.t.next[0]-TIERS[x.t.lvl-1][0])*100)):100;
    ov.innerHTML='<div id="awc-card" style="--c:'+x.t.color+'"><div class="r"><div><div style="font-size:12px;opacity:.7">بطاقة هوية</div><div style="font-weight:800;color:#f5c542">أولامي ID</div></div><span class="b">'+x.t.name+' · مستوى '+x.t.lvl+'</span></div>'+
    '<div class="r" style="margin-top:16px;justify-content:flex-start;gap:12px"><div class="av">'+esc(x.name.charAt(0))+'</div><div><div style="font-size:18px;font-weight:800">'+esc(x.name)+'</div><div style="font-size:12px;opacity:.7;letter-spacing:1px">'+x.code+'</div></div></div>'+
    '<div class="bar"><i style="width:'+pct+'%"></i></div><div style="font-size:12px;opacity:.8">'+(x.t.next?('باقي '+(x.t.next[0]-x.earned)+' نقطة لمستوى '+x.t.next[1]):'أعلى مستوى')+'</div>'+
    '<div class="r" style="margin-top:12px"><div>النقاط <b>'+x.points+'</b></div><div style="font-size:12px;opacity:.7">'+(x.since?'عضو منذ '+x.since:'')+'</div></div></div>';
    ov.style.display='flex'}
  btn.onclick=show;ov.onclick=function(e){if(e.target===ov)ov.style.display='none'};
  function mark(){var x=info();btn.style.display=x?'block':'none';if(!x)return;
    var root=document.getElementById('root');if(!root)return;
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),n,hits=[];
    while((n=w.nextNode())){var s=n.nodeValue.trim();if(s&&s===x.name&&n.parentNode&&!n.parentNode.querySelector('.awc-chip')&&!(n.parentNode.nextSibling&&n.parentNode.nextSibling.className==='awc-chip')&&n.parentNode.children.length===0&&s.length<40)hits.push(n.parentNode)}
    hits.slice(0,40).forEach(function(p){var c=document.createElement('span');c.className='awc-chip';c.style.setProperty('--c',x.t.color);c.textContent='ID '+x.t.name;c.onclick=show;p.parentNode.insertBefore(c,p.nextSibling)})}
  var tm;new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(mark,300)}).observe(document.body,{childList:true,subtree:true});
  function hook(){if(window.AwlamyID&&AwlamyID.on)AwlamyID.on(function(){setTimeout(mark,100)});else setTimeout(hook,500)}hook();
  setTimeout(mark,1500);
  window.AwlamyCard={open:show};
})();
(function(){
  var st=document.createElement('style');st.textContent='#root{padding-top:46px}';document.head.appendChild(st);
  function fix(){var chip=document.getElementById('awl-id-chip'),bar=document.getElementById('ol-install');if(!chip)return;
    var vis=bar&&!bar.hidden&&bar.style.display!=='none'&&bar.offsetHeight>0;
    chip.style.setProperty('bottom',(vis?bar.offsetHeight+22:14)+'px','important');
    document.body.style.paddingBottom=vis?'':'';}
  setInterval(fix,500);fix();
})();
(function(){
  var V='1.3.0';
  try{fetch('https://awlami.pages.dev/dl/version.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){var n=j&&j.apps&&j.apps['com.awlami.network'];if(n&&n.version){V=String(n.version).replace(/^v/i,'');apply()}}).catch(function(){})}catch(e){}
  function apply(){var els=document.querySelectorAll('.ol-ver');for(var i=0;i<els.length;i++){var n=els[i].lastChild;if(n&&n.nodeType===3&&n.nodeValue!==V){n.nodeValue=V}}}
  var tm;new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(apply,150)}).observe(document.body,{childList:true,subtree:true,characterData:true});
  apply();
})();
(function(){
  var base=window.AwlamyCard&&window.AwlamyCard.open,btn=document.getElementById('awc-btn'),ov=document.getElementById('awc-ov'),sig='',tm=null;
  if(!base||!btn||!ov)return;
  function key(){var I=window.AwlamyID,d=I&&I.doc&&I.doc();return d?(d.points+'|'+d.earnedTotal+'|'+d.name):'none'}
  function loading(){ov.innerHTML='<div id="awc-card" style="--c:#f5c542;text-align:center">جاري تحميل بطاقتك...</div>';ov.style.display='flex'}
  function open(){
    var I=window.AwlamyID;if(!I||!I.user())return;
    if(!I.doc())loading();else base();
    sig=key();clearInterval(tm);var n=0;
    tm=setInterval(function(){n++;if(ov.style.display!=='flex'||n>60){clearInterval(tm);return}
      var k=key();if(k!==sig&&k!=='none'){sig=k;base()}},700);
  }
  btn.onclick=open;window.AwlamyCard.open=open;
  if(window.AwlamyID&&AwlamyID.on)AwlamyID.on(function(){if(ov.style.display==='flex'&&key()!==sig&&key()!=='none'){sig=key();base()}});
})();
