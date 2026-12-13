'use strict';
(() => {
 const $ = id => document.getElementById(id);
 const root = document.documentElement;
 // V5.5: render directional arrows as vector artwork, never as emoji.
 const arrowNS='http://www.w3.org/2000/svg';
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode(node){return /↗[\uFE0E\uFE0F]?/.test(node.data)&&!node.parentElement.closest('script,style,textarea,pre,code,svg')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});
 const arrowNodes=[];while(walker.nextNode())arrowNodes.push(walker.currentNode);
 for(const node of arrowNodes){const fragment=document.createDocumentFragment();const parts=node.data.split(/(↗[\uFE0E\uFE0F]?)/);for(const part of parts){if(!part)continue;if(part.startsWith('↗')){const svg=document.createElementNS(arrowNS,'svg');svg.setAttribute('class','nog-arrow');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');const path=document.createElementNS(arrowNS,'path');path.setAttribute('d','M6 18 18 6M8 6h10v10');svg.append(path);fragment.append(svg)}else fragment.append(document.createTextNode(part))}node.replaceWith(fragment)}

 const consentKey='nog-consent-v1';
 const readConsent=()=>{try{const c=JSON.parse(localStorage.getItem(consentKey));return c && c.version===1 && typeof c.theme==='boolean' && Number.isFinite(c.expires) && c.expires>Date.now()?c:null}catch{return null}};
 let consent=readConsent();
 const clearTheme=()=>{try{localStorage.removeItem('nog-theme')}catch{}};
 const getTheme=()=>{try{return consent?.theme?localStorage.getItem('nog-theme'):null}catch{return null}};
 const syncTheme=()=> $('themeBtn')?.setAttribute('aria-pressed',String(root.classList.contains('dark')));
 const setTheme=v=>{root.classList.toggle('dark',v==='dark');syncTheme();if(consent?.theme){try{localStorage.setItem('nog-theme',v)}catch{}}};
 if(!consent?.theme)clearTheme();if(getTheme()==='dark')root.classList.add('dark');syncTheme();
 $('themeBtn')?.addEventListener('click',()=>setTheme(root.classList.contains('dark')?'light':'dark'));
 $('resetTheme')?.addEventListener('click',()=>{root.classList.remove('dark');syncTheme();clearTheme()});
 const banner=$('cookieBanner'),options=$('cookieOptions'),custom=$('cookieCustomize'),pref=$('cookieTheme');
 const openCookies=(expanded=false)=>{banner.hidden=false;options.hidden=!expanded;custom.setAttribute('aria-expanded',String(expanded));pref.checked=consent?.theme===true};
 const saveConsent=(theme)=>{const expires=new Date();expires.setMonth(expires.getMonth()+6);consent={version:1,theme,expires:expires.getTime()};try{localStorage.setItem(consentKey,JSON.stringify(consent))}catch{};if(theme)setTheme(root.classList.contains('dark')?'dark':'light');else clearTheme();banner.hidden=true;options.hidden=true;custom.setAttribute('aria-expanded','false')};
 if(!consent)openCookies();
 $('cookieAccept').addEventListener('click',()=>saveConsent(true));$('cookieReject').addEventListener('click',()=>saveConsent(false));$('cookieSave').addEventListener('click',()=>saveConsent(pref.checked));
 custom.addEventListener('click',()=>{options.hidden=!options.hidden;custom.setAttribute('aria-expanded',String(!options.hidden));if(!options.hidden)pref.focus()});
 for(const b of document.querySelectorAll('[data-cookie-open]'))b.addEventListener('click',()=>{openCookies(true);custom.focus()});
 const mega=$('mega'), megaBtn=$('megaBtn'), mobile=$('mobileNav'), menuBtn=$('menuBtn');
 const showMega=v=>{mega.hidden=!v;megaBtn.setAttribute('aria-expanded',String(v))};
 const showMobile=v=>{if(v)showMega(false);mobile.hidden=!v;menuBtn.setAttribute('aria-expanded',String(v));};
 mobile.addEventListener('click',e=>{if(e.target.closest('a'))showMobile(false)});
 matchMedia('(max-width: 900px)').addEventListener('change',()=>{showMega(false);showMobile(false)});
 // Avoid native focus scrolling the sticky menu button into the document flow.
 menuBtn.addEventListener('pointerdown',event=>{if(event.isPrimary&&event.button===0)event.preventDefault()});
 menuBtn.setAttribute('aria-controls','mobileNav');menuBtn.setAttribute('aria-expanded','false');
 megaBtn.addEventListener('click',()=>showMega(mega.hidden));menuBtn.addEventListener('click',()=>showMobile(mobile.hidden));
 document.addEventListener('click',e=>{if(!mega.hidden&&!mega.contains(e.target)&&!megaBtn.contains(e.target))showMega(false);if(!mobile.hidden&&!mobile.contains(e.target)&&!menuBtn.contains(e.target))showMobile(false)});
 const dialog=$('searchDialog'), input=$('searchInput'), output=$('searchResults');
 const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const renderSearch=()=>{const q=normalize(input.value.trim());const list=(window.NOG_SEARCH||[]).filter(x=>!q||normalize(x.title+' '+x.description).includes(q));output.replaceChildren();if(!list.length){const p=document.createElement('p');p.textContent=dialog.dataset.empty;output.append(p)}for(const item of list.slice(0,20)){const a=document.createElement('a'),strong=document.createElement('strong'),small=document.createElement('small');a.href=item.url;strong.textContent=item.title;small.textContent=item.description;a.append(strong,small);output.append(a)}};
 const openSearch=()=>{showMega(false);showMobile(false);if(!dialog.open){dialog.showModal();input.focus();renderSearch()}};
 $('searchBtn').addEventListener('click',openSearch);$('closeSearch').addEventListener('click',()=>dialog.close());input.addEventListener('input',renderSearch);
 dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}});
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}if(e.key==='Escape'){showMega(false);showMobile(false)}});
 for(const b of document.querySelectorAll('[data-filter]'))b.addEventListener('click',()=>{for(const x of document.querySelectorAll('[data-filter]'))x.setAttribute('aria-pressed',String(x===b));for(const c of document.querySelectorAll('[data-category]'))c.hidden=b.dataset.filter!=='all'&&b.dataset.filter!==c.dataset.category});
 if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){root.classList.add('motion');const observer=new IntersectionObserver(entries=>{for(const x of entries)if(x.isIntersecting){x.target.classList.add('visible');observer.unobserve(x.target)}},{threshold:.08});document.querySelectorAll('.reveal').forEach(x=>observer.observe(x));}
})();
