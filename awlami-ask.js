/* Awlami "اسأل أولامي" — shared snippet for every Awlami site. One file before </body>.
   Local answers from knowledge.json (same retrieval engine as mind_rag.js / build_knowledge.py,
   no server, no generation). Every answer is a quoted chunk with source name + link.
   No match = fixed line + 3 suggested topics. Empty question = suggestions.
   knowledge.json cached in localStorage 7 days; offline after first load.
   Load failure with no cache = «حاول تاني لما النت يرجع».
   Cloud fallback (Groq free API) is READY BUT DISABLED (owner decision 2026-12-02):
   chain is local first, cloud only when local has no answer, and only after the user
   accepts the privacy notice (stored per browser). Activate with AWK_CLOUD=true + a key.
   Usage: <script src=".../awlami-ask.js" data-knowledge-url=".../knowledge.json" data-accent="#d4af37"></script>
   Additive: touches nothing on the host page. */
(function(){
  'use strict';
  if (window.AwlamiAsk) return;
  var me = document.currentScript || {};
  var ds = me.dataset || {};
  var KNOW_URL = ds.knowledgeUrl || 'https://awlami.pages.dev/awlami-network/knowledge.json';
  var ACCENT = ds.accent || '#d4af37';
  var CACHE_KEY = 'awlami_knowledge_v1';
  /* Groq cloud fallback — disabled. A client-side key would be visible; prefer a proxy on activation. */
  var AWK_CLOUD = ds.cloud==='1'; // off everywhere until activation
  var GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
  var GROQ_MODEL = 'llama-3.3-70b-versatile';
  var GROQ_KEY = ds.groqKey||'';
  var CONSENT_KEY = 'awlami_mind_cloud_consent';
  var WEEK = 7*24*60*60*1000;

  var AR_DIAC = /[\u0617-\u061A\u064B-\u0652\u0640]/g;
  var TOKEN = /[\u0621-\u064Aa-zA-Z0-9]+/g;
  var PREFIXES = ['وال','بال','كال','فال','لل','ال'];
  var STOP = {};
  'في من على الى إلى عن مع هذا هذه ذلك التي الذي ان أن إن كان كانت هو هي ما لا قد او أو ثم كل بعد قبل بين حتى عند هل لم لن'.split(' ').forEach(function(w){STOP[w]=1;});
  function normChar(s){
    s = (s||'').replace(AR_DIAC,'');
    return s.replace(/أ/g,'ا').replace(/إ/g,'ا').replace(/آ/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase();
  }
  function normalize(text){
    var out=[];
    (normChar(text).match(TOKEN)||[]).forEach(function(tok){
      var t=tok,i,p;
      for(i=0;i<PREFIXES.length;i++){p=PREFIXES[i];if(t.indexOf(p)===0&&t.length-p.length>=3){t=t.slice(p.length);break;}}
      if(t.charAt(0)==='و'&&t.length>=5)t=t.slice(1);
      if(t.length>=2&&!STOP[normChar(t)]&&!STOP[t])out.push(t);
    });
    return out;
  }
  function overlap(a,b){var s={},n=0;a.forEach(function(t){s[t]=1;});b.forEach(function(t){if(s[t])n++;});return n;}
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}

  /* retrieval: top matching chunk, as-is, with source — same scoring as the news engine */
  function bestChunk(question,knowledge){
    var q=normalize(question);
    if(!q.length||!knowledge||!knowledge.chunks)return null;
    var best=null,bestScore=0;
    knowledge.chunks.forEach(function(c){
      var ct=c.t&&c.t.length?c.t:normalize((c.title||'')+' '+(c.text||''));
      var s=overlap(q,ct);
      if(s>bestScore){bestScore=s;best=c;}
    });
    return bestScore>=3?best:null;
  }
  function suggestions(knowledge){
    var seen={},out=[];
    (knowledge&&knowledge.chunks||[]).slice().sort(function(a,b){return (a.time||'')<(b.time||'')?1:-1;}).forEach(function(c){
      var t=(c.topics&&c.topics[0])||(c.title||'').slice(0,30);
      if(t&&!seen[t]){seen[t]=1;out.push(t);}
    });
    return out.slice(0,3);
  }

  /* knowledge loading: 7-day localStorage cache + background revalidate */
  var know={data:null,failed:false};
  function readCache(){
    try{var r=JSON.parse(localStorage.getItem(CACHE_KEY)||'null');if(r&&r.data)return r;}catch(e){}
    return null;
  }
  function loadKnowledge(){
    var c=readCache();
    if(c&&c.data){know.data=c.data;}
    return fetch(KNOW_URL).then(function(r){
      if(!r.ok)throw new Error('http '+r.status);
      return r.json();
    }).then(function(d){
      know.data=d;
      try{localStorage.setItem(CACHE_KEY,JSON.stringify({ts:Date.now(),data:d}));}catch(e){}
    }).catch(function(){
      if(!know.data)know.failed=true;
    });
  }

  function css(){
    return '.awk-btn{position:fixed;left:16px;bottom:16px;z-index:99998;min-width:56px;height:56px;border-radius:28px;border:none;cursor:pointer;background:'+ACCENT+';color:#0b0b0d;font-family:inherit;font-size:14px;font-weight:700;padding:0 18px;box-shadow:0 4px 14px rgba(0,0,0,.35)}'+
    '@media(max-width:820px){.awk-btn{bottom:78px;min-width:44px;width:44px;height:44px;padding:0;border-radius:22px;font-size:0}'+
    '.awk-btn::before{content:"؟";font-size:20px;font-weight:700;line-height:1}}'+
    '.awk-panel{position:fixed;left:0;right:0;bottom:0;height:50vh;z-index:99999;background:#0b0b0d;color:#eee;border-top:2px solid '+ACCENT+';border-radius:16px 16px 0 0;display:flex;flex-direction:column;direction:rtl;font-family:inherit;box-shadow:0 -6px 24px rgba(0,0,0,.5);transform:translateY(105%);transition:transform .25s ease}'+
    '.awk-panel.awk-open{transform:translateY(0)}'+
    '.awk-head{padding:12px 16px;border-bottom:1px solid #222}'+
    '.awk-head b{color:'+ACCENT+';font-size:15px;display:block}'+
    '.awk-head span{color:#999;font-size:12px}'+
    '.awk-close{position:absolute;left:12px;top:12px;background:none;border:none;color:#999;font-size:18px;cursor:pointer}'+
    '.awk-body{flex:1;overflow-y:auto;padding:12px 16px;font-size:14px;line-height:1.9}'+
    '.awk-q{background:#1a1a1e;border-radius:12px;padding:6px 12px;margin:6px 0 6px 20%;font-size:13px}'+
    '.awk-a{background:#101014;border:1px solid #222;border-radius:12px;padding:8px 12px;margin:6px 20% 6px 0}'+
    '.awk-a p{margin:2px 0}'+
    '.awk-src{color:'+ACCENT+';font-size:12px}.awk-src a{color:'+ACCENT+'}'+
    '.awk-chips{margin:6px 0}.awk-chip{display:inline-block;background:#1a1a1e;border:1px solid #333;border-radius:14px;color:#ccc;font-size:12px;padding:3px 10px;margin:3px;cursor:pointer}'+
    '.awk-consent{border:1px solid #333;border-radius:10px;padding:8px 12px;margin:6px 0;font-size:13px;color:#ccc;background:#141417}'+
    '.awk-input{display:flex;gap:8px;padding:10px 12px;border-top:1px solid #222}'+
    '.awk-input input{flex:1;background:#1a1a1e;border:1px solid #333;border-radius:12px;color:#eee;font-family:inherit;font-size:14px;padding:8px 12px;outline:none}'+
    '.awk-input button{background:'+ACCENT+';border:none;border-radius:12px;color:#0b0b0d;font-family:inherit;font-size:14px;font-weight:700;padding:8px 16px;cursor:pointer}';
  }
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}

  function mount(){
    var st=el('style');st.textContent=css();document.head.appendChild(st);
    var btn=el('button','awk-btn','اسأل أولامي');btn.setAttribute('aria-label','اسأل أولامي');
    var panel=el('div','awk-panel');
    panel.setAttribute('role','dialog');panel.setAttribute('aria-label','اسأل أولامي');
    var head=el('div','awk-head');
    head.appendChild(el('b',null,'اسأل أولامي'));
    head.appendChild(el('span',null,'يجاوب من محتوى أولامي بس'));
    var close=el('button','awk-close','✕');close.setAttribute('aria-label','إغلاق');
    var body=el('div','awk-body');
    var bar=el('div','awk-input');
    var input=document.createElement('input');input.type='text';input.placeholder='اكتب سؤالك هنا…';input.setAttribute('aria-label','سؤالك');
    var ask=el('button',null,'اسأل');
    bar.appendChild(input);bar.appendChild(ask);
    panel.appendChild(close);panel.appendChild(head);panel.appendChild(body);panel.appendChild(bar);
    document.body.appendChild(btn);document.body.appendChild(panel);

    function addChips(list){
      var box=el('div','awk-chips');
      list.forEach(function(t){
        var chip=el('button','awk-chip',t);
        chip.addEventListener('click',function(){input.value='ايه آخر أخبار '+t+'؟';submit();});
        box.appendChild(chip);
      });
      body.appendChild(box);
    }
    function answer(html,srcName,srcUrl){
      var a=el('div','awk-a');
      var p=el('p');p.innerHTML=html;a.appendChild(p);
      var s=el('span','awk-src');
      if(srcUrl){var l=document.createElement('a');l.href=srcUrl;l.target='_blank';l.rel='noopener';l.textContent=srcName||'المصدر';s.appendChild(l);}
      else s.textContent=srcName||'';
      a.appendChild(s);body.appendChild(a);body.scrollTop=body.scrollHeight;
    }
    function submit(){
      var q=input.value.trim();
      if(!q){
        if(know.failed){answer('<p>حاول تاني لما النت يرجع.</p>','عوالم');return;}
        answer('<p>اسأل عن أي موضوع من محتوى أولامي، مثلًا:</p>','عوالم');
        addChips(suggestions(know.data));body.scrollTop=body.scrollHeight;return;
      }
      body.appendChild(el('div','awk-q',q));input.value='';
      if(know.failed){answer('<p>حاول تاني لما النت يرجع.</p>','عوالم');return;}
      if(!know.data){answer('<p>لحظة واحدة… جاري تجهيز المعرفة.</p>','عوالم');loadKnowledge().then(function(){submitRetry(q);});return;}
      respond(q);
    }
    function submitRetry(q){
      if(know.failed||!know.data){answer('<p>حاول تاني لما النت يرجع.</p>','عوالم');return;}
      respond(q);
    }
    function cloudOffer(q){
      var consent=null;try{consent=localStorage.getItem(CONSENT_KEY);}catch(e){}
      if(consent==='yes'){addCloudButton(q);return;}
      if(consent==='no')return;
      var n=el('div','awk-consent');
      n.appendChild(el('p',null,'مفيش إجابة موثقة محلية. تحب أبعت سؤالك لمساعد سحابي (Groq)؟ سؤالك هيطلع بره جهازك لخوادم Groq، والرد السحابي مش من محتوى أولامي وممكن يغلط.'));
      var yes=el('button','awk-chip','موافق — اسأل السحابة');
      var no=el('button','awk-chip','لأ، كفاية كده');
      yes.addEventListener('click',function(){try{localStorage.setItem(CONSENT_KEY,'yes');}catch(e){}n.remove();askCloud(q);});
      no.addEventListener('click',function(){try{localStorage.setItem(CONSENT_KEY,'no');}catch(e){}n.remove();});
      n.appendChild(yes);n.appendChild(no);body.appendChild(n);body.scrollTop=body.scrollHeight;
    }
    function addCloudButton(q){
      var b=el('button','awk-chip','اسأل السحابة عن ده');
      b.addEventListener('click',function(){b.remove();askCloud(q);});
      body.appendChild(b);body.scrollTop=body.scrollHeight;
    }
    function askCloud(q){
      answer('<p>بسأل السحابة…</p>','عوالم');
      fetch(GROQ_URL,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+GROQ_KEY},
        body:JSON.stringify({model:GROQ_MODEL,messages:[
          {role:'system',content:'أنت مساعد عربي بيجاوب بالعامية المصرية البسيطة، باختصار وصدق. لو مش متأكد من معلومة قول مش متأكد.'},
          {role:'user',content:q}],max_tokens:400,temperature:0.3})})
      .then(function(r){if(!r.ok)throw new Error('http '+r.status);return r.json();})
      .then(function(d){
        var t=d&&d.choices&&d.choices[0]&&d.choices[0].message&&d.choices[0].message.content;
        answer('<p>'+esc(t||'مفيش رد.')+'</p>','مساعد سحابي (Groq) — مش من محتوى أولامي');
      })
      .catch(function(){answer('<p>السحابة مش متاحة دلوقتي. حاول تاني.</p>','عوالم');});
    }
    function respond(q){
      var c=bestChunk(q,know.data);
      if(c){
        var html='<p>'+esc(c.text)+'</p>';
        answer(html,c.source,c.url);
      }else{
        answer('<p>لسه مفيش عندنا إجابة موثقة عن ده. ممكن تسأل عن:</p>','عوالم');
        addChips(suggestions(know.data));
        if(AWK_CLOUD)cloudOffer(q);
        body.scrollTop=body.scrollHeight;
      }
    }
    btn.addEventListener('click',function(){
      panel.classList.add('awk-open');
      if(!know.data&&!know.failed)loadKnowledge();
      if(!body.childNodes.length){
        if(know.failed){answer('<p>حاول تاني لما النت يرجع.</p>','عوالم');}
        else{answer('<p>أهلًا! اسألني عن أي موضوع من محتوى أولامي:</p>','عوالم');}
      }
      setTimeout(function(){input.focus();},300);
    });
    close.addEventListener('click',function(){panel.classList.remove('awk-open');});
    ask.addEventListener('click',submit);
    input.addEventListener('keydown',function(e){if(e.key==='Enter')submit();});
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);
  else mount();

  window.AwlamiAsk={normalize:normalize,bestChunk:bestChunk,suggestions:suggestions};
})();

