// UNDERTALE fan project. Scene following and manual track choice are separate controls.
(() => {
 const {tracks,pools}=CQuestMusicCatalog,VERSION='20261210-audiofix2';
 let stored={};try{stored=JSON.parse(localStorage.getItem('c-underground-music')||'{}')||{}}catch{}
 let prefs={enabled:true,volume:22,mode:'auto',followScene:true,...stored,policyVersion:2};
 if(stored.policyVersion!==2){prefs.followScene=true;prefs.mode='auto'}
 prefs.followScene=prefs.followScene!==false;prefs.volume=Number.isFinite(Number(prefs.volume))?Math.max(0,Math.min(100,Number(prefs.volume))):22;
 if(!['auto','shuffle'].includes(prefs.mode)&&!tracks[prefs.mode])prefs.mode='auto';
 // A new page is a new scene: only explicitly pinned music survives navigation.
 if(prefs.followScene)prefs.mode='auto';
 let unlocked=false,current='',lastScene='',activeScene=null,fade=null,failed=false,gasterActive=false,generation=0;
 const audio=new Audio();audio.preload='none';audio.id='backgroundMusic';audio.hidden=true;document.body.append(audio);
 const panel=document.createElement('section');panel.className='music-panel';panel.setAttribute('aria-label','背景音乐控制');
 panel.innerHTML=`<div class="music-top"><span>♫ UNDERTALE / ${Object.keys(tracks).length} 首曲目</span><button id="musicToggle"></button></div><label class="music-follow"><input id="musicFollowScene" type="checkbox"> 跟随当前场景自动切歌</label><div id="musicScene" class="music-scene"></div><div id="musicNow" aria-live="polite"></div><div class="music-controls"><label for="musicVolume">音乐 <span id="volumeValue"></span></label><input id="musicVolume" type="range" min="0" max="100"><label for="musicMode" class="sr-only">手动选择音乐</label><select id="musicMode"><option value="auto">恢复当前场景歌单</option><option value="shuffle">当前场景内随机选曲</option><optgroup label="手动选曲">${Object.entries(tracks).map(([id,t])=>`<option value="${id}">${t[0]}</option>`).join('')}</optgroup></select></div><p class="music-policy" id="musicPolicy"></p><div class="music-transport"><button id="musicPrev" aria-label="上一首背景音乐">上一首</button><span id="musicQueue"></span><button id="musicNext" aria-label="下一首背景音乐">下一首</button></div>`;
 document.querySelector('aside').append(panel);
 const $=s=>document.querySelector(s),toggle=$('#musicToggle'),label=$('#musicNow'),volume=$('#musicVolume'),mode=$('#musicMode'),follow=$('#musicFollowScene');volume.value=prefs.volume;mode.value=prefs.mode;follow.checked=prefs.followScene;
 const persist=()=>{try{localStorage.setItem('c-underground-music',JSON.stringify(prefs))}catch{}};
 function scene(){
  if(gasterActive)return {id:'gaster',pool:'gaster',name:'Gaster · 隐藏档案室'};
  if(view==='map')return {id:'map',pool:'map',name:'地下世界地图'};
  if(view==='review')return {id:'review',pool:'review',name:'错题补给站'};
  if(view==='cheat')return {id:'cheat',pool:'cheat',name:'考前速查 · 安静阅读'};
  if(view==='exam'){const pool=state.exam?(state.exam.done?'examDone':'examRunning'):'examIntro';return {id:pool,pool,name:state.exam?(state.exam.done?'模拟考 · 结果':'模拟考 · 专注作答'):'最后的走廊 · 试炼准备'}}
  const area=['ruins','ruins','snow','snow','water','lab','hot','last'][chapter]||'ruins',who=COURSE[chapter]?.who||'toriel';
  const pool=tab==='quiz'?({toriel:'torielQuiz',papyrus:'papyrusQuiz',sans:'sansQuiz',alphys:chapter===6?'hotQuiz':'labQuiz'}[who]):tab==='code'?area+'Code':area;
  return {id:`lesson:${chapter}:${tab}`,pool,name:`${COURSE[chapter]?.name||'关卡'} · ${tab==='quiz'?'知识试炼':tab==='code'?'编程练习':'学习讲解'}`};
 }
 function queue(){if(tracks[prefs.mode])return [prefs.mode];const pool=pools[activeScene?.pool]||pools.map;return prefs.mode==='shuffle'&&!prefs.followScene?Object.keys(tracks).filter(k=>!['focus','gaster'].includes(k)):pool}
 const targetVolume=()=>prefs.volume/100*(gasterActive ? .5 : view==='exam'&&state.exam&&!state.exam.done ? .55 : tab==='code'&&view==='lesson' ? .75 : 1);
 function updateLabel(){toggle.textContent=prefs.enabled?(unlocked?'暂停音乐':'播放音乐'):'播放音乐';toggle.setAttribute('aria-pressed',String(prefs.enabled&&unlocked));follow.checked=prefs.followScene;mode.value=prefs.mode;$('#volumeValue').textContent=prefs.volume+'%';$('#musicScene').textContent='当前场景：'+(activeScene?.name||'地图');$('#musicPolicy').textContent=prefs.followScene?(tracks[prefs.mode]?'本界面用你选的歌；切换界面后恢复场景配乐。':'切换界面会自动匹配；也可随时手选一首。'):'已固定手动音乐，不随界面变化。';$('#musicQueue').textContent=tracks[prefs.mode]?'手选 · 单曲循环':`场景歌单 · ${queue().length} 首`;label.textContent=failed?'播放受阻，点“播放音乐”重试':!prefs.enabled?'已暂停':!unlocked?'点击页面开始音乐':document.hidden?'页面在后台 · 已暂停':tracks[current||queue()[0]][0]}
 function clearFade(){clearInterval(fade);fade=null}
 function fadeIn(){clearFade();const token=++generation;audio.volume=0;audio.play().then(()=>{if(token!==generation)return;failed=false;updateLabel();fade=setInterval(()=>{audio.volume=Math.min(targetVolume(),audio.volume+.03);if(audio.volume>=targetVolume())clearFade()},45)}).catch(e=>{if(token!==generation||e.name==='AbortError')return;failed=true;updateLabel()})}
 function choose(id){clearFade();generation++;audio.pause();current=id;failed=false;const url=new URL('assets/music/'+tracks[id][1],location.href);url.searchParams.set('v',VERSION);audio.src=url.href;audio.loop=!!tracks[prefs.mode];if(prefs.enabled&&unlocked&&!document.hidden)fadeIn()}
 function sync(){const s=scene();activeScene=s;if(lastScene!==s.id){lastScene=s.id;if(prefs.followScene){prefs.mode='auto';choose((pools[s.pool]||pools.map)[0]);persist()}else if(!current)choose(queue()[0])}if(!current)choose(queue()[0]);if(!prefs.enabled||!unlocked||document.hidden){clearFade();generation++;audio.pause();updateLabel();return}if(audio.paused)fadeIn();else if(!fade)audio.volume=targetVolume();updateLabel()}
 function next(step=1){const manual=!!tracks[prefs.mode],q=manual?Object.keys(tracks):queue();let id;if(prefs.mode==='shuffle'){const candidates=q.filter(k=>k!==current);id=candidates[Math.floor(Math.random()*candidates.length)]||q[0]}else id=q[(Math.max(0,q.indexOf(current))+step+q.length)%q.length];if(manual)prefs.mode=id;choose(id);persist();updateLabel()}
 toggle.onclick=()=>{prefs.enabled=!(prefs.enabled&&unlocked&&!failed);unlocked=true;failed=false;persist();sync()};
 volume.oninput=()=>{prefs.volume=Number(volume.value);clearFade();audio.volume=targetVolume();persist();updateLabel()};
 mode.onchange=()=>{prefs.mode=mode.value;unlocked=true;prefs.enabled=true;if(prefs.mode==='auto')prefs.followScene=true;activeScene=scene();choose(queue()[0]);persist();updateLabel()};
 follow.onchange=()=>{prefs.followScene=follow.checked;if(prefs.followScene){prefs.mode='auto';activeScene=scene();choose((pools[activeScene.pool]||pools.map)[0])}else if(prefs.mode==='auto'){prefs.mode=current||queue()[0];audio.loop=true}persist();updateLabel()};
 $('#musicNext').onclick=()=>{unlocked=true;prefs.enabled=true;next(1)};$('#musicPrev').onclick=()=>{unlocked=true;prefs.enabled=true;next(-1)};audio.addEventListener('ended',()=>{if(prefs.enabled)next(1)});
 function unlock(e){if(e?.target?.closest?.('#musicToggle'))return;unlocked=true;sync()}document.addEventListener('pointerdown',unlock,{once:true});document.addEventListener('keydown',unlock,{once:true});document.addEventListener('click',e=>{if(!unlocked&&e.target.closest?.('button')?.id!=='musicToggle')unlock(e)},true);
 document.addEventListener('visibilitychange',sync);window.addEventListener('quest-scene',sync);window.addEventListener('gaster-room',e=>{gasterActive=!!e.detail?.active;sync()});audio.addEventListener('error',()=>{failed=true;updateLabel()});new MutationObserver(sync).observe($('#main'),{childList:true});sync();
})();
