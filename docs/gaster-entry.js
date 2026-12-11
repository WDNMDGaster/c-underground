(() => {
 const entry=document.createElement('button');entry.className='gaster-door';entry.innerHTML='<span>▥</span><small>???</small>';entry.title='打开 Gaster 隐藏题库';entry.setAttribute('aria-label','打开 Gaster 隐藏题库');document.body.append(entry);
 const modal=document.createElement('dialog');modal.className='gaster-modal';modal.innerHTML='<div class="gaster-windowbar"><span>UNKNOWN WINDOW / GASTER</span><button aria-label="关闭隐藏题库">关闭窗口 ×</button></div><iframe title="Gaster 独立题库房间"></iframe>';document.body.append(modal);
 addEventListener('message',e=>{if(e.origin===location.origin&&e.source===modal.querySelector('iframe').contentWindow&&e.data?.kind==='gaster-return')modal.close()});
 const frame=modal.querySelector('iframe');let loaded=false, resumeClock=false;
 function notify(active){window.dispatchEvent(new CustomEvent('gaster-room',{detail:{active}}));frame.contentWindow?.postMessage({kind:'gaster-visibility',active},location.origin)}
 entry.onclick=()=>{if(!loaded){frame.src='gaster.html?v=20261211-public1';loaded=true}resumeClock=running;if(running){running=false;document.querySelector('#clockToggle').textContent='继续计时'}modal.showModal();notify(true)};
 modal.querySelector('button').onclick=()=>modal.close();modal.addEventListener('close',()=>{notify(false);if(resumeClock){running=true;document.querySelector('#clockToggle').textContent='暂停计时'}resumeClock=false});modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
})();
