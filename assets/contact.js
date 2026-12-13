"use strict";
(() => {
 const form=document.getElementById('contactForm');
 if(!form)return;
 const status=document.getElementById('contactStatus');
 const standard=document.getElementById('contactStandard');
 const primary=form.querySelector('button[type="submit"]');
 const original=Array.from(primary.childNodes,node=>node.cloneNode(true));
 let busy=false;
 const show=(message)=>{status.hidden=false;status.textContent=message};
 form.addEventListener('submit',async event=>{
  if(busy){event.preventDefault();return;}
  if(event.submitter===standard)return;
  event.preventDefault();
  if(!form.reportValidity())return;
  const data=new FormData(form);
  busy=true; primary.disabled=true;standard.disabled=true;
  primary.textContent=form.dataset.sending;form.setAttribute('aria-busy','true');show(form.dataset.sending);
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),20000);
  try{
   const response=await fetch(form.action,{method:'POST',headers:{Accept:'application/json'},body:data,signal:controller.signal,credentials:'omit',cache:'no-store'});
   if(response.status===429){show(form.dataset.rate);return;}
   const result=await response.json();
   if(response.ok && result.ok===true){show(form.dataset.success);form.reset();}
   else show(form.dataset.error);
  }catch(error){show(error.name==='AbortError'?form.dataset.timeout:form.dataset.error);}
  finally{clearTimeout(timer);busy=false;primary.disabled=false;standard.disabled=false;primary.replaceChildren(...original.map(node=>node.cloneNode(true)));form.removeAttribute('aria-busy');}
 });
})();
