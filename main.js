/* ============================================================
   MAIN.JS — BACKGROUND VIDEO + AUDIO + BLACK HOLE + UI LOGIC
   ============================================================ */

/* ─── 1. SPLASH NEBULA CANVAS ─────────────────────────────── */
(function initSplashCanvas() {
  const canvas = document.getElementById('splash-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H;
  const stars = [], particles = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < 300; i++) {
    stars.push({ x: Math.random()*5000, y: Math.random()*5000, r: Math.random()*1.5, a: Math.random(), da: (Math.random()-0.5)*0.01 });
  }
  const cols = ['rgba(0,229,255,','rgba(124,58,237,','rgba(0,255,178,','rgba(255,77,109,'];
  for (let i = 0; i < 60; i++) {
    particles.push({ x:Math.random()*2000, y:Math.random()*2000, r:60+Math.random()*120, c:cols[~~(Math.random()*4)], a:0.02+Math.random()*0.06, dx:(Math.random()-0.5)*0.2, dy:(Math.random()-0.5)*0.2 });
  }

  let t = 0, splashRAF;
  function draw() {
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H);
    particles.forEach(p=>{
      p.x+=p.dx; p.y+=p.dy;
      if(p.x<-p.r)p.x=W+p.r; if(p.x>W+p.r)p.x=-p.r;
      if(p.y<-p.r)p.y=H+p.r; if(p.y>H+p.r)p.y=-p.r;
      const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);
      g.addColorStop(0,p.c+p.a+')'); g.addColorStop(1,p.c+'0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill();
    });
    stars.forEach(s=>{
      s.a+=s.da; if(s.a<=0||s.a>=1)s.da*=-1;
      ctx.fillStyle=`rgba(255,255,255,${s.a})`; ctx.beginPath(); ctx.arc(s.x%W,s.y%H,s.r,0,Math.PI*2); ctx.fill();
    });
    const cx=W/2, cy=H/2, vg=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.min(W,H)*0.4);
    vg.addColorStop(0,`rgba(0,229,255,${0.08+0.04*Math.sin(t*0.8)})`);
    vg.addColorStop(0.5,`rgba(124,58,237,${0.05+0.02*Math.sin(t*0.6)})`);
    vg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=vg; ctx.fillRect(0,0,W,H);
    t+=0.016;
  }
  function loop(){ draw(); splashRAF=requestAnimationFrame(loop); }
  loop();
  window._stopSplashCanvas = ()=> cancelAnimationFrame(splashRAF);
})();


/* ─── 2. LOCAL AUDIO & VIDEO LOGIC ───────────────────────── */
const audioEl = document.getElementById('bg-audio');
const videoEl = document.getElementById('bg-video');
let audioMuted = false;
let userHasEntered = false;
let audioInitialized = false;

function startAudio() {
  if (audioEl) {
    audioEl.muted = false;
    audioEl.volume = 0.55;
    if (!audioInitialized) {
      audioEl.currentTime = 10; // Start playback at 10 seconds
      audioInitialized = true;
    }
    audioEl.play().then(() => {
      audioMuted = false;
      showAudioHUD();
    }).catch(err => {
      console.warn("Audio autoplay blocked or failed:", err);
    });
  }
}

function showAudioHUD() {
  const hud = document.getElementById('audio-hud');
  if (!hud) return;
  hud.style.display = 'flex';
  requestAnimationFrame(()=>{ hud.style.opacity='1'; });
  const iconOn = document.getElementById('audio-icon-on');
  const iconOff = document.getElementById('audio-icon-off');
  const bars = document.querySelector('.audio-wave-bars');
  if (iconOn) iconOn.classList.remove('hidden');
  if (iconOff) iconOff.classList.add('hidden');
  if (bars) bars.classList.remove('paused');
}

function hideAudioHUD() {
  const hud = document.getElementById('audio-hud');
  if (hud) hud.style.display = 'none';
}


/* ─── 3. ENTER SPLASH LOGIC ───────────────────────────────── */
(function initEnterSplash() {
  const splash = document.getElementById('enter-splash');
  const btn = document.getElementById('enter-btn');
  if (!btn || !splash) return;

  btn.addEventListener('click', function() {
    userHasEntered = true;

    // Start audio (user gesture satisfies browser policy)
    startAudio();

    // Ensure BG video is playing
    if (videoEl) {
      videoEl.play().catch(err => console.warn("Video play failed:", err));
    }

    // Animate splash away
    splash.classList.add('hidden-splash');
    if (window._stopSplashCanvas) window._stopSplashCanvas();

    setTimeout(()=>{
      splash.style.display = 'none';
      const homeSec = document.getElementById('home');
      if (homeSec) homeSec.scrollIntoView({ behavior:'instant' });
    }, 900);
  });
})();


