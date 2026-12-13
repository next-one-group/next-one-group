"use strict";
(() => {
 const form=document.getElementById('contactForm');
 if(!form)return;
 const status=document.getElementById('contactStatus');
 const standard=document.getElementById('contactStandard');
 const primary=form.querySelector('button[type="submit"]');
 const original=primary.textContent;
 let busy=false;
 const show=(message)=>{status.hidden=false;status.textContent=message};
 form.addEventListener('submit',async event=>{
  if(busy){event.preventDefault();return;}
  if(event.submitter===standard)return;
  event.preventDefault();
  if(!form.reportValidity())return;
  busy=true; primary.disabled=true;standard.disabled=true;
  primary.textContent=form.dataset.sending;form.setAttribute('aria-busy','true');show(form.dataset.sending);
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),20000);
  try{
   const data=Object.fromEntries(new FormData(form));
   const response=await fetch('https://formsubmit.co/ajax/ceo.nextone@gmail.com',{
    method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},
    body:JSON.stringify(data),signal:controller.signal,credentials:'omit',cache:'no-store'
   });
   const result=await response.json();
   const message=String(result.message||'');
   if(/activat|confirm|captcha|verif/i.test(message)){show(form.dataset.activation);return;}
   if(response.ok&&(result.success===true||result.success==='true')){show(form.dataset.success);form.reset();}
   else show(form.dataset.error);
  }catch(error){show(error.name==='AbortError'?form.dataset.timeout:form.dataset.error);}
  finally{clearTimeout(timer);busy=false;primary.disabled=false;standard.disabled=false;primary.textContent=original;form.removeAttribute('aria-busy');}
 });
})();
