// Original, level-normalized UT effects. HTMLAudio plays directly in the click gesture.
(() => {
 const VERSION='20261210-audiofix3',base=new URL('assets/sfx/',document.currentScript.src),files={select:'select.wav',move:'movemenu.wav',heal:'heal_c.wav',hurt:'hurt1_c.wav'},names={select:'点击',move:'选中',heal:'回血',hurt:'受伤'};
 let prefs={enabled:true,volume:60};try{prefs={...prefs,...JSON.parse(localStorage.getItem('c-underground-sfx')||'{}')}}catch{}prefs.volume=Number.isFinite(Number(prefs.volume))?Math.max(0,Math.min(100,Number(prefs.volume))):60;
 const clips=new Map();let lastPlayed='',lastError='',lastClick=0,playing=false,sequence=0;
 const persist=()=>{try{localStorage.setItem('c-underground-sfx',JSON.stringify(prefs))}catch{}};
 const repair=document.documentElement.dataset.enableAnswerSound;
 if(repair&&['127.0.0.1','localhost'].includes(location.hostname)&&prefs.localRepair!==repair){prefs.enabled=true;if(!prefs.volume)prefs.volume=60;prefs.localRepair=repair;persist()}
 function publishSettings(){document.querySelector('.gaster-modal iframe')?.contentWindow?.postMessage({kind:'cquest-sfx-settings',enabled:prefs.enabled,volume:prefs.volume},location.origin)}
 function paintAnswers(){window.CQuestAnswerSound?.paint(document.querySelector('#main')||document,prefs,kind=>play(kind,{preview:true}))}
 function stop(){sequence++;for(const a of clips.values()){a.pause();try{a.currentTime=0}catch{}}playing=false}
 function label(){const b=document.querySelector('#sound');if(b){b.textContent='音效：'+(prefs.enabled?'开':'关');b.setAttribute('aria-pressed',String(prefs.enabled))}const slider=document.querySelector('#sfxVolume');if(slider)slider.value=prefs.volume;const value=document.querySelector('#sfxValue');if(value)value.textContent=prefs.volume+'%';const status=document.querySelector('#sfxStatus');if(status)status.textContent=lastError||(!prefs.enabled?'音效已关闭':!prefs.volume?'音效音量为0':playing?'正在播放：'+names[lastPlayed]:'音效就绪 · 点击下方试听');paintAnswers();publishSettings()}
 function clip(name){if(!clips.has(name)){const url=new URL(files[name],base);url.searchParams.set('v',VERSION);const a=new Audio(url.href);a.preload='auto';a.dataset.effect=name;a.hidden=true;document.body.append(a);a.onended=()=>{if(lastPlayed===name){playing=false;label()}};a.onerror=()=>{lastError='音效文件加载失败，请刷新后再试听。';label()};clips.set(name,a)}return clips.get(name)}
 function play(name,{preview=false}={}){
  if(!files[name]||document.hidden||(!preview&&(!prefs.enabled||!prefs.volume)))return Promise.resolve(false);
  if(preview){prefs.enabled=true;if(!prefs.volume)prefs.volume=60;persist()}
  if(['select','move'].includes(name)&&!preview){const now=performance.now();if(now-lastClick<30)return Promise.resolve(false);lastClick=now}
  if(!['select','move'].includes(name)||preview)stop();
  const a=clip(name),token=sequence;a.volume=prefs.volume/100;a.muted=false;try{a.currentTime=0}catch{}lastError='';lastPlayed=name;
  // Do not await fetching/decoding or AudioContext.resume() before this call.
  const promise=a.play();label();return Promise.resolve(promise).then(()=>{if(token!==sequence||!prefs.enabled){a.pause();return false}playing=true;label();window.dispatchEvent(new CustomEvent('quest-sfx-played',{detail:{name,transport:'html-audio'}}));return true}).catch(e=>{if(token!==sequence||e.name==='AbortError')return false;playing=false;lastError=e.name==='NotAllowedError'?'浏览器尚未允许声音，请点击下方试听按钮开启。':'播放失败，请点击下方试听重试。';label();return false});
 }
 window.CQuestSFX={play,get settings(){return {...prefs}},get status(){const a=clips.get(lastPlayed);return {lastPlayed,lastError,playing,paused:a?.paused??true,currentTime:a?.currentTime??0,volume:a?.volume??0,muted:a?.muted??false}},setEnabled(v){prefs.enabled=!!v;if(!prefs.enabled)stop();persist();label()}};
 const panel=document.createElement('div');panel.className='sfx-settings';panel.innerHTML='<label for="sfxVolume">游戏音效 <span id="sfxValue"></span></label><input id="sfxVolume" aria-label="游戏音效音量" type="range" min="0" max="100"><small id="sfxStatus" role="status"></small><div class="sfx-preview"><button data-sfx-preview="select">试听点击</button><button data-sfx-preview="heal">试听回血</button><button data-sfx-preview="hurt">试听受伤</button></div><small>试听会开启音效；音乐与音效可分别静音。</small>';document.querySelector('.music-panel')?.append(panel);
 document.querySelector('#sound').onclick=()=>{window.CQuestSFX.setEnabled(!prefs.enabled);if(prefs.enabled)play('select')};
 document.querySelector('#sfxVolume').oninput=e=>{prefs.volume=Number(e.target.value);for(const a of clips.values())a.volume=prefs.volume/100;if(!prefs.volume)stop();persist();label()};
 document.querySelectorAll('[data-sfx-preview]').forEach(b=>b.onclick=()=>play(b.dataset.sfxPreview,{preview:true}));
 function warm(){for(const name of Object.keys(files))clip(name)}document.addEventListener('pointerdown',warm,{once:true,capture:true});document.addEventListener('keydown',warm,{once:true,capture:true});
 document.addEventListener('click',e=>{const b=e.target.closest?.('button');if(!b||b.disabled||b.id==='sound'||b.hasAttribute('data-sfx-preview')||b.hasAttribute('data-result-sfx'))return;play(b.matches('[data-choice],[data-exam]')?'move':'select')},true);
 window.addEventListener('quest-feedback',e=>{if(typeof e.detail?.correct==='boolean')play(e.detail.correct?'heal':'hurt')});
 window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==document.querySelector('.gaster-modal iframe')?.contentWindow)return;if(e.data?.kind==='cquest-sfx-settings-request'){publishSettings();return}if(e.data?.kind==='cquest-sfx-replay'&&['heal','hurt'].includes(e.data.sound)){play(e.data.sound,{preview:true});return}if(e.data?.kind==='cquest-sfx'&&files[e.data.sound])play(e.data.sound)});
 window.addEventListener('storage',e=>{if(e.key!=='c-underground-sfx'||!e.newValue)return;try{const next=JSON.parse(e.newValue);prefs.enabled=next.enabled!==false;prefs.volume=Math.max(0,Math.min(100,Number(next.volume)||0));if(!prefs.enabled||!prefs.volume)stop();label()}catch{}});
 new MutationObserver(paintAnswers).observe(document.querySelector('#main'),{childList:true,subtree:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});label();
})();
