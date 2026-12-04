/* main.js: how the site behaves. Theme toggle, smooth scrolling, project filters, booking forms,
   terminal, scroll animations and the circuit cursor. Content comes from config.js (loaded first). */

(function(){
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const root=document.documentElement;

/* ---- theme toggle ---- */
const setTheme=t=>{root.dataset.theme=t;try{localStorage.setItem('theme',t)}catch(e){}
  document.querySelector('meta[name=theme-color]').content=t==='dark'?'#0e0f12':'#f6f5f2';
  $('#themeBtn').setAttribute('aria-label',t==='dark'?'Switch to light mode':'Switch to dark mode');
  window.dispatchEvent(new Event('themechange'))};
$('#themeBtn').addEventListener('click',()=>setTheme(root.dataset.theme==='dark'?'light':'dark'));
setTheme(root.dataset.theme);

/* ---- Lenis smooth scroll (skipped for reduced motion) ---- */
let lenis=null;
const startLenis=()=>{
  if(reduce||!window.Lenis||lenis)return;
  lenis=new Lenis({lerp:.1,smoothWheel:true});
  const raf=t=>{lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf);
};
if(window.Lenis)startLenis();else window.addEventListener('load',startLenis);
const goTo=id=>{const el=document.getElementById(id);if(!el)return;
  if(lenis)lenis.scrollTo(el,{offset:-76});else el.scrollIntoView({behavior:reduce?'auto':'smooth'})};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute('href').slice(1);
  if(!id||!document.getElementById(id))return;e.preventDefault();goTo(id);if(id!=='main')history.replaceState(null,'','#'+id)});

/* ---- scroll reveal ---- */
const revObs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');revObs.unobserve(e.target)}}),{rootMargin:'0px 0px 12% 0px',threshold:0});
const watch=()=>$$('.reveal:not(.in),.split:not(.in)').forEach(el=>{if(el.id!=='hh')revObs.observe(el)});

/* ---- active nav link ---- */
const navLinks=$$('.links a');
const ind=document.createElement('span');ind.className='ind';ind.setAttribute('aria-hidden','true');$('.links').appendChild(ind);
const moveInd=()=>{const a=$('.links a.on');if(!a){ind.style.width='0px';return}ind.style.width=a.offsetWidth+'px';ind.style.setProperty('--x',a.offsetLeft+'px')};
addEventListener('resize',moveInd);
const navObs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){navLinks.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id));moveInd()}}),{rootMargin:'-45% 0px -50% 0px'});
['projects','experience','stack','certs','clients','contact'].forEach(id=>navObs.observe(document.getElementById(id)));

/* ---- tool badges ---- */
/* real tool logos. Full-colour logos from Devicon; GitHub, ChatGPT, Claude and Gemini from Simple Icons,
   tinted with their brand colour (GitHub and ChatGPT follow the text colour so they work in dark mode) */
const DEVICON='https://cdn.jsdelivr.net/npm/devicon@2.18.0/icons/', SIMPLE='https://cdn.jsdelivr.net/npm/simple-icons@13.21.0/icons/';
const maskImg=u=>`-webkit-mask-image:url('${u}');mask-image:url('${u}')`;
const LOGO={HTML:'html5',CSS:'css3',JavaScript:'javascript',Firebase:'firebase',Flutter:'flutter',Dart:'dart','C#':'csharp','C++':'cplusplus',Python:'python',SQLite:'sqlite',Git:'git'};
const TINT={GitHub:['github','currentColor'],ChatGPT:['openai','currentColor'],Claude:['claude','#D97757'],Gemini:['googlegemini','#8E75B2']};
const badge=n=>LOGO[n]?`<img class="tlogo" src="${DEVICON}${LOGO[n]}/${LOGO[n]}-original.svg" alt="" width="18" height="18" loading="lazy" decoding="async">`
  :TINT[n]?`<i class="tlogo" style="${maskImg(SIMPLE+TINT[n][0]+'.svg')};--c:${TINT[n][1]}" aria-hidden="true"></i>`:'';

