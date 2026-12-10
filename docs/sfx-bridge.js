(() => {
 let prefs={enabled:true,volume:60};
 const paint=()=>window.CQuestAnswerSound?.paint(document.querySelector('#room')||document,prefs,kind=>parent.postMessage({kind:'cquest-sfx-replay',sound:kind},location.origin));
 document.addEventListener('click',e=>{const b=e.target.closest?.('button');if(!b||b.disabled||parent===window||b.hasAttribute('data-result-sfx'))return;parent.postMessage({kind:'cquest-sfx',sound:b.matches('[data-pick]')?'move':'select'},location.origin)},true);
 window.addEventListener('message',e=>{if(e.source!==parent||e.origin!==location.origin||e.data?.kind!=='cquest-sfx-settings')return;prefs={enabled:!!e.data.enabled,volume:Number(e.data.volume)||0};paint()});
 new MutationObserver(paint).observe(document.querySelector('#room'),{childList:true,subtree:true});if(parent!==window)parent.postMessage({kind:'cquest-sfx-settings-request'},location.origin);
})();
