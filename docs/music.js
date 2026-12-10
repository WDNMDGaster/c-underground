// UNDERTALE fan-project soundtrack. Original assets retain their original rights.
(() => {
 const {tracks,pools}=CQuestMusicCatalog;
 let prefs={enabled:true,volume:22,mode:'auto'};
 try{prefs={...prefs,...JSON.parse(localStorage.getItem('c-underground-music')||'{}')}}catch{}
 prefs.volume=Number.isFinite(Number(prefs.volume))?Math.max(0,Math.min(100,Number(prefs.volume))):22;
 if(!['auto','shuffle'].includes(prefs.mode)&&!tracks[prefs.mode])prefs.mode='auto';
 let unlocked=false,current='',context='',fade=null,failed=false,gasterActive=false,generation=0;
 const audio=new Audio();audio.preload='none';audio.id='backgroundMusic';audio.hidden=true;document.body.append(audio);
 const panel=document.createElement('section');panel.className='music-panel';panel.setAttribute('aria-label','背景音乐控制');
 panel.innerHTML=`<div class="music-top"><span>♫ UNDERTALE / ${Object.keys(tracks).length} 首曲目</span><button id="musicToggle"></button></div><div id="musicNow" aria-live="polite"></div><div class="music-controls"><label for="musicVolume">音量 <span id="volumeValue"></span></label><input id="musicVolume" type="range" min="0" max="100" step="1"><label for="musicMode" class="sr-only">选择背景音乐</label><select id="musicMode"><option value="auto">场景歌单 · 自动轮播</option><option value="shuffle">全部曲目 · 随机轮播</option><optgroup label="单曲循环">${Object.entries(tracks).map(([id,t])=>`<option value="${id}">${t[0]}</option>`).join('')}</optgroup></select></div><div class="music-transport"><button id="musicPrev" aria-label="上一首背景音乐">上一首</button><span id="musicQueue"></span><button id="musicNext" aria-label="下一首背景音乐">下一首</button></div>`;
 document.querySelector('aside').append(panel);
 const $=s=>document.querySelector(s),toggle=$('#musicToggle'),label=$('#musicNow'),volume=$('#musicVolume'),mode=$('#musicMode');volume.value=prefs.volume;mode.value=prefs.mode;
 const persist=()=>{try{localStorage.setItem('c-underground-music',JSON.stringify(prefs))}catch{}};
 function scene(){if(prefs.mode!=='auto')return prefs.mode;if(gasterActive)return 'gaster';if(view==='review'||view==='cheat')return 'review';if(view==='exam')return state.exam?(state.exam.done?'examDone':'examRunning'):'examIntro';if(view!=='lesson')return 'map';if(tab==='code')return 'code';return ['ruins','ruins','snow','snow','water','lab','hot','last'][chapter]}
 function queue(){const key=scene();return prefs.mode==='shuffle'?Object.keys(tracks).filter(k=>!['focus','gaster'].includes(k)):pools[key]&&prefs.mode==='auto'?pools[key]:[key]}
 const targetVolume=()=>prefs.volume/100*(gasterActive ? .5 : view==='exam'&&state.exam&&!state.exam.done ? .55 : 1);
 function updateLabel(){toggle.textContent=prefs.enabled?(unlocked?'暂停音乐':'播放音乐'):'播放音乐';toggle.setAttribute('aria-pressed',String(prefs.enabled&&unlocked));$('#volumeValue').textContent=prefs.volume+'%';const q=queue();$('#musicQueue').textContent=prefs.mode==='auto'?`场景歌单 · ${q.length} 首`:prefs.mode==='shuffle'?`随机曲库 · ${q.length} 首`:'单曲循环';label.textContent=failed?'音乐未能播放，点击“播放音乐”重试':!prefs.enabled?'已暂停 · 保留当前播放位置':!unlocked?'点击页面开始音乐 · 默认轻声播放':document.hidden?'页面在后台 · 音乐已暂停':tracks[current||q[0]][0]}
 function fadeIn(){clearInterval(fade);const token=++generation;audio.volume=0;audio.play().then(()=>{if(token!==generation)return;failed=false;updateLabel();fade=setInterval(()=>{const goal=targetVolume();audio.volume=Math.min(goal,audio.volume+.025);if(audio.volume>=goal){clearInterval(fade);fade=null}},60)}).catch(e=>{if(token!==generation||e.name==='AbortError')return;failed=true;updateLabel()})}
 function choose(id){clearInterval(fade);fade=null;generation++;audio.pause();current=id;failed=false;audio.src='assets/music/'+tracks[id][1];audio.loop=!['auto','shuffle'].includes(prefs.mode);if(prefs.enabled&&unlocked&&!document.hidden)fadeIn()}
 function sync(){const next=scene();if(context!==next){context=next;choose(queue()[0])}if(!prefs.enabled||!unlocked||document.hidden){clearInterval(fade);fade=null;generation++;audio.pause();updateLabel();return}if(audio.paused)fadeIn();else if(!fade)audio.volume=targetVolume();updateLabel()}
 function next(step=1){const manual=!['auto','shuffle'].includes(prefs.mode),q=manual?Object.keys(tracks):queue();let id;if(prefs.mode==='shuffle'){const candidates=q.filter(k=>k!==current);id=candidates[Math.floor(Math.random()*candidates.length)]||q[0]}else id=q[(Math.max(0,q.indexOf(current))+step+q.length)%q.length];if(manual){prefs.mode=id;mode.value=id;context=scene();persist()}choose(id);updateLabel()}
 toggle.onclick=()=>{prefs.enabled=!(prefs.enabled&&unlocked&&!failed);unlocked=true;failed=false;persist();sync()};
 volume.oninput=()=>{prefs.volume=Number(volume.value);clearInterval(fade);fade=null;audio.volume=targetVolume();persist();updateLabel()};
 mode.onchange=()=>{prefs.mode=mode.value;unlocked=true;prefs.enabled=true;persist();sync()};
 $('#musicNext').onclick=()=>{unlocked=true;prefs.enabled=true;next(1);persist()};$('#musicPrev').onclick=()=>{unlocked=true;prefs.enabled=true;next(-1);persist()};audio.addEventListener('ended',()=>{if(prefs.enabled)next(1)});
 function unlock(e){if(e.target.closest?.('#musicToggle'))return;unlocked=true;sync();document.removeEventListener('pointerdown',unlock);document.removeEventListener('keydown',unlock)}document.addEventListener('pointerdown',unlock);document.addEventListener('keydown',unlock);
 document.addEventListener('visibilitychange',sync);window.addEventListener('gaster-room',e=>{gasterActive=!!e.detail?.active;sync()});audio.addEventListener('error',()=>{failed=true;updateLabel()});new MutationObserver(sync).observe($('#main'),{childList:true});
 const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('c-underground-audio'):null;if(channel){audio.addEventListener('playing',()=>channel.postMessage('playing'));channel.onmessage=()=>{prefs.enabled=false;clearInterval(fade);fade=null;generation++;audio.pause();updateLabel()}}sync();
})();
