(function(root){
 const types={single:'单选',multi:'多选',judge:'判断',fill:'填空',short:'简答'};
 const norm=v=>String(v??'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
 function validate(input){
  if(!input||input.version!==1||typeof input.title!=='string'||!input.title.trim()||!Array.isArray(input.questions)||!input.questions.length||input.questions.length>5000)throw Error('题库需要 version:1、title 和1—5000道 questions。');
  const seen=new Set();const str=(v,max=20000)=>typeof v==='string'?v.slice(0,max):'';
  const questions=input.questions.map((raw,index)=>{
   const at='第'+(index+1)+'题：';if(!raw||typeof raw!=='object')throw Error(at+'题目格式错误');
   const q={id:str(raw.id,100)||'q-'+(index+1),type:raw.type,prompt:str(raw.prompt),chapter:str(raw.chapter,150)||'未分组',explanation:str(raw.explanation),source:str(raw.source,500),image:str(raw.image,1500000)};
   if(['__proto__','constructor','prototype'].includes(q.id))throw Error(at+'题目ID为保留名称');
   if(seen.has(q.id))throw Error(at+'题目ID重复');seen.add(q.id);
   if(!types[q.type])throw Error(at+'type只能是single、multi、judge、fill或short');
   if(!q.prompt.trim())throw Error(at+'缺少题干prompt');
   if(q.image&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(q.image))throw Error(at+'图片须为PNG/JPEG/WebP的base64数据');
   q.options=Array.isArray(raw.options)?raw.options.map((o,j)=>({id:typeof o==='string'?String.fromCharCode(65+j):str(o?.id,20),text:typeof o==='string'?o:str(o?.text)})):[];
   if(q.type==='judge'&&!q.options.length)q.options=[{id:'A',text:'正确'},{id:'B',text:'错误'}];
   q.answer=Array.isArray(raw.answer)?raw.answer.map(x=>String(x).trim()):typeof raw.answer==='string'?[raw.answer.trim()]:[];
   if(!q.answer.length||q.answer.some(x=>!x))throw Error(at+'缺少答案answer');
   if(['single','multi','judge'].includes(q.type)){
    if(q.options.length<2||q.options.length>26||q.options.some(o=>!o.id||!o.text)||new Set(q.options.map(o=>o.id)).size!==q.options.length)throw Error(at+'需2—26个ID唯一且非空的选项');
    if(q.answer.some(a=>!q.options.some(o=>o.id===a))||new Set(q.answer).size!==q.answer.length)throw Error(at+'答案必须对应选项ID且不能重复');
    if(q.type!=='multi'&&q.answer.length!==1)throw Error(at+'单选和判断只能有一个答案');
    if(q.type==='judge'&&q.options.length!==2)throw Error(at+'判断题必须有两个选项');
   }
   return q;
  });
  return {version:1,id:str(input.id,100)||'bank-'+Date.now().toString(36),title:input.title.trim().slice(0,150),description:str(input.description,3000),questions};
 }
 function grade(q,response){
  if(q.type==='short')return null;
  if(q.type==='fill')return q.answer.some(a=>norm(a)===norm(response));
  const got=Array.isArray(response)?response:[];
  return got.length===q.answer.length&&q.answer.every(a=>got.includes(a));
 }
 function parseText(text){
  const chunks=text.replace(/\r/g,'').split(/\n\s*---+\s*\n/);let title='自定义题库';
  const map={'单选':'single','多选':'multi','判断':'judge','填空':'fill','简答':'short'};
  const questions=[];
  for(let chunk of chunks){const titleMatch=chunk.match(/^#\s+(.+)$/m);if(titleMatch){title=titleMatch[1].trim();chunk=chunk.replace(titleMatch[0],'')}
   if(!chunk.trim())continue;
   const match=chunk.trim().match(/^\[(单选|多选|判断|填空|简答)\]\s*([\s\S]*)$/);if(!match)throw Error('文本中每题须以[单选]、[多选]、[判断]、[填空]或[简答]开头，用单独一行 --- 分题。');
   const q={id:'q-'+(questions.length+1),type:map[match[1]],prompt:'',options:[],answer:[],chapter:'未分组',explanation:''};let section='prompt';
   for(const line of match[2].split('\n')){const s=line.trim();let m;if((m=s.match(/^([A-Z])[.．、]\s*(.*)$/))){q.options.push({id:m[1],text:m[2]});section='option'}else if((m=s.match(/^答案[:：]\s*(.*)$/))){q.answer=q.type==='fill'?m[1].split('|').map(s=>s.trim()):q.type==='short'?[m[1]]:m[1].split(/[,，、\s]+/).filter(Boolean);section='answer'}else if((m=s.match(/^解析[:：]\s*(.*)$/))){q.explanation=m[1];section='explanation'}else if((m=s.match(/^章节[:：]\s*(.*)$/))){q.chapter=m[1];section='chapter'}else if(section==='prompt')q.prompt+=(q.prompt?'\n':'')+line;else if(section==='option')q.options[q.options.length-1].text+='\n'+line;else if(section==='explanation')q.explanation+='\n'+line;else if(section==='answer'&&q.type==='short')q.answer[0]+='\n'+line;}
   if(q.type==='judge'){q.answer=q.answer.map(a=>['对','正确','true','是'].includes(a)?'A':['错','错误','false','否'].includes(a)?'B':a)}questions.push(q);
  }
  return validate({version:1,title,questions});
 }
 const example={version:1,id:'example-five-types',title:'五种题型示例（可替换）',questions:[{id:'s1',type:'single',chapter:'示例',prompt:'下列哪个是偶数？',options:['3','4','5'],answer:['B'],explanation:'4除以2余数为0。'},{id:'m1',type:'multi',chapter:'示例',prompt:'选出全部偶数。',options:['2','3','4'],answer:['A','C'],explanation:'多选必须全部选对，不多选、不漏选。'},{id:'j1',type:'judge',prompt:'1是素数。',answer:['B']},{id:'f1',type:'fill',prompt:'C语言程序入口函数名是？',answer:['main','main()']},{id:'t1',type:'short',prompt:'说说你准备怎样复习。',answer:['参考：先梳理考点，再限时练习并重做错题。'],explanation:'简答题由你对照参考答案自评，不计入客观题自动评分。'}]};
 root.GasterCore={types,validate,grade,parseText,example,norm};
 if(typeof module!=='undefined')module.exports=root.GasterCore;
})(typeof window==='undefined'?globalThis:window);
