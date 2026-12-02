/* Awlami Reply: smart reply suggestions for comment boxes. Additive module, one line in index.html.
   100% local: no text leaves the device. Does not touch the main bundle. */
(function(){
  'use strict';
  if (window.__awlamiReply) return; window.__awlamiReply = true;
  var AR = /[\u0621-\u064a]/;
  var STOP = {'في':1,'من':1,'على':1,'الى':1,'إلى':1,'عن':1,'مع':1,'هذا':1,'هذه':1,'ذلك':1,'التي':1,'الذي':1,'أن':1,'ان':1,'إن':1,'كان':1,'كانت':1,'هو':1,'هي':1,'ما':1,'لا':1,'قد':1,'أو':1,'او':1,'ثم':1,'كل':1,'بعد':1,'قبل':1,'بين':1,'حتى':1,'عند':1,'هل':1,'لم':1,'لن':1,'الله':1,'ده':1,'دي':1,'فيها':1,'علي':1,'انا':1,'أنا':1,'انت':1,'إنت':1};
  var ui={chip:null,forInput:null};

  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function css(){
    if(document.getElementById('aw-reply-css'))return;
    var s=el('style');s.id='aw-reply-css';s.textContent=[
      '.aw-reply-box{direction:rtl;display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0;padding:6px 8px;background:#0f2a21;border:1px solid #1c4034;border-radius:12px;font-family:inherit;}',
      '.aw-reply-box .lab{font-size:12px;color:#5ee0a8;white-space:nowrap;}',
      '.aw-reply-box .sg{flex:1 1 auto;min-width:0;padding:7px 10px;border-radius:10px;border:1px solid #1c4034;background:#0a1f18;color:#bcd6cc;font-family:inherit;font-size:13px;line-height:1.6;cursor:pointer;text-align:right;}',
      '.aw-reply-box .sg:active,.aw-reply-box .sg:focus{outline:2px solid #17855c;}',
      '.aw-reply-box .x{background:none;border:none;color:#6f8d82;font-size:14px;cursor:pointer;padding:2px 6px;}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function words(text){
    var freq={},best=null;
    (text||'').split(/\s+/).forEach(function(w){
      w=w.replace(/[^\u0621-\u064a]/g,'');
      if(w.length<4||STOP[w])return;
      if(w.indexOf('ال')===0&&w.length>5)w=w.slice(2);
      freq[w]=(freq[w]||0)+1;
      if(!best||freq[w]>freq[best])best=w;
    });
    return best;
  }
  function contextText(input){
    var node=input,found='';
    for(var i=0;i<7&&node;i++){
      node=node.parentElement;if(!node)break;
      if(node.querySelector('button[aria-label="أعجبني"]')){found=node.textContent||'';break;}
    }
    if(!found){
      node=input;
      for(var j=0;j<5&&node;j++){node=node.parentElement;if(node&&(node.textContent||'').length>60){found=node.textContent;}}
    }
    found=found.replace(input.value||'','').replace(/\s+/g,' ').trim();
    var cut=found.indexOf('أعجبني');if(cut>40)found=found.slice(0,cut);
    return found.slice(0,400);
  }
  function suggest(ctx){
    var out=[];
    var isQ=ctx.indexOf('؟')!==-1;
    var isParty=/مبروك|نجحت|فزت|تخرجت|نجاح|تهنئة|عيد/.test(ctx);
    var kw=words(ctx);
    if(isParty)out.push('مبروووك! تستاهل كل خير، ومن نجاح لنجاح يا رب');
    if(isQ)out.push('سؤال وجيه والله، خليني أشوف الإجابات معاك');
    if(kw)out.push('كلامك عن «'+kw+'» عجبني جدًا، موضوع مهم فعلًا');
    out.push(isQ?'أشوف إن الإجابة تعتمد على التفاصيل، بس رأيي الأولي إنك على صواب':'ما شاء الله كلام جميل، ربنا يباركلك');
    if(out.length<3)out.push('استفدت منك والله، شكرًا على المشاركة');
    if(out.length<3)out.push('ربنا يوفقك، استمر');
    return out.slice(0,3);
  }

  function hide(){if(ui.chip){ui.chip.remove();ui.chip=null;ui.forInput=null;}}
  function insertText(input,text){
    input.focus();
    var proto=input.tagName==='TEXTAREA'?window.HTMLTextAreaElement.prototype:window.HTMLInputElement.prototype;
    var setter=Object.getOwnPropertyDescriptor(proto,'value').set;
    setter.call(input,text);
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.dispatchEvent(new Event('change',{bubbles:true}));
  }
  function show(input){
    if(ui.forInput===input&&ui.chip)return;
    hide();css();
    var ctx=contextText(input);
    var box=el('div','aw-reply-box');
    box.appendChild(el('span','lab','✨ اقتراح رد:'));
    suggest(ctx).forEach(function(s){
      var b=el('button','sg',s);
      b.addEventListener('click',function(){insertText(input,s);hide();});
      box.appendChild(b);
    });
    var x=el('button','x','✕');x.addEventListener('click',hide);box.appendChild(x);
    input.parentElement.insertBefore(box,input);
    ui.chip=box;ui.forInput=input;
  }
  function isCommentInput(e){
    if(!e||(e.tagName!=='INPUT'&&e.tagName!=='TEXTAREA'))return false;
    var aria=e.getAttribute('aria-label')||'',ph=e.placeholder||'';
    return /تعليق|رد/.test(aria)||/تعليق|اكتب رد/.test(ph);
  }
  document.addEventListener('focusin',function(e){if(isCommentInput(e.target))setTimeout(function(){show(e.target);},50);});
  document.addEventListener('focusout',function(e){
    if(ui.forInput===e.target)setTimeout(function(){var a=document.activeElement;if(!ui.chip||!ui.chip.contains(a))hide();},250);
  });
})();
