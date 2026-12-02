/* Awlami shared Firebase loader. Loads the Firebase compat libraries once, so the add-on modules
   stop loading them at the same time and overwriting each other. Additive. */
(function(){
  'use strict';
  if (window.__awlFBp) return;
  var BASE='https://www.gstatic.com/firebasejs/10.12.2/';
  function load(src){return new Promise(function(ok,no){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
  function ready(){return !!(window.firebase&&firebase.auth&&firebase.firestore);}
  window.__awlFBp = ready() ? Promise.resolve() :
    load(BASE+'firebase-app-compat.js').then(function(){return Promise.all([load(BASE+'firebase-auth-compat.js'),load(BASE+'firebase-firestore-compat.js')]);}).catch(function(){});
})();
