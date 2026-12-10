// UNDERTALE fan-project soundtrack. Third-party audio is NOT covered by the code license; see THIRD_PARTY_NOTICES.md.
(() => {
  const tracks = {
    menu: ['Start Menu · 出发', 'mus_menu0.ogg'],
    ruins: ['Ruins · 遗迹', 'mus_ruins.ogg'],
    snow: ['Snowy · 雪镇', 'mus_snowy.ogg'],
    water: ['Waterfall · 瀑布', 'mus_waterfall.ogg'],
    lab: ['Alphys · 实验室', 'mus_alphysfix.ogg'],
    focus: ['CORE Ambience · 专注', 'mus_core_ambience.ogg'],
    battle: ['Enemy Approaching · 试炼', 'mus_battle1.ogg'],
    shop: ['Shop · 补给', 'mus_shop.ogg'],
    gaster: ['Gaster · 隐藏档案室', 'mus_st_him.ogg']
  };
  let prefs = { enabled: true, volume: 22, mode: 'auto' };
  try { prefs = {...prefs, ...JSON.parse(localStorage.getItem('c-underground-music') || '{}')}; } catch {}
  prefs.volume = Number.isFinite(Number(prefs.volume)) ? Math.max(0, Math.min(100, Number(prefs.volume))) : 22;
  if (prefs.mode !== 'auto' && !tracks[prefs.mode]) prefs.mode = 'auto';
  let unlocked = false, current = '', fade = null, failed = false, gasterActive = false;
  const audio = new Audio(); audio.loop = true; audio.preload = 'none';
  audio.id = 'backgroundMusic'; audio.hidden = true; document.body.append(audio);
  const panel = document.createElement('section');
  panel.className = 'music-panel';
  panel.setAttribute('aria-label', '背景音乐控制');
  panel.innerHTML = `<div class="music-top"><span>♫ UNDERTALE / 原声陪伴</span><button id="musicToggle"></button></div><div id="musicNow" aria-live="polite"></div><div class="music-controls"><label for="musicVolume">音量 <span id="volumeValue"></span></label><input id="musicVolume" type="range" min="0" max="100" step="1"><label for="musicMode" class="sr-only">选择背景音乐</label><select id="musicMode"><option value="auto">跟随学习场景</option>${Object.entries(tracks).map(([id,t])=>`<option value="${id}">${t[0]}</option>`).join('')}</select></div>`;
  document.querySelector('aside').append(panel);
  const toggle = document.querySelector('#musicToggle'), label = document.querySelector('#musicNow'), volume = document.querySelector('#musicVolume'), mode = document.querySelector('#musicMode');
  volume.value = prefs.volume; mode.value = prefs.mode;
  function persist(){try { localStorage.setItem('c-underground-music', JSON.stringify(prefs)); } catch {}}
  function scene(){
    if(prefs.mode !== 'auto') return prefs.mode;
    if(gasterActive) return 'gaster';
    if(view === 'review' || view === 'cheat') return 'shop';
    if(view === 'exam') return state.exam && !state.exam.done ? 'focus' : state.exam?.done ? 'menu' : 'battle';
    if(view !== 'lesson') return 'menu';
    if(tab === 'code') return 'focus';
    return ['ruins','ruins','snow','snow','water','lab','focus','focus'][chapter];
  }
  function targetVolume(){return prefs.volume / 100 * (gasterActive ? .5 : view === 'exam' && state.exam && !state.exam.done ? .55 : 1);}
  function updateLabel(){
    toggle.textContent = prefs.enabled ? (unlocked ? '暂停音乐' : '播放音乐') : '播放音乐';
    toggle.setAttribute('aria-pressed', String(prefs.enabled && unlocked));
    document.querySelector('#volumeValue').textContent = prefs.volume + '%';
    label.textContent = failed ? '音乐未能播放，点击“播放音乐”重试' : !prefs.enabled ? '已暂停 · 保留当前播放位置' : !unlocked ? '点击页面开始音乐 · 默认轻声播放' : document.hidden ? '页面在后台 · 音乐已暂停' : tracks[current || scene()][0];
  }
  function fadeIn(){
    clearInterval(fade); audio.volume = 0;
    const promise = audio.play();
    if(promise) promise.then(()=>{failed=false;updateLabel();fade=setInterval(()=>{const goal=targetVolume();audio.volume=Math.min(goal,audio.volume+.025);if(audio.volume>=goal)clearInterval(fade);},60)}).catch(()=>{failed=true;updateLabel()});
  }
  function sync(){
    const next = scene();
    if(!prefs.enabled || !unlocked || document.hidden){clearInterval(fade);audio.pause();updateLabel();return;}
    if(current !== next){
      clearInterval(fade);audio.pause();current=next;failed=false;
      audio.src = 'assets/music/' + tracks[next][1];fadeIn();
    } else if(audio.paused) fadeIn();
    else audio.volume = targetVolume();
    updateLabel();
  }
  toggle.onclick = () => {prefs.enabled = !(prefs.enabled && unlocked && !failed);unlocked=true;failed=false;persist();sync();};
  volume.oninput = () => {prefs.volume=Number(volume.value);clearInterval(fade);audio.volume=targetVolume();persist();updateLabel();};
  mode.onchange = () => {prefs.mode=mode.value;unlocked=true;prefs.enabled=true;persist();sync();};
  function unlock(e){if(e.target.closest?.('#musicToggle'))return;unlocked=true;sync();document.removeEventListener('pointerdown',unlock);document.removeEventListener('keydown',unlock);}
  document.addEventListener('pointerdown',unlock);document.addEventListener('keydown',unlock);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('gaster-room',e=>{gasterActive=!!e.detail?.active;sync()});
  audio.addEventListener('error',()=>{failed=true;updateLabel()});
  new MutationObserver(sync).observe(document.querySelector('#main'),{childList:true});
  // Multiple open learning tabs should not play different songs at once.
  const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('c-underground-audio') : null;
  if(channel){audio.addEventListener('playing',()=>channel.postMessage('playing'));channel.onmessage=()=>{prefs.enabled=false;audio.pause();clearInterval(fade);updateLabel()};}
  sync();
})();