/* ---- projects ---- */
const CATS={all:'All',web:'Web',mobile:'Mobile',desktop:'Desktop',it:'IT & hardware'};
const thumb=c=>{const a='var(--accent)',p='var(--glass-2)',l='var(--line)',i='var(--ink)';
  if(c==='web')return `<svg viewBox="0 0 320 180"><rect x="40" y="26" width="240" height="138" rx="8" fill="${p}" stroke="${l}"/><rect x="40" y="26" width="240" height="16" rx="8" fill="${l}"/><circle cx="52" cy="34" r="3" fill="${a}"/><rect x="58" y="58" width="110" height="11" rx="3" fill="${i}"/><rect x="58" y="76" width="84" height="6" rx="3" fill="${l}"/><rect x="58" y="90" width="46" height="13" rx="6.5" fill="${a}"/><rect x="186" y="56" width="78" height="50" rx="6" fill="${l}"/>${[0,1,2].map(k=>`<rect x="${58+k*70}" y="118" width="62" height="34" rx="5" fill="${l}"/>`).join('')}</svg>`;
  if(c==='mobile')return `<svg viewBox="0 0 320 180"><rect x="122" y="12" width="76" height="160" rx="13" fill="${i}"/><rect x="128" y="22" width="64" height="140" rx="5" fill="${p}"/><rect x="135" y="30" width="34" height="7" rx="3" fill="${i}"/>${[0,1,2,3,4].map(k=>`<rect x="135" y="${46+k*22}" width="50" height="16" rx="4" fill="${l}"/><circle cx="143" cy="${54+k*22}" r="3.5" fill="${k<2?a:i}" opacity="${k<2?1:.25}"/>`).join('')}</svg>`;
  if(c==='desktop')return `<svg viewBox="0 0 320 180"><rect x="34" y="24" width="252" height="140" rx="7" fill="${p}" stroke="${l}"/><rect x="34" y="24" width="252" height="16" rx="7" fill="${l}"/><rect x="34" y="40" width="62" height="124" fill="${l}"/>${[0,1,2,3].map(k=>`<rect x="44" y="${52+k*18}" width="42" height="8" rx="3" fill="${k?p:a}"/>`).join('')}${[0,1,2,3,4,5].map(k=>`<rect x="108" y="${52+k*17}" width="166" height="10" rx="2" fill="${k?l:i}"/>`).join('')}</svg>`;
  return `<svg viewBox="0 0 320 180"><rect x="70" y="34" width="120" height="84" rx="7" fill="${i}"/><rect x="78" y="42" width="104" height="66" rx="2" fill="#2a2b30"/><rect x="86" y="52" width="44" height="5" rx="2" fill="${a}"/><rect x="86" y="62" width="70" height="5" rx="2" fill="#777"/><rect x="86" y="72" width="54" height="5" rx="2" fill="#777"/><path d="M118 118h24l7 38h-38z" fill="${l}"/><rect x="204" y="42" width="50" height="114" rx="6" fill="${i}"/><circle cx="229" cy="70" r="13" fill="#3a3b40"/><rect x="214" y="98" width="30" height="5" fill="${a}"/><rect x="50" y="156" width="230" height="5" rx="2.5" fill="${l}"/></svg>`};
let cat='all';
const SHOWN=PROJECTS.filter(p=>SHOW_SAMPLES||!p.sample).sort((a,b)=>(b.featured?1:0)-(a.featured?1:0));
const fl=$('#filters');
const cnt=k=>k==='all'?SHOWN.length:SHOWN.filter(p=>p.cat===k).length;
fl.innerHTML=Object.entries(CATS).filter(([k])=>cnt(k)>0).map(([k,v])=>`<button type="button" data-c="${k}" aria-pressed="${k==='all'}">${v}<i>${cnt(k)}</i></button>`).join('');
fl.hidden=Object.keys(CATS).filter(k=>k!=='all'&&cnt(k)>0).length<2;   // no filters needed for a single category
const card=(p,n=0)=>{const safe=/^https?:\/\//.test(p.link||'')?p.link:'';
  const media=p.img?`<img src="${esc(p.img)}" alt="Screenshot of ${esc(p.title)}" loading="lazy" decoding="async">`:thumb(p.cat);
  const tag=p.sample?'<span class="badge">Sample</span>':p.client?'<span class="badge client">Client project</span>':'';
  const bg=/^#[0-9a-f]{3,8}$/i.test(p.bg||'')?` style="background:${p.bg}"`:'';
  const cls=p.featured?'pc feat':'pc glass reveal tilt';
  return `<article class="${cls}" style="--d:${n%3*110}ms"><div class="thumb"${bg}>${media}${tag}</div><div class="pb"><p class="tag">${esc(CATS[p.cat]||p.cat)}${p.client?' · Live for a real client':''}</p><h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p><div class="chips">${p.tech.map((t,i)=>`<span class="chip" style="--i:${i}">${badge(t)}${esc(t)}</span>`).join('')}</div>${safe?`<div class="plinks"><a class="btn pri" href="${esc(safe)}" target="_blank" rel="noopener">Visit live site ↗</a></div>`:''}</div></article>`};
