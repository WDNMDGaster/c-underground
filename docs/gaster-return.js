document.querySelector('#gaster-return').onclick=()=>{
 if(parent!==window)parent.postMessage({kind:'gaster-return'},location.origin);
 else location.assign('index.html');
};
