document.documentElement.classList.remove('no-js');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Applications data (from the TPT application families) ---------- */
const APPS = [
  {t:'Carpet Primary & Secondary Backings', d:'Static-dissipative and antistatic backings built right into the tape yarn, so carpet controls shock without topical treatments.',
   p:[['Static dissipation','Permanent charge control, no topical coatings'],['Dimensional stability','Stiffer tapes hold their shape'],['Lightweight','Performance at very low loadings'],['Recyclable','Keeps the backing a polyolefin']]},
  {t:'Artificial Turf', d:'Turf yarns and backings that shed static, spread heat and stand up to sun and wear.',
   p:[['Static dissipation','Less shock on the field'],['Thermal conductivity','Spreads surface heat'],['Mechanical reinforcement','Tougher, more resilient fibers'],['UV & weathering support','Platelets help shield the polymer']]},
  {t:'Geotextiles & Geogrids', d:'Ground-engineering fabrics that can sense, so a liner or grid can report strain or a leak.',
   p:[['Leak detection','Resistance shifts when wet'],['Strain monitoring','Structures that report movement'],['Reinforcement','Higher stiffness and strength'],['Durability','Barrier platelets slow degradation']]},
  {t:'Type C & Type D FIBCs', d:'Bulk bags that bleed off charge to reduce the risk of incendiary discharge when filling and emptying powders.',
   p:[['Type C grounding','Conductive pathways to ground points'],['Type D dissipation','Safe charge bleed-off without grounding'],['Strength','Reinforced woven tapes'],['Simplified build','Conductivity in the yarn itself']]},
  {t:'Conveyor & Filter Fabrics', d:'Industrial fabrics that resist static buildup, spread heat and last longer in tough duty cycles.',
   p:[['Antistatic','Reduces dust attraction and sparking'],['Thermal management','Heat spreads instead of hot-spotting'],['Wear resistance','Reinforced fibers'],['Lightweight','Low loading, low weight']]},
  {t:'Heating Fabrics & Resistive Heaters', d:'Low-voltage fabrics that heat evenly for seats, blankets, garments, radiant floors, de-icing and pipe tracing.',
   p:[['Resistive (Joule) heating','Warmth from low-voltage DC'],['Directional heating','Heat aligned along warp or weft'],['Thermal uniformity','Even heat, fewer hot spots'],['Flexible & light','Fabric-thin heaters']]},
  {t:'Antistatic Bags, Sacks & Packaging', d:'Woven sacks, valve bags, sandbags and electronics packaging that protect contents from electrostatic damage.',
   p:[['ESD protection','Safer packaging for electronics'],['Static dissipation','Safer powder handling'],['Barrier','Platelets slow moisture and gas'],['Recyclable','Mono-material polyolefin']]},
  {t:'Footwear', d:'Uppers, linings, insoles, laces and stitching that add ESD safety, heating and sensing without adding weight.',
   p:[['ESD safety footwear','For cleanroom, electronics and industry'],['Heated footwear','Built-in warmth'],['Pressure & gait sensing','Smart insoles'],['Thermal comfort & light weight','Keeps polypropylene light and flexible']]},
  {t:'Smart Textiles & Sensors', d:'Fabrics that measure strain, pressure, temperature and moisture: floors that detect falls, garments that track breathing.',
   p:[['Strain & pressure sensing','Resistance responds to load'],['Temperature sensing','Thermally responsive network'],['Moisture sensing','Detects wetting'],['Wearable','Soft, washable, textile-native']]},
  {t:'EMI & RF Shielding Fabrics', d:'Flexible shielding fabrics that help block electromagnetic and radio-frequency interference.',
   p:[['EMI / RF shielding','Attenuates interference'],['Flexible','Drapes like fabric'],['Lightweight','Lighter than metal meshes'],['Corrosion-free','No metal to rust']]},
  {t:'Protective Apparel', d:'Workwear and protective garments with built-in static control and comfort.',
   p:[['Static control','Safer in hazardous areas'],['Thermal comfort','Moves heat away'],['Strength','Tougher fabrics'],['Flame-retardant synergy','Pairs with halogen-free FR systems']]},
  {t:'Self-Reinforced PP Composites', d:'All-polypropylene composites that are stiffer, stronger and still recyclable.',
   p:[['Mechanical reinforcement','Higher stiffness and strength'],['Lightweight','Replaces heavier materials'],['Recyclable','Single-polymer composite'],['Multifunctional','Adds conductivity and thermal paths']]},
  {t:'Lightweight Conductors', d:'Conductor-replacement elements that cut the copper in wiring, grounding and signal, where every gram matters: aircraft, spacecraft, space platforms, vehicles and data centers.',
   p:[['Electrical conductivity','Grounding and signal paths'],['Weight savings','Polymer instead of metal'],['Flexible','Yarn-form conductors'],['Corrosion-free','No oxidation']]}
];

