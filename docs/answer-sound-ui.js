// Put answer-audio state next to the graded answer.
window.CQuestAnswerSound={paint(root,prefs,play){
 for(const result of root.querySelectorAll('[data-answer-feedback="heal"],[data-answer-feedback="hurt"]')){
  const kind=result.dataset.answerFeedback,name=kind==='heal'?'回血':'受伤';let box=result.querySelector('.answer-audio');
  if(!box){box=document.createElement('div');box.className='answer-audio';const status=document.createElement('span');status.className='answer-audio-status';status.setAttribute('role','status');const button=document.createElement('button');button.type='button';button.setAttribute('data-result-sfx',kind);button.onclick=()=>play(kind);box.append(status,button);result.append(box)}
  const enabled=prefs.enabled&&prefs.volume>0,status=box.querySelector('span'),button=box.querySelector('button'),text=enabled?'答题音效已开启':'答题音效已静音';if(status.textContent!==text)status.textContent=text;const caption=enabled?'重播'+name+'提示音':'开启并播放'+name+'音';if(button.textContent!==caption)button.textContent=caption;
 }
}};