const drawProjects=()=>{const list=SHOWN.filter(p=>cat==='all'||p.cat===cat);
  const feat=list.find(p=>p.featured),rest=list.filter(p=>p!==feat);
  $('#featSlot').innerHTML=feat?card(feat):'';$('#featStage').hidden=!feat;
  $('#pgrid').innerHTML=rest.length?rest.map((p,n)=>card(p,n)).join(''):(feat?'':'<p class="empty">No projects in this category yet.</p>');$('#pgrid').hidden=!rest.length&&!!feat;
  const samples=SHOWN.filter(p=>p.sample).length;
  $('#pnote').textContent=samples?`${samples} of these are sample cards. Replace them with real projects before sharing.`:'';$('#pnote').hidden=!samples;
  watch()};
fl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cat=b.dataset.c;fl.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));drawProjects();
  $$('#pgrid .reveal').forEach(el=>el.classList.add('in'))});
drawProjects();

/* ---- experience, stack, competencies, clients ---- */
$('#tl').innerHTML=EXPERIENCE.map((x,n)=>`<li class="glass reveal ${n%2?'from-r':'from-l'}" style="--d:${n*60}ms"><div class="tlh"><h3>${esc(x.title)}</h3><time>${esc(x.when)}</time></div><p class="org">${esc(x.org)}</p><p>${esc(x.desc)}</p></li>`).join('');
$('#sgrid').innerHTML=STACK.map((g,n)=>`<div class="sg glass reveal deal" style="--d:${n*110}ms;--rot:${[-9,7,-5,10][n%4]}deg"><div class="sgh"><h3>${esc(g.name)}</h3><span>${g.items.length} skills</span></div><p class="lvl">${esc(g.level)}</p><div class="chips">${g.items.map((i,j)=>`<span class="chip" style="--i:${j}">${badge(i)}${esc(i)}</span>`).join('')}</div></div>`).join('');
$('#comp').innerHTML=COMPETENCIES.map((c,n)=>`<div class="cb glass reveal tilt" style="--d:${n*120}ms"><h4>${esc(c.h)}</h4><ul>${c.s.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('');
let rays='';for(let i=0;i<20;i++)rays+=`<path d="M0 -29 L4 -21 L-4 -21z" fill="#e2552b" opacity=".45" transform="rotate(${i*18})"/>`;$('#rays').innerHTML=rays;
let pads='';for(let s=0;s<4;s++)for(let i=0;i<11;i++){const o=-100+i*20;const r=[[o-4,-124,8,16],[118,o-4,16,8],[o-4,108,8,16],[-124,o-4,16,8]][s];pads+=`<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" rx="2"/>`}$('#fpads').innerHTML=pads;
$('#clist').innerHTML=CLIENTS.length
  ?`<div class="clients">${CLIENTS.map(c=>{const inner=`<span class="lg">${esc(c.initials||c.name.slice(0,2))}</span><div><b>${esc(c.name)}</b><span>${esc(c.work||'')}</span></div>`;
      return /^https?:\/\//.test(c.link||'')?`<a class="cl glass reveal from-r" href="${esc(c.link)}" target="_blank" rel="noopener" style="text-decoration:none">${inner}</a>`:`<div class="cl glass reveal from-r">${inner}</div>`}).join('')}</div>`
  :`<div class="first glass reveal"><div><h3>Now taking my first clients</h3><p>I'm building my client list. If you need a website, a small web app, or help keeping your computers and network running, your business can be one of the first here.</p></div><a class="btn pri" href="#contact">Start a project</a></div>`;

/* ---- contact info ---- */
/* contact icons: Email and OnlineJobs.ph are simple drawn icons; GitHub and Facebook use Simple Icons (CC0) */
const SI=n=>`<i style="${maskImg(SIMPLE+n+'.svg')}" aria-hidden="true"></i>`;
const SOCIALS=[
  {name:'Email',cls:'mail',brand:'var(--accent)',href:SITE.email?'mailto:'+SITE.email:'',icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/></svg>'},
  {name:'OnlineJobs.ph',cls:'oj',brand:'#1c64f2',href:SITE.onlinejobs,icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8.5 7V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V7M3 12.5h18M11 12.5v2h2v-2"/></svg>'},
  {name:'GitHub',cls:'gh',brand:'',href:SITE.github,icon:SI('github')},
  {name:'Facebook',cls:'fb',brand:'#1877f2',href:SITE.facebook,icon:SI('facebook')}
].filter(x=>/^(https?:|mailto:)/.test(x.href||''));
$('#socials').innerHTML=SOCIALS.map((x,i)=>`<a class="soc ${x.cls}" style="--i:${i}" href="${esc(x.href)}"${x.href.startsWith('http')?' target="_blank" rel="noopener"':''} aria-label="${esc(x.name)}"${x.brand?` style="--brand:${x.brand}"`:''}><span class="ic glass">${x.icon}</span>${esc(x.name)}</a>`).join('');

$('#yr').textContent=new Date().getFullYear();

/* ---- booking: Philippine time slots ---- */
const HOURS=[9,10,11,13,14,15,16,17];
const phNow=()=>new Date(Date.now()+(480+new Date().getTimezoneOffset())*60000);
const sameTZ=new Date().getTimezoneOffset()===-480;
const tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';
if(!sameTZ&&tz)$('#tzname').textContent=` · your time (${tz}) shown under each slot`;
const pad=n=>String(n).padStart(2,'0');
const n0=phNow();const dateEl=$('#cdate');dateEl.min=`${n0.getFullYear()}-${pad(n0.getMonth()+1)}-${pad(n0.getDate())}`;
const fmtH=h=>`${h%12||12}:00 ${h<12?'AM':'PM'}`;
const parts=v=>v.split('-').map(Number);
const isSun=v=>{const[y,m,d]=parts(v);return new Date(Date.UTC(y,m-1,d)).getUTCDay()===0};
const abs=(v,h)=>{const[y,m,d]=parts(v);return new Date(Date.UTC(y,m-1,d,h-8))};
let slot=null;
const drawSlots=()=>{const v=dateEl.value,now=phNow();const todayStr=`${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`;
  const bad=!v||isSun(v)||v<todayStr;
  $('#slots').innerHTML=HOURS.map(h=>{const past=!bad&&v===todayStr&&h<=now.getHours();
    const loc=(!bad&&!sameTZ)?abs(v,h).toLocaleString([],{weekday:'short',hour:'numeric',minute:'2-digit'}):'';
    return `<button type="button" data-h="${h}" aria-pressed="${slot===h}"${bad||past?' disabled':''}${past?' class="gone"':''}>${fmtH(h)}${loc?`<small>${esc(loc)}</small>`:''}</button>`}).join('');
  const st=$('#callStatus');
  if(v&&isSun(v)){st.textContent='Sunday is my day off. Please pick Monday to Saturday.';st.className='status err'}
  else if(!v){st.textContent='Pick a date to see open times.';st.className='status'}
  else if(st.classList.contains('err')){st.textContent='';st.className='status'}};
dateEl.addEventListener('change',()=>{slot=null;drawSlots()});
$('#slots').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;slot=+b.dataset.h;drawSlots()});
drawSlots();

/* ---- tabs ---- */
const TABS=[[$('#tabCall'),$('#callForm')],[$('#tabMsg'),$('#msgForm')]];
TABS.forEach(([t])=>t.addEventListener('click',()=>TABS.forEach(([x,f])=>{x.setAttribute('aria-selected',x===t);f.hidden=x!==t})));

/* ---- sending: Formspree if configured, otherwise the visitor's email app ---- */
const okEmail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
async function send(form,statusEl,subject,body,data){
  const st=$(statusEl);
  if(form._gotcha.value)return;                       // spam bot filled the hidden field
  if(SITE.formspreeId){
    st.textContent='Sending…';st.className='status';
    try{
      const r=await fetch(`https://formspree.io/f/${encodeURIComponent(SITE.formspreeId)}`,{method:'POST',headers:{'Accept':'application/json','Content-Type':'application/json'},body:JSON.stringify({...data,_subject:subject,message:body})});
      if(!r.ok)throw new Error(r.status);
      st.textContent='Sent. I\'ll reply within one working day.';st.className='status ok';form.reset();slot=null;drawSlots();
    }catch(e){st.textContent=`Couldn't send right now. Please email me at ${SITE.email}.`;st.className='status err'}
  }else{
    location.href=`mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    st.textContent=`Your email app should open with the message ready. If not, email ${SITE.email}.`;st.className='status ok';
  }
}
$('#callForm').addEventListener('submit',e=>{e.preventDefault();const f=e.target,st=$('#callStatus');
  const name=f.name.value.trim(),email=f.email.value.trim(),v=dateEl.value;
  const fail=m=>{st.textContent=m;st.className='status err'};
  if(!name||!okEmail(email))return fail('Please add your name and a valid email.');
  if(!v||isSun(v))return fail('Please pick a date from Monday to Saturday.');
  if(slot===null)return fail('Please choose a time.');
  const[y,m,d]=parts(v);const day=new Date(Date.UTC(y,m-1,d)).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
  const local=sameTZ?'':`\nTheir local time: ${abs(v,slot).toLocaleString([],{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})} (${tz})`;
  const body=`Call request\n\nName: ${name}\nEmail: ${email}\nDate: ${day}\nTime: ${fmtH(slot)} Philippine time (GMT+8)${local}\nCall app: ${f.app.value}`;
  send(f,'#callStatus',`Call request: ${day}, ${fmtH(slot)} PH time`,body,{name,email,date:day,time:fmtH(slot)+' PHT',app:f.app.value})});
$('#msgForm').addEventListener('submit',e=>{e.preventDefault();const f=e.target,st=$('#msgStatus');
  const name=f.name.value.trim(),email=f.email.value.trim(),msg=f.message.value.trim();
  const fail=m=>{st.textContent=m;st.className='status err'};
  if(!name||!okEmail(email))return fail('Please add your name and a valid email.');
  if(msg.length<10)return fail('Please tell me a little more about the role.');
  const body=`Job inquiry\n\nName: ${name}\nEmail: ${email}\nType of work: ${f.work.value}\nSchedule: ${f.schedule.value}\n\n${msg}`;
  send(f,'#msgStatus',`Job inquiry: ${f.work.value} (${f.schedule.value})`,body,{name,email,work:f.work.value,schedule:f.schedule.value})});

/* ---- terminal ---- */
const out=$('#tout'),cmdIn=$('#tcmd');
const line=(t,c)=>{const d=document.createElement('div');if(c)d.className=c;d.textContent=t;out.appendChild(d)};
const print=(arr,c)=>{arr.forEach(t=>line(t,c));out.scrollTop=out.scrollHeight};
const CMDS={
  help:()=>['Available commands:','  whoami     who I am','  skills     what I can do','  projects   things I\'ve built','  cert       my TESDA certification','  contact    how to reach me','  hire       jump to the booking form','  theme      switch light / dark','  date       my local time','  clear      clear the screen'],
  whoami:()=>[SITE.name+' (Andre)','Aspiring web application developer and IT support professional.','Philippines · GMT+8 · open to remote roles.'],
  skills:()=>STACK.flatMap(g=>[`${g.name} [${g.level}]`,'  '+g.items.join(', ')]),
  projects:()=>[...SHOWN.map((p,i)=>`  ${String(i+1).padStart(2,' ')}. ${p.title}  (${CATS[p.cat]})${p.client?'  live client site':''}${p.sample?'  *sample':''}`),...SHOWN.filter(p=>p.link).map(p=>`  ${p.title}: ${p.link}`),'More projects coming soon.'],
  cert:()=>['National Certificate II: Computer Systems Servicing','Issued by TESDA, Philippines','Valid: May 28, 2024 to May 27, 2029'],
  contact:()=>[`email       ${SITE.email}`,...(SITE.onlinejobs?[`onlinejobs  ${SITE.onlinejobs}`]:[]),...(SITE.github?[`github      ${SITE.github}`]:[]),...(SITE.facebook?[`facebook    ${SITE.facebook}`]:[]),'Type "hire" to book a call.'],
  hire:()=>{setTimeout(()=>goTo('contact'),250);return['Opening the booking form…']},
  theme:()=>{const t=root.dataset.theme==='dark'?'light':'dark';setTheme(t);return[`Theme set to ${t}.`]},
  date:()=>[phNow().toLocaleString('en-US',{weekday:'long',hour:'numeric',minute:'2-digit'})+' in the Philippines (GMT+8)'],
  ls:()=>['projects/  skills.txt  cert-nc2.pdf  contact.txt'],
  clear:()=>{out.textContent='';return[]}
};
const hist=[];let hi=0;
const run=raw=>{const c=raw.trim();if(!c)return;line('andre@portfolio:~$ '+c,'c');hist.push(c);hi=hist.length;const k=c.toLowerCase().split(/\s+/)[0];
  if(k==='sudo')return print(['Permission denied. Nice try though.'],'d');
  const f=CMDS[k];print(f?f():[`command not found: ${c}. Type "help".`],f?'':'d')};
print(['Welcome! Type "help" to see what I can do.'],'g');
$('#tform').addEventListener('submit',e=>{e.preventDefault();run(cmdIn.value);cmdIn.value=''});
cmdIn.addEventListener('keydown',e=>{if(e.key==='ArrowUp'&&hist.length){e.preventDefault();hi=Math.max(0,hi-1);cmdIn.value=hist[hi]}
  if(e.key==='ArrowDown'&&hist.length){e.preventDefault();hi=Math.min(hist.length,hi+1);cmdIn.value=hist[hi]||''}});
$('#term').addEventListener('click',e=>{if(!e.target.closest('a'))cmdIn.focus({preventScroll:true})});
$('#tq').innerHTML=['whoami','skills','projects','cert','contact','help'].map(c=>`<button type="button">${c}</button>`).join('');
$('#tq').addEventListener('click',e=>{const b=e.target.closest('button');if(b)run(b.textContent)});


/* ================= SCROLL ANIMATIONS ================= */
// split headings into words so they can rise in one by one
const splitWords=el=>{
  if(el.dataset.split)return;el.dataset.split='1';el.setAttribute('aria-label',el.textContent.replace(/\s+/g,' ').trim());
  let i=0;const walk=(src,dst)=>{[...src.childNodes].forEach(c=>{
    if(c.nodeType===3){c.textContent.split(/(\s+)/).forEach(part=>{if(!part)return;
      if(/^\s+$/.test(part)){dst.appendChild(document.createTextNode(' '));return}
      const w=document.createElement('span');w.className='w';w.setAttribute('aria-hidden','true');
      const s=document.createElement('span');s.textContent=part;s.style.setProperty('--i',i++);w.appendChild(s);dst.appendChild(w)})}
    else if(c.nodeType===1){const k=c.cloneNode(false);dst.appendChild(k);walk(c,k)}})};
  const tmp=document.createElement('div');walk(el,tmp);el.replaceChildren(...tmp.childNodes)};
$$('main h2').forEach(h=>{h.classList.add('split');splitWords(h)});
splitWords($('#hh'));
$('#hh').style.setProperty('--d','.25s');
requestAnimationFrame(()=>requestAnimationFrame(()=>{root.classList.add('loaded');$('#hh').classList.add('in')}));
// skills: work out how far each card sits from the middle, so they can deal out from a stack
const deal=()=>{const g=$('#sgrid');const gx=g.offsetLeft+g.offsetWidth/2,gy=g.offsetTop+Math.min(g.offsetHeight,420)/2;
  $$('#sgrid .sg:not(.in)').forEach(c=>{c.style.setProperty('--dx',Math.round(gx-(c.offsetLeft+c.offsetWidth/2))+'px');c.style.setProperty('--dy',Math.round(gy-(c.offsetTop+c.offsetHeight/2))+'px')})};
deal();addEventListener('resize',deal);

// hero numbers count up
const countUp=el=>{const end=+el.dataset.count;if(reduce||!end){el.textContent=end;return}
  const t0=performance.now(),dur=1100;const step=t=>{const k=Math.min(1,(t-t0)/dur);el.textContent=Math.round(end*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step)};
  el.textContent='0';requestAnimationFrame(step)};
setTimeout(()=>$$('[data-count]').forEach(countUp),450);

// circuit progress rail + timeline drawing + background drift (one scroll handler)
const RAIL=[['top','Home'],['projects','Projects'],['experience','Experience'],['stack','Stack'],['certs','Certifications'],['clients','Clients'],['terminal','Terminal'],['contact','Contact']];
const rail=$('#rail');
rail.insertAdjacentHTML('beforeend',RAIL.map(([id,l],i)=>`<button type="button" data-id="${id}" style="top:${i/(RAIL.length-1)*100}%" aria-label="Go to ${l}"><span>${l}</span></button>`).join(''));
rail.addEventListener('click',e=>{const b=e.target.closest('button');if(b)goTo(b.dataset.id)});
const nodes=[...rail.querySelectorAll('button')],secs=RAIL.map(([id])=>document.getElementById(id));
const tlEl=$('#tl');let ticking=false;
const onScrollFx=()=>{ticking=false;const mid=innerHeight*.45;
  // rail: which section is under the middle of the screen, and how far through it
  const tops=secs.map(s=>s.getBoundingClientRect().top);let k=0;tops.forEach((t,i)=>{if(t<=mid)k=i});
  const atEnd=innerHeight+scrollY>=document.documentElement.scrollHeight-4;
  let f=0;if(k<tops.length-1){f=Math.min(1,Math.max(0,(mid-tops[k])/Math.max(1,tops[k+1]-tops[k])))}
  const p=atEnd?1:(k+f)/(RAIL.length-1);rail.style.setProperty('--p',p.toFixed(4));
  nodes.forEach((n,i)=>n.classList.toggle('on',i<=k||atEnd));
  // timeline line grows as you scroll past it
  if(!reduce){const r=tlEl.getBoundingClientRect(),k=Math.min(1,Math.max(0,(innerHeight*.75-r.top)/r.height));tlEl.style.setProperty('--tl',k.toFixed(3));
    const filled=k*r.height;tlEl.querySelectorAll('li').forEach(li=>li.classList.toggle('lit',li.offsetTop+34<=filled))}
  if(!reduce){const c=$('#certCard'),r=c.getBoundingClientRect(),t=Math.min(1,Math.max(0,(innerHeight-r.top-innerHeight*.05)/(innerHeight*.55)));
    c.style.setProperty('--f',(t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2).toFixed(4))}
  if(!reduce)document.body.style.setProperty('--sy',Math.round(scrollY));
  splitFx()};
/* cinematic split-screen: the two halves of the featured project slide together as you scroll */
if(!reduce)root.classList.add('js-scrub');
const ease3=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,sg=(v,a,b)=>Math.min(1,Math.max(0,(v-a)/(b-a)));
const wide=matchMedia('(min-width: 901px)');
function splitFx(){
  if(reduce)return;const stg=$('#featStage'),c=$('#featSlot .pc.feat');if(!c||stg.hidden)return;
  let p;
  // desktop: starts as the section comes into view, panels meet while it's pinned, then it holds briefly
  const span=r=>innerHeight*.55+Math.max(1,r.height-innerHeight);
  if(wide.matches){const r=stg.getBoundingClientRect();p=sg(innerHeight*.55-r.top,0,span(r)*.78)}
  else{const r=c.getBoundingClientRect();p=sg(innerHeight-r.top,innerHeight*.08,innerHeight*.8)}                      // phones: meet as the card reaches the upper third
  const e=ease3(p);c.style.setProperty('--e',e.toFixed(4));
  // glow flashes at the moment of connecting, then fades
  if(wide.matches){const r=stg.getBoundingClientRect(),q=sg(innerHeight*.55-r.top,0,span(r));c.style.setProperty('--g',(sg(q,.7,.78)*(1-sg(q,.82,.98))).toFixed(3))}
  else{const r=c.getBoundingClientRect(),q=(innerHeight-r.top)/innerHeight;c.style.setProperty('--g',(sg(q,.74,.8)*(1-sg(q,.84,1.05))).toFixed(3))}
}
const reqFx=()=>{if(!ticking){ticking=true;requestAnimationFrame(onScrollFx)}};
addEventListener('scroll',reqFx,{passive:true});addEventListener('resize',reqFx);onScrollFx();

// terminal types "whoami" by itself the first time it scrolls into view
const termObs=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;termObs.disconnect();if(reduce)return;
  const word='whoami';let j=0;const typeNext=()=>{if(j<word.length){cmdIn.value+=word[j++];setTimeout(typeNext,90)}else{setTimeout(()=>{run(cmdIn.value);cmdIn.value=''},250)}};
  setTimeout(typeNext,1300)},{threshold:.6});
termObs.observe($('#term'));

/* ================= CIRCUIT CURSOR (mouse only) ================= */
if(matchMedia('(hover: hover) and (pointer: fine)').matches&&!reduce){
  root.classList.add('cursor-on');
  const cv=$('#trail'),g=cv.getContext('2d'),cur=$('#cur'),frame=$('#frame'),tag=$('#dragtag'),stage=$('#stage');
  let W=0,H=0;const size=()=>{const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0)};size();addEventListener('resize',size);
  let accent='#e2552b';const readAccent=()=>{accent=getComputedStyle(root).getPropertyValue('--accent').trim()||accent};readAccent();addEventListener('themechange',readAccent);
  const GRID=14,LIFE=560,SPARK=420;let pts=[],sparks=[],mx=-99,my=-99,raf=0,mode='',rot=0,fEl=null,seen=false;
  const snap=v=>Math.round(v/GRID)*GRID;
  const push=(x,y)=>{const now=performance.now(),sx=snap(x),sy=snap(y),l=pts[pts.length-1];
    if(l&&l.x===sx&&l.y===sy)return;
    if(l&&l.x!==sx&&l.y!==sy){const c=Math.abs(sx-l.x)>=Math.abs(sy-l.y)?{x:sx,y:l.y}:{x:l.x,y:sy};pts.push({x:c.x,y:c.y,t:now,node:1})}
    pts.push({x:sx,y:sy,t:now});if(pts.length>90)pts.splice(0,pts.length-90)};
  const draw=()=>{const now=performance.now();g.clearRect(0,0,W,H);
    pts=pts.filter(p=>now-p.t<LIFE);sparks=sparks.filter(s=>now-s.t<SPARK);
    g.lineCap='round';g.lineJoin='round';g.strokeStyle=accent;g.fillStyle=accent;
    for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],k=1-(now-b.t)/LIFE;if(k<=0)continue;
      g.globalAlpha=k*.85;g.lineWidth=1+k*1.6;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
      if(b.node){g.beginPath();g.arc(b.x,b.y,1.5+k*1.8,0,7);g.fill()}}
    if(pts.length&&mode!=='text'){const l=pts[pts.length-1];g.globalAlpha=.5;g.lineWidth=1.4;g.beginPath();g.moveTo(l.x,l.y);g.lineTo(mx,my);g.stroke()}
    sparks.forEach(s=>{const p=(now-s.t)/SPARK,len=6+24*Math.min(1,p*1.8);g.globalAlpha=1-p;g.lineWidth=2;
      g.beginPath();g.moveTo(s.x+s.dx*7,s.y+s.dy*7);const ex=s.x+s.dx*len,ey=s.y+s.dy*len;
      if(s.bend){g.lineTo(ex,ey);g.lineTo(ex+s.dy*len*.35,ey+s.dx*len*.35)}else g.lineTo(ex,ey);g.stroke();
      g.beginPath();g.arc(s.bend?ex+s.dy*len*.35:ex,s.bend?ey+s.dx*len*.35:ey,2.2,0,7);g.fill()});
    g.globalAlpha=1;raf=(pts.length||sparks.length)?requestAnimationFrame(draw):0};
  const kick=()=>{if(!raf)raf=requestAnimationFrame(draw)};
  const placeFrame=()=>{if(!fEl)return;const r=fEl.getBoundingClientRect(),pd=7;
    frame.style.transform=`translate3d(${r.left-pd}px,${r.top-pd}px,0)`;frame.style.width=r.width+pd*2+'px';frame.style.height=r.height+pd*2+'px'};
  addEventListener('scroll',()=>{if(fEl)placeFrame()},{passive:true});
  addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX;my=e.clientY;
    cur.style.transform=`translate3d(${mx}px,${my}px,0)`;tag.style.transform=`translate3d(${mx+18}px,${my+16}px,0)`;
    if(!seen){seen=true;cur.classList.add('show')}
    if(mode!=='text'){push(mx,my);kick()}},{passive:true});
  addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;cur.classList.add('press');rot+=90;cur.style.setProperty('--r',rot+'deg');
    if(mode==='text')return;const now=performance.now();
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy],i)=>sparks.push({x:mx,y:my,dx,dy,t:now,bend:i%2===0}));kick()});
  addEventListener('pointerup',()=>cur.classList.remove('press'));
  const LINKS='a,button,[role=tab],select,label.f,.cl';
  document.addEventListener('pointerover',e=>{const t=e.target;
    const isText=!!t.closest('input:not([type=checkbox]):not([type=radio]),textarea');
    const isDrag=!isText&&!!t.closest('#stage')&&!stage.classList.contains('static');
    const link=(!isText&&!isDrag)?t.closest(LINKS):null;
    mode=isText?'text':isDrag?'drag':link?'link':'';
    cur.classList.toggle('text',isText);cur.classList.toggle('small',!!link);
    tag.classList.toggle('on',isDrag&&!stage.classList.contains('touched'));
    fEl=(link&&!link.closest('#rail'))?link:null;frame.classList.toggle('on',!!fEl);placeFrame()});
  document.documentElement.addEventListener('mouseleave',()=>{cur.classList.remove('show');tag.classList.remove('on');frame.classList.remove('on');fEl=null;seen=false});
}

watch();
})();