const list = document.getElementById('appList');
const idx = document.getElementById('panelIdx'), title = document.getElementById('panelTitle'),
      desc = document.getElementById('panelDesc'), props = document.getElementById('panelProps'),
      panel = document.getElementById('appPanel');

function show(i){
  const a = APPS[i];
  [...list.children].forEach((b,j)=>b.setAttribute('aria-selected', j===i ? 'true':'false'));
  idx.textContent = `Category ${String(i+1).padStart(2,'0')} / ${APPS.length}`;
  title.textContent = a.t; desc.textContent = a.d;
  props.innerHTML = a.p.map(([b,s],k)=>`<li style="animation-delay:${k*70}ms"><b>${b}</b><small>${s}</small></li>`).join('');
  panel.classList.remove('fade-swap'); void panel.offsetWidth; panel.classList.add('fade-swap');
}
APPS.forEach((a,i)=>{
  const b = document.createElement('button');
  b.className='app-btn'; b.setAttribute('role','tab'); b.type='button';
  b.innerHTML = `${a.t}<span>${String(i+1).padStart(2,'0')}</span>`;
  b.addEventListener('click',()=>{show(i); stopAuto();});
  list.appendChild(b);
});
show(0);
let auto = null, cur = 0;
function startAuto(){ if(reduce) return; auto = setInterval(()=>{cur=(cur+1)%APPS.length; show(cur);}, 5200); }
function stopAuto(){ clearInterval(auto); auto=null; }

/* ---------- Nav state ---------- */
const nav = document.querySelector('.nav');
addEventListener('scroll',()=>nav.classList.toggle('scrolled', scrollY>40),{passive:true});
const navToggle = document.getElementById('nav-toggle');
const primaryNav = document.getElementById('primary-nav');
if(navToggle && primaryNav){
  const setMenu = open => {
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
    primaryNav.classList.toggle('is-open', open);
  };
  navToggle.addEventListener('click', e => {
    e.stopPropagation();
    setMenu(navToggle.getAttribute('aria-expanded') !== 'true');
  });
  primaryNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if(e.key === 'Escape') setMenu(false); });
  addEventListener('click', e => {
    if(navToggle.getAttribute('aria-expanded') !== 'true') return;
    if(!nav.contains(e.target)) setMenu(false);
  });
}

/* ---------- Reveal + counters ---------- */
const io = new IntersectionObserver(es=>{
  es.forEach(e=>{
    if(!e.isIntersecting) return;
    e.target.classList.add('in');
    e.target.querySelectorAll?.('[data-count]').forEach(countUp);
    if(e.target.classList.contains('apps-wrap') && !auto) startAuto();
    io.unobserve(e.target);
  });
},{threshold:.15});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
function countUp(el){
  const end = +el.dataset.count; if(reduce){el.textContent=end;return;}
  const t0 = performance.now();
  (function f(t){const k=Math.min(1,(t-t0)/1400); el.textContent=Math.round(end*(1-Math.pow(1-k,3))); if(k<1) requestAnimationFrame(f);})(t0);
}

/* ---------- Typed kicker ---------- */
const typed = document.getElementById('typed');
if(!reduce){
  const full = typed.textContent; typed.textContent=''; let n=0;
  setTimeout(function step(){ typed.textContent = full.slice(0,++n); if(n<full.length) setTimeout(step, 28); }, 500);
}

/* ---------- Parallax bleed images ---------- */
const bleeds = [...document.querySelectorAll('.bleed img')];
if(!reduce) addEventListener('scroll',()=>{
  bleeds.forEach(img=>{
    const r = img.parentElement.getBoundingClientRect();
    if(r.bottom<0||r.top>innerHeight) return;
    const p = (r.top + r.height/2 - innerHeight/2)/innerHeight;
    img.style.transform = `translateY(${(-10 + p*-12)}%)`;
  });
},{passive:true});