;try{if(!/(^|\.)awlamygames\./i.test(location.hostname)){
/* ===== v316: "اسأل أولامي" layout fix (additive; the widget's own code is untouched) ===== */
(function(){try{
var D=document;
var CSS=''
+'.awk-panel{z-index:2147482600!important}'
+'.awk-btn{z-index:2147482550!important}'
+'.awk-panel .awk-input{padding-bottom:calc(10px + env(safe-area-inset-bottom,0px))!important}'
+'body.swAskOn .awk-btn{display:none!important}'
+'body.swAskOn .aw-topbar{display:none!important}'
+'body.swAskOn .bub{display:none!important}'
+'body.swAskOn #sh-ca{display:none!important}';
var st=D.createElement('style');st.id='swAskCSS';st.textContent=CSS;(D.head||D.documentElement).appendChild(st);
function wire(){
  var p=D.querySelector('.awk-panel'); if(!p) return false;
  function sync(){ if(p.classList.contains('awk-open')) D.body.classList.add('swAskOn'); else D.body.classList.remove('swAskOn'); }
  if(!p.__swWired){p.__swWired=1;new MutationObserver(sync).observe(p,{attributes:true,attributeFilter:['class']});}
  sync(); return true;
}
if(!wire()){var n=0,t=setInterval(function(){if(wire()||++n>40)clearInterval(t);},400);}
setTimeout(wire,1500);setTimeout(wire,4000);
}catch(e){}})();
/* ===== v316b: greeting + "about Awlami" answers for the shared ask widget (shoof layer) ===== */
(function(){try{
var D=document;
var SITES=[
 ['أولامي','البوابة الرئيسية','https://awlamyhome.blogspot.com/'],
 ['عوالم TV','وثائقيات وأخبار','https://awalemtv.blogspot.com/'],
 ['شوف','كرتون وأفلام','https://shoofcartoon.blogspot.com/'],
 ['المتجر','منتجات مختارة','https://awlamy.blogspot.com/'],
 ['أدوات AI','أدوات ذكية مجانية','https://awlamyai.blogspot.com/'],
 ['أولامي بلاي','ألعاب عربية','https://awlamygames.blogspot.com/'],
 ['شبكة أولامي','تواصل آمن للعائلة','https://awlami.pages.dev/awlami-network/'],
 ['فكر','اسأل بالعربي','https://awlami.pages.dev/fikr-ask/'],
 ['أولامي ID','حساب واحد للمواقع','https://awlami.pages.dev/awlami-id/'],
 ['أولامي ستوديو','أدوات الإبداع','https://awlamyhome.blogspot.com/p/blog-page_29.html']
];
function norm(s){
  return String(s||'').replace(/[\u0617-\u061A\u064B-\u0652\u0640]/g,'')
    .replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase().trim();
}
var GREET=/^(اهلا|هلا|مرحبا|السلام عليكم|سلام عليكم|هاي|hi|hello|hey|صباح الخير|مساء الخير|صباح النور|ازيك|إزيك|عامل ايه|اخبارك|شكرا|تسلم)/;
var ABOUT=/(اولامي|awlami)/;
function kind(q){
  var n=norm(q);
  if(!n) return '';
  if(GREET.test(n)) return 'greet';
  if(ABOUT.test(n)&&/(ايه|هي|هو|فيها|فيه|بتعمل|معناها|مواقع|موقع|شبكه|شعار|هويه|تعريف)/.test(n)) return 'about';
  return '';
}
function el(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function bubble(body,q,html){
  var b=D.createElement('div');
  var qq=el('div','awk-q',q); b.appendChild(qq);
  var a=el('div','awk-a'); a.innerHTML=html; b.appendChild(a);
  body.appendChild(b);
  body.scrollTop=body.scrollHeight;
  return b;
}
function answer(body,q,k){
  if(k==='greet'){
    bubble(body,q,'<p>أهلاً بك. اسألني عن أي موضوع من محتوى أولامي: المواقع، الأدوات، الكرتون، أو الأخبار.</p>');
  } else {
    var list=SITES.map(function(s){return '<a href="'+s[2]+'" rel="noopener">'+s[0]+'</a> — '+s[1];}).join('<br>');
    bubble(body,q,'<p>أولامي شبكة مواقع عربية آمنة للعائلة، عشرة مواقع بهوية واحدة:</p><p class="awk-src">'+list+'</p>');
  }
  var chips=el('div','awk-chips');
  ['إيه هي أولامي؟','فيه إيه في المتجر؟','أخبار عوالم TV'].forEach(function(t){
    var c=el('span','awk-chip',t);
    c.addEventListener('click',function(){
      var inp=D.querySelector('.awk-input input'); var btn=D.querySelector('.awk-input button');
      if(inp&&btn){inp.value=t;btn.click();}
    });
    chips.appendChild(c);
  });
  body.appendChild(chips);
  body.scrollTop=body.scrollHeight;
}
function handle(ev){
  var inp=D.querySelector('.awk-input input');
  if(!inp) return false;
  var q=inp.value||'';
  var k=kind(q);
  if(!k) return false;
  var body=D.querySelector('.awk-panel .awk-body');
  if(!body) return false;
  ev.preventDefault(); ev.stopImmediatePropagation();
  answer(body,q,k);
  inp.value='';
  return true;
}
function wire(){
  if(D.__swAskWire) return true;
  var btn=D.querySelector('.awk-input button');
  if(!btn) return false;
  D.__swAskWire=1;
  D.addEventListener('click',function(e){
    var t=e.target;
    if(t&&t.closest&&t.closest('.awk-input button')) handle(e);
  },true);
  D.addEventListener('keydown',function(e){
    if(e.key==='Enter'&&e.target&&e.target.matches&&e.target.matches('.awk-input input')) handle(e);
  },true);
  return true;
}
if(!wire()){var n=0,t=setInterval(function(){if(wire()||++n>40)clearInterval(t);},400);}
setTimeout(wire,1500);setTimeout(wire,4000);
}catch(e){}})();

}}catch(e){}
;try{if(!/(^|\.)awlamygames\./i.test(location.hostname)&&!document.getElementById('awk-brain-js')){var __b=document.createElement('script');__b.id='awk-brain-js';__b.src='https://awlami.pages.dev/awlami-network/awlami-ask-brain.js';document.head.appendChild(__b);}}catch(e){}
;try{if(!document.getElementById('awk-inapp-js')){var __i=document.createElement('script');__i.id='awk-inapp-js';__i.src='https://awlami.pages.dev/awlami-network/awlami-inapp.js?v=1';document.head.appendChild(__i);}}catch(e){}
;try{if(!document.getElementById('awk-logos-js')){var __l=document.createElement('script');__l.id='awk-logos-js';__l.src='https://awlami.pages.dev/awlami-network/awlami-logos.js?v=2';document.head.appendChild(__l);}}catch(e){}
