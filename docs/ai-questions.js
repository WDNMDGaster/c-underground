(()=>{
 function paint(){document.querySelectorAll('[data-ai-question]').forEach(el=>{if(el.querySelector('.ai-explain'))return;const b=document.createElement('button');b.className='ai-explain';b.textContent='✦ 请 DeepSeek 解析本题';b.onclick=()=>{const item=bank.find(q=>q.id===el.dataset.aiQuestion);if(!item||!feedback)return;const q=item.q;CQuestAI.explain({题目:q[0],选项:q[1],我的作答:q[4]==='fill'?choice:q[1][choice],参考答案:q[1][q[2]],已有解析:q[3]})};el.append(b)})}
 new MutationObserver(paint).observe(document.querySelector('#main'),{childList:true,subtree:true});paint();
})();