/* ---------- Graphene lattice canvas ---------- */
function lattice(canvas, opts={}){
  const ctx = canvas.getContext('2d');
  let w,h,dpr,nodes=[],edges=[],pulses=[],mouse={x:-9999,y:-9999};
  const S = opts.size || 46;
  function build(){
    dpr = Math.min(devicePixelRatio||1,2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w*dpr; canvas.height = h*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    nodes=[]; edges=[]; pulses=[];
    const dx = S*Math.sqrt(3), dy = S*1.5;
    const map = new Map();
    const key=(x,y)=>Math.round(x)+','+Math.round(y);
    const add=(x,y)=>{const k=key(x,y); if(!map.has(k)){map.set(k,nodes.length); nodes.push({x,y,ox:x,oy:y,ph:Math.random()*6.28});} return map.get(k);};
    for(let r=-1; r*dy < h+S*2; r++){
      for(let c=-1; c*dx < w+S*2; c++){
        const cx = c*dx + (r%2? dx/2:0), cy = r*dy;
        const ids=[];
        for(let k=0;k<6;k++){const a=Math.PI/180*(60*k-30); ids.push(add(cx+S*Math.cos(a), cy+S*Math.sin(a)));}
        for(let k=0;k<6;k++){const a=ids[k],b=ids[(k+1)%6]; const ek=a<b?a+'-'+b:b+'-'+a; if(!map.has('e'+ek)){map.set('e'+ek,1); edges.push([a,b]);}}
      }
    }
    // adjacency
    nodes.forEach(n=>n.adj=[]); edges.forEach(([a,b],i)=>{nodes[a].adj.push(b); nodes[b].adj.push(a);});
  }
  function spawn(){
    const i = Math.floor(Math.random()*nodes.length); if(!nodes[i].adj.length) return;
    pulses.push({from:i,to:nodes[i].adj[Math.floor(Math.random()*nodes[i].adj.length)],t:0,life:6+Math.floor(Math.random()*10)});
  }
  let last=0;
  function frame(ts){
    const dt = Math.min(50, ts-last)/1000; last=ts;
    ctx.clearRect(0,0,w,h);
    const time = ts/1000;
    // node wobble + mouse field
    for(const n of nodes){
      const wob = reduce?0:Math.sin(time*0.8+n.ph)*1.6;
      let x=n.ox+wob, y=n.oy+Math.cos(time*0.7+n.ph)*1.6;
      const mx=x-mouse.x, my=y-mouse.y, d2=mx*mx+my*my;
      if(d2<40000){const f=(1-d2/40000)*18; const d=Math.sqrt(d2)||1; x+=mx/d*f; y+=my/d*f;}
      n.x=x; n.y=y; n.near = d2<40000 ? 1-d2/40000 : 0;
    }
    // edges
    ctx.lineWidth=1;
    for(const [a,b] of edges){
      const A=nodes[a],B=nodes[b]; const near=Math.max(A.near,B.near);
      const fade = opts.fade ? Math.max(0, 1 - (A.y/h)) : (0.35 + 0.65*(A.x/w));
      ctx.strokeStyle = `rgba(67,191,203,${(0.05+0.10*fade)+near*0.5})`;
      ctx.beginPath(); ctx.moveTo(A.x,A.y); ctx.lineTo(B.x,B.y); ctx.stroke();
    }
    for(const n of nodes){
      if(n.near>0){ctx.fillStyle=`rgba(138,216,223,${n.near})`; ctx.beginPath(); ctx.arc(n.x,n.y,1.5+n.near*2.5,0,6.28); ctx.fill();}
    }
    // pulses (electrons travelling the lattice)
    if(!reduce && pulses.length < (opts.pulses||26) && Math.random()<0.5) spawn();
    for(let i=pulses.length-1;i>=0;i--){
      const p=pulses[i]; p.t += dt*1.8;
      const A=nodes[p.from],B=nodes[p.to];
      const x=A.x+(B.x-A.x)*Math.min(p.t,1), y=A.y+(B.y-A.y)*Math.min(p.t,1);
      const g=ctx.createRadialGradient(x,y,0,x,y,14);
      const warm = (i%5===0);
      g.addColorStop(0, warm?'rgba(201,164,106,.95)':'rgba(138,216,223,.95)'); g.addColorStop(1,'rgba(67,191,203,0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,14,0,6.28); ctx.fill();
      ctx.strokeStyle= warm?'rgba(201,164,106,.5)':'rgba(138,216,223,.55)'; ctx.lineWidth=1.6;
      ctx.beginPath(); ctx.moveTo(A.x,A.y); ctx.lineTo(x,y); ctx.stroke(); ctx.lineWidth=1;
      if(p.t>=1){ p.life--; if(p.life<=0){pulses.splice(i,1); continue;} const nx=B.adj.filter(k=>k!==p.from); if(!nx.length){pulses.splice(i,1); continue;} p.from=p.to; p.to=nx[Math.floor(Math.random()*nx.length)]; p.t=0; }
    }
    if(!reduce || !frame.drawn){ frame.drawn=true; requestAnimationFrame(frame); }
  }
  build(); addEventListener('resize',build);
  const host = canvas.parentElement;
  host.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect(); mouse.x=e.clientX-r.left; mouse.y=e.clientY-r.top;});
  host.addEventListener('pointerleave',()=>{mouse.x=mouse.y=-9999;});
  requestAnimationFrame(frame);
}
lattice(document.getElementById('lattice'), {size: innerWidth<600?34:48, pulses: innerWidth<600?14:28});
lattice(document.getElementById('lattice2'), {size:40, pulses:12});