/* ─── 4. AUDIO TOGGLE BUTTON ──────────────────────────────── */
(function initAudioToggle() {
  const btn = document.getElementById('audio-toggle');
  const iconOn = document.getElementById('audio-icon-on');
  const iconOff = document.getElementById('audio-icon-off');
  const bars = document.querySelector('.audio-wave-bars');

  if (!btn) return;

  btn.addEventListener('click', function() {
    if (!audioEl) return;
    if (audioMuted) {
      audioEl.muted = false;
      audioEl.play().catch(err => console.warn("Audio play failed:", err));
      audioMuted = false;
      if (iconOn) iconOn.classList.remove('hidden');
      if (iconOff) iconOff.classList.add('hidden');
      if (bars) bars.classList.remove('paused');
    } else {
      audioEl.muted = true;
      audioMuted = true;
      if (iconOn) iconOn.classList.add('hidden');
      if (iconOff) iconOff.classList.remove('hidden');
      if (bars) bars.classList.add('paused');
    }
  });
})();


/* ─── 5. THREE.JS SCENE — JET, ORBITS & PARALLAX BACKGROUND ── */
(function initThreeJSScene() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene    = new THREE.Scene();
  const camera   = new THREE.PerspectiveCamera(65, window.innerWidth/window.innerHeight, 0.1, 8000);
  camera.position.set(0, 60, 350);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  // ─── JET GROUP (replaces the black hole mesh) ───
  const bhGroup = new THREE.Group();
  scene.add(bhGroup);

  // ─── POLAR JETS (relativistic beams above/below) ───
  const jetCount = 800;
  const jetPos = new Float32Array(jetCount * 3);
  const jetCol = new Float32Array(jetCount * 3);
  for (let i = 0; i < jetCount; i++) {
    const spread = Math.random() * 12;
    const dist   = 60 + Math.random() * 400;
    const sign   = i < jetCount/2 ? 1 : -1;
    jetPos[i*3]   = (Math.random()-0.5) * spread;
    jetPos[i*3+1] = sign * dist;
    jetPos[i*3+2] = (Math.random()-0.5) * spread;
    // Color: bright cyan near base, fading purple at tips
    const f = dist / 460;
    jetCol[i*3]   = 0.2 + (1-f)*0.8;
    jetCol[i*3+1] = 0.7 + (1-f)*0.3;
    jetCol[i*3+2] = 1;
  }
  const jetGeo = new THREE.BufferGeometry();
  jetGeo.setAttribute('position', new THREE.BufferAttribute(jetPos, 3));
  jetGeo.setAttribute('color',    new THREE.BufferAttribute(jetCol, 3));
  const jetMat = new THREE.PointsMaterial({
    size:1.5, vertexColors:true, transparent:true, opacity:0.5,
    sizeAttenuation:true, blending:THREE.AdditiveBlending, depthWrite:false
  });
  const jets = new THREE.Points(jetGeo, jetMat);
  bhGroup.add(jets);

  // ─── ORBITAL ACCRETION PARTICLES ───
  const PCOUNT = 4000;
  const pPos  = new Float32Array(PCOUNT * 3);
  const pCol  = new Float32Array(PCOUNT * 3);
  const pData = []; // per-particle metadata

  for (let i = 0; i < PCOUNT; i++) {
    const angle  = Math.random() * Math.PI * 2;
    const radius = 65 + Math.random() * 200;
    const heightFactor = radius < 120 ? 0.08 : 0.25;

    pPos[i*3]   = Math.cos(angle) * radius;
    pPos[i*3+1] = (Math.random()-0.5) * radius * heightFactor;
    pPos[i*3+2] = Math.sin(angle) * radius;

    // Store initial data for orbit calculations
    pData.push({ baseAngle: angle, baseRadius: radius, speed: 0.0003 + Math.random()*0.0004, vertPhase: Math.random()*Math.PI*2 });

    // Color by proximity
    const t = (radius - 65) / 200;
    if (t < 0.25) {
      pCol[i*3]=1; pCol[i*3+1]=0.65; pCol[i*3+2]=0.15;
    } else if (t < 0.5) {
      pCol[i*3]=1; pCol[i*3+1]=0.35; pCol[i*3+2]=0.1;
    } else if (t < 0.75) {
      pCol[i*3]=0.3; pCol[i*3+1]=0.85; pCol[i*3+2]=1;
    } else {
      pCol[i*3]=0.5; pCol[i*3+1]=0.3; pCol[i*3+2]=1;
    }
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color',    new THREE.BufferAttribute(pCol, 3));
  const pMat = new THREE.PointsMaterial({
    size:1.6, vertexColors:true, transparent:true, opacity:0.80,
    sizeAttenuation:true, blending:THREE.AdditiveBlending, depthWrite:false
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // ─── STAR FIELD ───
  const SCOUNT = 5000;
  const sPos = new Float32Array(SCOUNT*3);
  const sCol = new Float32Array(SCOUNT*3);
  for (let i = 0; i < SCOUNT; i++) {
    sPos[i*3]   = (Math.random()-0.5)*6000;
    sPos[i*3+1] = (Math.random()-0.5)*6000;
    sPos[i*3+2] = (Math.random()-0.5)*6000;
    const c = 0.6 + Math.random()*0.4;
    sCol[i*3]=c; sCol[i*3+1]=c; sCol[i*3+2]=c;
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  sGeo.setAttribute('color',    new THREE.BufferAttribute(sCol, 3));
  const sMat = new THREE.PointsMaterial({ size:0.7, vertexColors:true, transparent:true, opacity:0.5 });
  const starField = new THREE.Points(sGeo, sMat);
  scene.add(starField);

  // ─── NEBULA CLOUDS ───
  const nebulaDefs = [
    { color: new THREE.Color(0x00E5FF), offset: 0 },
    { color: new THREE.Color(0x7C3AED), offset: Math.PI/2 },
    { color: new THREE.Color(0xFF4D6D), offset: Math.PI },
    { color: new THREE.Color(0x00FFB2), offset: Math.PI*1.5 }
  ];
  const nebulaClouds = nebulaDefs.map(nd => {
    const nGeo = new THREE.BufferGeometry();
    const nCount = 1200;
    const nPos = new Float32Array(nCount*3);
    const nCol = new Float32Array(nCount*3);
    for (let i = 0; i < nCount; i++) {
      const a = Math.random()*Math.PI*2;
      const d = 500 + Math.random()*1500;
      nPos[i*3]   = Math.cos(a+nd.offset)*d;
      nPos[i*3+1] = (Math.random()-0.5)*800;
      nPos[i*3+2] = Math.sin(a+nd.offset)*d;
      nCol[i*3]=nd.color.r; nCol[i*3+1]=nd.color.g; nCol[i*3+2]=nd.color.b;
    }
    nGeo.setAttribute('position', new THREE.BufferAttribute(nPos, 3));
    nGeo.setAttribute('color',    new THREE.BufferAttribute(nCol, 3));
    const nMat = new THREE.PointsMaterial({
      size:2.5, vertexColors:true, transparent:true, opacity:0.15,
      sizeAttenuation:true, blending:THREE.AdditiveBlending, depthWrite:false
    });
    const cloud = new THREE.Points(nGeo, nMat);
    scene.add(cloud);
    return cloud;
  });

  // ─── INTERACTION STATE & VIDEO PARALLAX ───
  let targetCamZ = 350, mouseX = 0, mouseY = 0, scrollPercent = 0;
  let videoX = 0, videoY = 0, videoScale = 1.05;
  const clock = new THREE.Clock();

  window.addEventListener('resize', ()=>{
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  window.addEventListener('scroll', ()=>{
    scrollPercent = window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    targetCamZ = 350 - scrollPercent * 200;
  });

  document.addEventListener('mousemove', e=>{
    mouseX = (e.clientX/window.innerWidth)*2 - 1;
    mouseY = -(e.clientY/window.innerHeight)*2 + 1;
  });

  // ─── ANIMATION LOOP ───
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // ── Smooth video translation & scaling (parallax & zoom) ──
    const targetVideoX = mouseX * -25;
    const targetVideoY = mouseY * -20;
    const targetVideoScale = 1.05 + scrollPercent * 0.10;

    videoX += (targetVideoX - videoX) * 0.05;
    videoY += (targetVideoY - videoY) * 0.05;
    videoScale += (targetVideoScale - videoScale) * 0.05;

    if (videoEl) {
      videoEl.style.transform = `translate(${videoX}px, ${videoY}px) scale(${videoScale})`;
    }

    // ── Very slow, majestic rotation of the jets ──
    bhGroup.rotation.y += 0.00015;

    // ── Gentle wobble/precession on the jets ──
    bhGroup.rotation.x = Math.sin(t * 0.08) * 0.06;
    bhGroup.rotation.z = Math.cos(t * 0.06) * 0.03;

    // ── Polar jet animation — particles stream outward ──
    const jp = jets.geometry.attributes.position.array;
    for (let i = 0; i < jetCount; i++) {
      const sign = i < jetCount/2 ? 1 : -1;
      jp[i*3+1] += sign * 0.15;
      if (Math.abs(jp[i*3+1]) > 460) {
        jp[i*3]   = (Math.random()-0.5) * 8;
        jp[i*3+1] = sign * (60 + Math.random()*30);
        jp[i*3+2] = (Math.random()-0.5) * 8;
      }
      const dist = Math.abs(jp[i*3+1]);
      jp[i*3]   += (Math.random()-0.5) * 0.05;
      jp[i*3+2] += (Math.random()-0.5) * 0.05;
    }
    jets.geometry.attributes.position.needsUpdate = true;

    // ── Orbital particles — Keplerian orbits (faster close, slower far) ──
    for (let i = 0; i < PCOUNT; i++) {
      const d = pData[i];
      const keplerSpeed = d.speed * Math.pow(100 / d.baseRadius, 1.2);
      d.baseAngle += keplerSpeed;
      d.baseRadius = Math.max(66, d.baseRadius - 0.003);

      const heightFactor = d.baseRadius < 120 ? 0.06 : 0.18;
      pPos[i*3]   = Math.cos(d.baseAngle) * d.baseRadius;
      pPos[i*3+2] = Math.sin(d.baseAngle) * d.baseRadius;
      pPos[i*3+1] = Math.sin(t * 0.15 + d.vertPhase) * d.baseRadius * heightFactor;

      if (d.baseRadius <= 67) {
        d.baseAngle  = Math.random() * Math.PI * 2;
        d.baseRadius = 150 + Math.random() * 120;
        d.vertPhase  = Math.random() * Math.PI * 2;
      }
    }
    pGeo.attributes.position.needsUpdate = true;

    // ── Star field — very very slow rotation for depth ──
    starField.rotation.y += 0.000008;
    starField.rotation.x += 0.000003;

    // ── Nebula clouds — drift gently ──
    nebulaClouds.forEach((c, i)=>{
      c.rotation.y += 0.00002 * (i+1);
    });

    // ── Camera — smooth parallax + gentle orbit ──
    const camOrbitX = Math.sin(t * 0.03) * 20;
    const camOrbitY = 50 + Math.cos(t * 0.025) * 15;
    camera.position.x += ((camOrbitX + mouseX * 40) - camera.position.x) * 0.015;
    camera.position.y += ((camOrbitY + mouseY * 30) - camera.position.y) * 0.015;
    camera.position.z += (targetCamZ - camera.position.z) * 0.04;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }

  animate();
})();


/* ─── 6. NAV ACTIVE STATE ─────────────────────────────────── */
(function initNavHighlight() {
  const sections = ['home','about','cv','projects','skills','contact'];
  const obs = new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if (entry.isIntersecting) {
        sections.forEach(id=>{
          const link = document.getElementById('nav-'+id);
          if (link) link.classList.toggle('active-nav', id===entry.target.id);
        });
      }
    });
  }, { threshold: 0.35 });
  sections.forEach(id=>{ const el=document.getElementById(id); if(el)obs.observe(el); });
})();


/* ─── 7. SCROLL REVEAL ────────────────────────────────────── */
(function initScrollReveal() {
  const obs = new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if (entry.isIntersecting) {
        entry.target.style.opacity='1';
        entry.target.style.transform='translateY(0)';
      }
    });
  }, { threshold:0.1, rootMargin:'0px 0px -60px 0px' });

  document.querySelectorAll('.cyber-card, .project-card').forEach((el,i)=>{
    el.style.opacity='0';
    el.style.transform='translateY(30px)';
    el.style.transition=`opacity 0.6s ease ${i*0.08}s, transform 0.6s ease ${i*0.08}s`;
    obs.observe(el);
  });
})();
