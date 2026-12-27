/* TG, експериментална версия (по модела на MSQF26): избор на изложение (по семинари / тематично изложение), съдържание на текста
   по теми и “свий”/“развий” при изглед “по точки”. Не зависи от site.js. */
(()=>{'use strict';
const $$=(s,e=document)=>[...e.querySelectorAll(s)],B=document.body,id=x=>document.getElementById(x),EN=document.documentElement.lang==='en';
const LS={g(k){try{return localStorage.getItem('tg.'+k)}catch(_){return null}},s(k,v){try{localStorage.setItem('tg.'+k,v)}catch(_){}}};
const PLAN=B.hasAttribute('data-plan');   /* първо предаване: има само план, текстът е в страниците на семинарите */
const lec=B.dataset.lec,part=B.dataset.them,here=PLAN?null:lec?'lec':part?'them':null,hs=()=>/^#(ch|part)-/.test(location.hash);
/* страницата на семинар е изложение по семинари, страницата на част – тематично; другаде важи последният избор */
let ex=here||(LS.g('expo')==='them'?'them':'lec');if(here)LS.s('expo',here);
function go(){if(!hs())return;const x=id(location.hash.slice(1));if(!x)return;if(x.tagName==='DETAILS')x.open=true;x.scrollIntoView()}
function apply(){B.classList.toggle('them',ex==='them');setTimeout(narrow,60);$$('[data-expo]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.expo===ex)))}
function set(v){ex=v;LS.s('expo',v);apply()}
/* същото място в другото изложение: първият видим абзац (или формула), иначе разделът, в който сме */
function other(){const M=window.TG_TMAP;if(!M)return'index.html';
 const top=scrollY<220,c=[];
 if(!top){const p=$$('main p[id],main .eq[id]').find(x=>x.offsetParent&&x.getBoundingClientRect().bottom>200);if(p)c.push(p.id);
  let s=null;$$('main section[id^="sec-"]').forEach(x=>{if(x.getBoundingClientRect().top<140)s=x});for(;s;s=s.parentElement.closest('section[id^="sec-"]'))c.push(s.id)}
 if(lec){const m=M[lec]||{};if(top){const f=$$('main section[id^="sec-"],main p[id]').map(x=>m[x.id]).find(Boolean);return f?'t'+f[0]+'.html':'index.html'}
  for(const k of c)if(m[k])return't'+m[k][0]+'.html#'+m[k][1];return'index.html'}
 const R={};for(const l in M)for(const k in M[l]){const v=M[l][k];if(String(v[0])===part&&!(v[1] in R))R[v[1]]=[l,k]}
 if(top){const f=$$('main section[id^="sec-"],main p[id]').map(x=>R[x.id]).find(Boolean);return f?f[0]+'.html':'index.html'}
 for(const k of c)if(R[k])return R[k][0]+'.html#'+R[k][1];return'index.html'}
/* първо предаване: след всеки раздел в страницата на семинар стои карта с главата от плана и съседните раздели по плана */
function cards(){const T=(window.TG_THREAD||{})[lec];if(!T)return;const L=window.TG_THREAD_L;
 for(const k in T){const [c,t,p,n]=T[k];
  const a=(r,cl,lab)=>r?'<a class="'+cl+'" href="'+r[0]+'"><small>'+lab+'</small>'+r[1]+' <i>('+r[2]+')</i></a>':'<span></span>';
  const d=document.createElement('nav');d.className='thr';d.innerHTML='<div class="c"><a href="index.html#ch-'+c+'">'+L.ch+' '+c+'. '+t+'</a></div><div class="l">'+a(p,'p',L.prev)+a(n,'n',L.next)+'</div>';
  /* уводът на семинара: картата е преди първия раздел; начало на раздел с подраздели: преди първия подраздел */
  if(k==='top'){const f=document.querySelector('main>section.s1');if(f)f.parentNode.insertBefore(d,f);continue}
  const x=id(k);if(!x||x.tagName!=='SECTION')continue;const kid=[...x.children].find(e=>e.tagName==='SECTION'&&T[e.id]);
  if(kid)x.insertBefore(d,kid);else x.appendChild(d)}}
/* формулите в заглавията на главите: тези заглавия не са сред блоковете, които site.js преобразува */
function heads(){const e=$$('.thc summary .t').filter(x=>x.querySelector('math'));if(!e.length)return Promise.resolve(0);
 return new Promise(r=>{const t=()=>window.MathJax&&MathJax.startup&&MathJax.startup.promise?MathJax.startup.promise.then(()=>MathJax.typesetPromise(e)).then(()=>{narrow();r(e.length)}).catch(()=>r(-1)):setTimeout(t,80);t()})}
/* формула в заглавие на глава, по-широка от реда, се смалява (в заглавията няма пренасяне на формули) */
function narrow(){$$('.thc summary .t,.thc[open] .toc a>span:last-child').forEach(t=>{const w=t.clientWidth;if(!w)return;$$('mjx-container',t).forEach(c=>{c.style.fontSize='';const q=c.getBoundingClientRect().width;if(q>w)c.style.fontSize=Math.max(60,Math.floor(100*w/q))+'%'})})}
addEventListener('resize',()=>{clearTimeout(narrow.t);narrow.t=setTimeout(narrow,200)});document.addEventListener('toggle',e=>{if(e.target.matches&&e.target.matches('details.thc'))narrow()},true);
/* изглед “по точки”: “свий” и “развий” за всички точки наведнъж */
const secs=()=>$$('main .s1,main .s2');
function bulk(){const s=secs(),n=s.filter(x=>x.classList.contains('open')).length;$$('[data-all="0"]').forEach(b=>b.disabled=!n);$$('[data-all="1"]').forEach(b=>b.disabled=n===s.length)}
function all(on){const c=secs().filter(x=>x.getBoundingClientRect().top<130).pop(),h=c&&c.querySelector('h2,h3'),y=h&&h.getBoundingClientRect().top;
 secs().forEach(x=>x.classList.toggle('open',on));if(h)scrollBy(0,h.getBoundingClientRect().top-Math.max(y,104));bulk();dispatchEvent(new Event('scroll'))}
document.addEventListener('click',e=>{setTimeout(bulk,0);const t=e.target.closest('[data-expo],[data-thx],[data-all]');if(!t)return;
 if(t.dataset.all!==undefined){all(t.dataset.all==='1');return}
 if(t.dataset.thx!==undefined){$$('details.thc').forEach(d=>d.open=t.dataset.thx==='1');setTimeout(narrow,60);return}
 if(t.dataset.expo===ex)return;
 if(here){const u=other();LS.s('expo',t.dataset.expo);location.href=u;return}
 set(t.dataset.expo);if(id('q'))location.reload()});
addEventListener('hashchange',()=>{if(hs()){if(!here&&ex!=='them')set('them');go()}});
if(PLAN&&lec)cards();
/* страница по теми: в реда за мястото главата се нарича “гл.”, а не “§” (надписът идва от site.js) */
if(part){const w=document.querySelector('.where');if(w){const fx=()=>{const t=w.textContent,r=t.replace(/§\u202f(\d+) /,(EN?'Ch.':'гл.')+'\u00a0$1. ');if(r!==t)w.textContent=r};new MutationObserver(fx).observe(w,{childList:true,characterData:true,subtree:true});fx()}}
/* от началната страница, отворена на глава (index.html#ch-40), бутонът за езика води към същата глава */
document.addEventListener('click',e=>{const t=e.target.closest('a[data-lang]');if(t&&!document.querySelector('.where')&&/^#ch-\d+$/.test(location.hash)&&!t.href.includes('#'))t.href=t.getAttribute('href')+location.hash},true);
/* английските страници: във филтъра на понятията ' и ’ са едно и също */
if(EN)document.addEventListener('input',e=>{const f=e.target;if(f.id==='tf'&&f.value.includes("'")){const p=f.selectionStart;f.value=f.value.replace(/'/g,'’');f.setSelectionRange(p,p)}},true);
/* английските страници: подсказката за търсенето от общия site.js се заменя (site.js е общ с основния сайт и не се променя) */
if(EN){const c=id('cn');if(c){const fx=()=>{const t=c.textContent,r=t.replace('The search is in the text of all lectures. One can also search by a part of a word.','The search covers the text of all seminars. One can also search for a part of a word.');if(r!==t)c.textContent=r};new MutationObserver(fx).observe(c,{childList:true,characterData:true,subtree:true});fx()}}
window.TGX={heads:heads()};
if(!here&&hs()&&ex!=='them')set('them');else apply();go();bulk();addEventListener('hashchange',()=>setTimeout(bulk,60));
/* връщане от друга страница (кеш на браузъра): изложението е това на страницата */
addEventListener('pageshow',()=>{if(here&&LS.g('expo')!==here){LS.s('expo',here)}else if(!here){const v=LS.g('expo')==='them'?'them':'lec';if(v!==ex){ex=v;apply()}}});
})();
