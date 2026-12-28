/* TG: избор на изложение (по семинари / тематично изложение), съдържание на текста по теми, “свий” и “развий” при изглед “по точки”,
   търсене, клавиатура и екранен четец. Зарежда се след site.js. */
(()=>{'use strict';
const $$=(s,e=document)=>[...e.querySelectorAll(s)],B=document.body,id=x=>document.getElementById(x),EN=document.documentElement.lang==='en';
const LS={g(k){try{return localStorage.getItem('tg.'+k)}catch(_){return null}},s(k,v){try{localStorage.setItem('tg.'+k,v)}catch(_){}}};
const PLAN=B.hasAttribute('data-plan');   /* първо предаване: има само план, текстът е в страниците на семинарите */
const lec=B.dataset.lec,part=B.dataset.them,here=PLAN?null:lec?'lec':part?'them':null,hs=()=>/^#(ch|part)-/.test(location.hash);
/* страницата на семинар е изложение по семинари, страницата на част – тематично; другаде важи последният избор */
let ex=here||(LS.g('expo')==='them'?'them':'lec');if(here)LS.s('expo',here);
function go(){if(!hs())return;const x=id(location.hash.slice(1));if(!x)return;if(x.tagName==='DETAILS')x.open=true;x.scrollIntoView()}
function apply(){B.classList.toggle('them',ex==='them');$$('main.by-lec,main.by-them').forEach(m=>m.hidden=m.classList.contains('by-them')!==(ex==='them'));setTimeout(narrow,60);$$('[data-expo]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.expo===ex)))}
function set(v){ex=v;LS.s('expo',v);apply()}
/* същото място в другото изложение: първият видим абзац (или формула), иначе разделът, в който сме */
function other(){const M=window.TG_TMAP;if(!M)return'index.html';
 const top=scrollY<220,c=[];
 if(!top){const p=$$('main p[id],main .eq[id]').find(x=>x.offsetParent&&x.getBoundingClientRect().bottom>200);if(p)c.push(p.id);
  let s=null;$$('main section[id^="sec-"]').forEach(x=>{if(x.getBoundingClientRect().top<140)s=x});for(;s;s=s.parentElement.closest('section[id^="sec-"]'))c.push(s.id)}
 if(lec){const m=M[lec]||{};if(top){const f=$$('main section[id^="sec-"],main p[id]').map(x=>m[x.id]).find(Boolean);if(!f)return'index.html';
   /* от началото на семинар: главата, с която започва материалът му; без котва, ако с нея започва и частта */
   const n=x=>+(/^(?:sec-|p)(\d+)/.exec(x)||[0,0])[1],a=n(f[1]);let z=a;for(const l in M)for(const k in M[l]){const v=M[l][k],q=n(v[1]);if(v[0]===f[0]&&q&&q<z)z=q}return't'+f[0]+'.html'+(a>z?'#sec-'+a:'')}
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
function bulk(){const s=secs(),n=s.filter(x=>x.classList.contains('open')).length;$$('[data-all="0"]').forEach(b=>b.disabled=!n);$$('[data-all="1"]').forEach(b=>b.disabled=n===s.length);acc()}
let last=null;
function all(on){let c=secs().filter(x=>x.getBoundingClientRect().top<130).pop();if(on&&last&&Math.abs(scrollY-last.y)<4)c=last.c;const h=c&&c.querySelector('h2,h3'),y=h&&h.getBoundingClientRect().top;
 secs().forEach(x=>x.classList.toggle('open',on));if(h)scrollBy(0,h.getBoundingClientRect().top-Math.max(y,122));last=on?null:{c,y:scrollY};bulk();dispatchEvent(new Event('scroll'))}
document.addEventListener('click',e=>{setTimeout(bulk,0);const t=e.target.closest('[data-expo],[data-thx],[data-all]');if(!t)return;
 if(t.dataset.all!==undefined){all(t.dataset.all==='1');return}
 if(t.dataset.thx!==undefined){$$('details.thc').forEach(d=>d.open=t.dataset.thx==='1');setTimeout(narrow,60);return}
 if(t.dataset.expo===ex)return;
 if(here){const u=other();LS.s('expo',t.dataset.expo);location.href=u;return}
 set(t.dataset.expo);if(id('q'))location.reload()});
addEventListener('hashchange',()=>{if(hs()){if(!here&&ex!=='them')set('them');go()}});
if(PLAN&&lec)cards();
/* редът за мястото: заглавие с формула се показва като текст (“§ 3.3 O(2,ℝ) и SO(2,ℝ)”); текстовете са от строителя */
for(const k in window.TG_H||{}){const x=id(k);if(x)x.dataset.h=TG_H[k]}
/* страница по теми: в реда за мястото главата се нарича “гл.”, а не “§” */
if(part){const w=document.querySelector('.where');if(w){const fx=()=>{const t=w.textContent,r=t.replace(/§\u202f(\d+) /,(EN?'Ch.':'гл.')+'\u00a0$1. ');if(r!==t)w.textContent=r};new MutationObserver(fx).observe(w,{childList:true,characterData:true,subtree:true});fx()}}
/* от началната страница, отворена на глава (index.html#ch-40), бутонът за езика води към същата глава */
document.addEventListener('click',e=>{const t=e.target.closest('a[data-lang]');if(t&&!document.querySelector('.where')&&/^#ch-\d+$/.test(location.hash)&&!t.href.includes('#'))t.href=t.getAttribute('href')+location.hash},true);
/* ---- достъпност: менюта, чекмедже, точки, бележки ---- */
const q1=(x,e=document)=>e.querySelector(x),lab=(x,t)=>x&&x.setAttribute('aria-label',t);
/* менютата: състоянието за екранния четец; след Escape фокусът се връща на бутона */
const sync=()=>$$('[data-menu]').forEach(b=>{const p=id(b.dataset.menu);b.setAttribute('aria-controls',b.dataset.menu);b.setAttribute('aria-expanded',String(!!p&&!p.hidden))});
let fnr=null;
document.addEventListener('click',e=>{sync();const t=e.target.closest('.fn a,.fnp .x');if(!t)return;if(t.matches('.x')){if(fnr)fnr.focus({preventScroll:true});return}fnr=t;const x=q1('.fnp .x');if(x)x.focus({preventScroll:true})});
document.addEventListener('keydown',e=>{const a=document.activeElement;
 if(e.key==='Escape'){const p=a&&a.closest('.pop');if(p){const b=q1('[data-menu="'+p.id+'"]');if(b)b.focus({preventScroll:true})}else if(a&&a.closest('.fnp')&&fnr)fnr.focus({preventScroll:true});sync();return}
 if((e.key==='Enter'||e.key===' ')&&a&&a.matches('h2>span[role=button],h3>span[role=button]')){e.preventDefault();a.click()}});
/* изглед “по точки”: заглавието се отваря и затваря и с клавиатура */
function acc(){const o=B.classList.contains('outline');$$('main .s1>h2>span,main .s2>h3>span').forEach(x=>{if(o){x.tabIndex=0;x.setAttribute('role','button');x.setAttribute('aria-expanded',String(x.closest('section').classList.contains('open')))}else if(x.hasAttribute('role'))['role','tabindex','aria-expanded'].forEach(k=>x.removeAttribute(k))})}
/* чекмеджето със съдържанието е диалог: фокусът влиза в него и се връща на бутона */
{const d=id('toc'),b=q1('.mb');if(d&&b){d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');lab(d,b.getAttribute('aria-label'));b.setAttribute('aria-controls','toc');b.setAttribute('aria-expanded','false');
 const rest=[...d.parentNode.children].filter(x=>x!==d&&!x.classList.contains('dim'));let was=false,link=false;d.addEventListener('click',e=>{link=!!e.target.closest('a')});
 new MutationObserver(()=>{const o=!d.hidden;if(o===was)return;was=o;b.setAttribute('aria-expanded',String(o));rest.forEach(x=>{x.inert=o});if(o){link=false;q1('[data-toc]',d).focus({preventScroll:true})}else if(!link)b.focus({preventScroll:true})}).observe(d,{attributes:true,attributeFilter:['hidden']})}}
lab(q1('nav.ctl'),EN?'Toolbar':'Лента с бутони');lab(q1('nav.pn'),EN?'Previous and next':'Предишен и следващ');
{const m=q1('main.card');if(m&&!id('q')&&!id('tf')){const k=document.createElement('a');k.className='skip';k.href='#';k.textContent=EN?'Skip to the text':'Към текста';k.addEventListener('click',e=>{e.preventDefault();const t=q1('section.s1',m)||m;t.tabIndex=-1;t.scrollIntoView();t.focus({preventScroll:true})});B.prepend(k)}}
/* раздел на английски в българското издание (body data-en) */
(B.dataset.en||'').split(' ').forEach(i=>{const x=i&&id(i);if(x)x.lang='en'});
/* адрес, записан с кодове (%C3%A0), се показва с буквите си */
$$('main a[href^="http"]').forEach(a=>{if(!a.children.length&&/%[0-9a-f]{2}/i.test(a.textContent))try{a.textContent=decodeURI(a.textContent)}catch(_){}});
/* намалено движение: без плавно превъртане */
if(matchMedia('(prefers-reduced-motion:reduce)').matches)for(const o of[window,Element.prototype]){const f=o.scrollBy;o.scrollBy=function(a,...r){return f.call(this,a&&a.behavior?{...a,behavior:'auto'}:a,...r)}}
/* след отваряне по адрес с котва site.js коригира мястото до 1,5 s; щракване или нова котва спира тази корекция */
['mousedown','hashchange'].forEach(n=>addEventListener(n,()=>dispatchEvent(new Event('wheel')),{once:true}));
/* печат: при “по точки” се печата целият текст */
{let o=false;addEventListener('beforeprint',()=>{o=B.classList.contains('outline');B.classList.remove('outline')});addEventListener('afterprint',()=>{if(o)B.classList.add('outline')})}
/* широка таблица: сянка в края, докато има още, и превъртане с клавиатура */
function tabs(){$$('.tw').forEach(t=>{const w=t.scrollWidth>t.clientWidth+1;t.classList.toggle('ov',w);if(w){t.tabIndex=0;t.setAttribute('role','group');lab(t,EN?'Table; scrolls sideways':'Таблица; плъзга се настрани');t.onscroll=()=>t.classList.toggle('end',t.scrollLeft+t.clientWidth>t.scrollWidth-3);t.onscroll()}else['tabindex','role','aria-label'].forEach(k=>t.removeAttribute(k))})}
tabs();addEventListener('resize',()=>{clearTimeout(tabs.t);tabs.t=setTimeout(tabs,250)});document.addEventListener('click',e=>{if(e.target.closest('[data-fs]'))setTimeout(tabs,60)});
/* ---- формули (допълнение към site.js) ---- */
if(window.TG&&TG.IT){const IT=TG.IT,S=IT.set.bind(IT);
 /* редове със скоба отдясно (… } ⇒ …) не се разделят: скобата трябва да ги обхваща; запетая между две равенства е граница между формули */
 const seq=r=>{if(r.some(x=>x.c===3&&!x.D&&('⟺⟹⟸⇔⇒'.includes(x.t||' ')||!x.t&&x.w>1.4)))return;const eq=(a,b)=>{for(let k=a;k<b;k++)if(r[k].c===3&&!r[k].D&&r[k].t==='=')return 1;return 0},Z=[0];r.forEach((x,i)=>{if(i&&r[i-1].c===6&&r[i-1].t===','&&!x.D)Z.push(i)});Z.push(r.length);for(let k=1;k<Z.length-1;k++){const x=r[Z[k]];if(x.sp>.2&&x.sp<.9&&eq(Z[k-1],Z[k])&&eq(Z[k],Z[k+1]))x.sp=.9}};
 IT.set=(k,v)=>{if(v&&v.rows){if(v.rows.some((r,n)=>n&&r[0]&&r[0].c===5)){v.rows=null;v.tb=1}else if(k.getAttribute('display')==='true')v.rows.forEach(seq)}return S(k,v)};
 /* препинателен знак в отбелязване (<ins>; тогава</ins>) остава на реда на формулата преди него */
 const punct=c=>{const o=IT.get(c);if(!o||!o.g||o.b||o.pz||c.closest('.eqs'))return;o.pz=1;let t=c;while(!t.nextSibling&&/^(INS|EM|STRONG|B|I)$/.test(t.parentElement.tagName))t=t.parentElement;t=t.nextSibling;if(!t||t.nodeType!==1||!/^(INS|SMALL)$/.test(t.tagName))return;
  const f=t.firstChild,m=f&&f.nodeType===3&&/^[,.;:!?)\]”’…]+/.exec(f.data);if(!m)return;f.data=f.data.slice(m[0].length);const s=t.cloneNode(false);s.textContent=m[0];o.b=s;const l=[...c.children].filter(x=>x.localName!=='mjx-assistive-mml').pop();if(!l)return;if(l.matches('.nb'))l.append(s);else{const w=document.createElement('span');w.className='nb';l.replaceWith(w);w.append(l,s)}};
 new MutationObserver(R=>{for(const r of R){const c=r.target;if(c.localName==='mjx-container'){
   /* скритият MathML за екранния четец се пази, когато формулата се пренарежда */
   for(const n of r.removedNodes)if(n.localName==='mjx-assistive-mml'&&!q1('mjx-assistive-mml',c))c.append(n);punct(c)}
  else for(const n of r.addedNodes)if(n.className==='sld'){const m=q1('mjx-container',c),o=m&&IT.get(m),v=m&&q1('svg',m);if(o&&o.tb&&v){const k=.88*q1('.eqs',c).clientWidth/v.getBoundingClientRect().width;if(k>=.58){n.remove();m.style.fontSize='calc(var(--ms,1)*'+(k*99).toFixed(1)+'%)'}}}}}).observe(B,{childList:true,subtree:true})}
/* ---- търсене и филтър на понятията ----
   Тире и дефис, прави и криви кавички, ударения (Poincaré) и знаци като ℝ, 𝔤, ² се изравняват, а дефисът между букви не се брои.
   Най-напред са заглавията и местата, които започват с израза, после местата с целия израз, с всички думи и накрая тези, при които дума е само в заглавието. */
const KC=new Map(),K=c=>{let v=KC.get(c);if(v===undefined){v=/[\u00ad\u2060]/.test(c)?'':/[\u2010-\u2015\u2212]/.test(c)?'-':/[’‘]/.test(c)?"'":/\s/.test(c)?' ':/[Йй]/.test(c)?'й':c.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();KC.set(c,v)}return v},LT=/[a-zа-я]/;
const nm=s=>{let n='',p=[],i=0;for(const c of s){const v=K(c);if(!(v===' '&&n.endsWith(' '))){n+=v;for(let z=0;z<v.length;z++)p.push(i)}i+=c.length}let m='';const r=[];for(let k=0;k<n.length;k++){if(n[k]==='-'&&s[p[k]]!=='\u2212'&&LT.test(n[k-1]||'')&&LT.test(n[k+1]||''))continue;m+=n[k];r.push(p[k])}return[m,r]};
const sb=id('q'),tf=id('tf'),X=EN?{hint:'The search covers the whole text of the notes. One can also search for a part of a word.',found:'Places found: ',first:' (the first 150 are shown)',none:'No places found.',nt:'No concepts found.'}:{hint:'Търсенето е в целия текст на записките. Може да се търси и по част от дума.',found:'Намерени места: ',first:' (показани са първите 150)',none:'Няма намерени места.',nt:'Няма намерени понятия.'};
let go2=null,tm=0;
if(sb&&window.TG_INDEX){const I=window.TG_INDEX,L=window.TG_SEM,out=id('out'),cn=id('cn'),E=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));cn.setAttribute('role','status');
 I.forEach(x=>{x.q=nm(x.t)[0];x.g=nm(x.h)[0]});
 const mk=(t,R)=>{const[n,r]=nm(t);let h='',at=0;for(const m of n.matchAll(R)){const a=r[m.index],z=r[m.index+m[0].length-1];if(a<at)continue;const b=z+(t.codePointAt(z)>65535?2:1);h+=E(t.slice(at,a))+'<mark>'+E(t.slice(a,b))+'</mark>';at=b}return h+E(t.slice(at))};
 go2=()=>{const f=nm(sb.value)[0].trim(),w=f.split(' ').filter(x=>x.length>1);out.innerHTML='';if(!w.length){cn.textContent=X.hint;return}
  const R=new RegExp([...w].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g'),rk=x=>{const o=w.every(y=>x.q.includes(y));return o&&(!x.h||x.q.startsWith(f))?0:x.q.includes(f)?1:o?2:3};
  const r=I.filter(x=>w.every(y=>x.q.includes(y)||x.g.includes(y))).map(x=>[rk(x),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);cn.textContent=r.length?X.found+r.length+(r.length>150?X.first:''):X.none;
  out.innerHTML=r.slice(0,150).map(x=>{const t=x.t,[n,p]=nm(t);let k=n.indexOf(f);if(k<0)k=n.search(R);k=k<0?0:p[k];let a=Math.max(0,k-70),b=Math.min(t.length,k+170);if(a&&/[\udc00-\udfff]/.test(t[a]))a--;if(/[\udc00-\udfff]/.test(t[b]||''))b++;return'<a class="res" href="'+x.l+'.html#'+x.a+'"><b>'+E(L[x.l])+(x.s?', §\u202f'+x.s:'')+(x.h?' '+mk(x.h,R):'')+'</b>'+(a?'… ':'')+mk(t.slice(a,b),R)+(b<t.length?' …':'')+'</a>'}).join('');
  try{history.replaceState(null,'','?q='+encodeURIComponent(sb.value))}catch(_){}};go2()}
if(tf){const T=$$('.tm').map(x=>[x,nm(x.textContent)[0]]),n=document.createElement('p');n.className='cntr';n.setAttribute('role','status');tf.after(n);go2=()=>{const v=nm(tf.value)[0].trim();let k=0;T.forEach(([x,t])=>{const o=!v||t.includes(v);x.hidden=!o;x.style.display=o?'':'none';k+=o});$$('.al').forEach(h=>h.style.display=v?'none':'');n.textContent=k?'':X.nt};if(tf.value)go2()}
document.addEventListener('input',e=>{if(!go2||e.target!==sb&&e.target!==tf)return;e.stopPropagation();clearTimeout(tm);tm=setTimeout(go2,e.target===sb?160:0)},true);
sync();
dispatchEvent(new Event("scroll"));
window.TGX={heads:heads()};
if(!here&&hs()&&ex!=='them')set('them');else apply();go();bulk();addEventListener('hashchange',()=>setTimeout(bulk,60));
/* връщане от друга страница (кеш на браузъра): изложението е това на страницата */
addEventListener('pageshow',()=>{if(here&&LS.g('expo')!==here){LS.s('expo',here)}else if(!here){const v=LS.g('expo')==='them'?'them':'lec';if(v!==ex){ex=v;apply()}}});
})();
