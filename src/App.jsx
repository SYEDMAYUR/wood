import { useState, useEffect, useRef, useCallback } from "react";
import * as THREE from "three";

// ── inject global styles ──────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,900;1,400;1,600&family=Lora:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --bg0:#03050f;
  --bg1:#060b1a;
  --bg2:#0a1025;
  --blue:#1d6ef5;
  --blue2:#3b8ef8;
  --purple:#7c3aed;
  --purple2:#a855f7;
  --green:#10b981;
  --green2:#34d399;
  --white:rgba(255,255,255,0.9);
  --muted:rgba(255,255,255,0.5);
  --faint:rgba(255,255,255,0.08);
  --border:rgba(255,255,255,0.11);
  --border-h:rgba(120,160,255,0.28);
  --gblue:linear-gradient(135deg,#1d6ef5,#7c3aed);
  --ggreen:linear-gradient(135deg,#10b981,#1d6ef5);
  --gpurple:linear-gradient(135deg,#7c3aed,#a855f7);
  --ghero:radial-gradient(ellipse 120% 80% at 60% 40%,#0d1b3e 0%,#03050f 70%);
}
html{scroll-behavior:smooth}
body{font-family:'Lora',Georgia,serif;background:var(--bg0);color:var(--white);overflow-x:hidden;-webkit-font-smoothing:antialiased}
::-webkit-scrollbar{width:5px}
::-webkit-scrollbar-track{background:var(--bg0)}
::-webkit-scrollbar-thumb{background:#1d6ef5;border-radius:3px}
::selection{background:rgba(29,110,245,0.35);color:#fff}

/* glass */
.g{
  background:rgba(255,255,255,0.055);
  backdrop-filter:blur(22px);
  -webkit-backdrop-filter:blur(22px);
  border:1px solid var(--border);
  border-radius:18px;
  transition:background .25s,border-color .25s,transform .25s,box-shadow .25s;
}
.g:hover{
  background:rgba(255,255,255,0.09);
  border-color:var(--border-h);
  transform:translateY(-3px);
  box-shadow:0 16px 48px rgba(29,110,245,0.14);
}

/* text gradient */
.tg{
  background:linear-gradient(120deg,#60a5fa,#a78bfa,#34d399);
  -webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;
}
.tg2{
  background:linear-gradient(120deg,#a78bfa,#60a5fa);
  -webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;
}

/* btn */
.btn{
  display:inline-flex;align-items:center;gap:8px;
  padding:12px 28px;border-radius:40px;
  font-family:'Lora',Georgia,serif;font-size:14px;font-weight:600;letter-spacing:.03em;
  cursor:pointer;text-decoration:none;border:none;
  transition:all .25s;position:relative;overflow:hidden;
}
.btn-p{background:linear-gradient(135deg,#1d6ef5,#7c3aed);color:#fff;box-shadow:0 6px 24px rgba(29,110,245,0.3)}
.btn-p:hover{transform:translateY(-2px);box-shadow:0 12px 36px rgba(29,110,245,0.45)}
.btn-o{background:rgba(255,255,255,0.06);color:var(--white);border:1px solid var(--border)}
.btn-o:hover{background:rgba(29,110,245,0.12);border-color:rgba(29,110,245,0.4);color:#fff}

/* section */
.sec{padding:96px 0;position:relative}
.wrap{max-width:1160px;margin:0 auto;padding:0 24px}

/* nav links */
.nl{color:var(--muted);text-decoration:none;font-family:'Lora',Georgia,serif;font-size:13px;font-weight:500;letter-spacing:.06em;transition:color .2s;position:relative;padding-bottom:2px}
.nl::after{content:'';position:absolute;bottom:0;left:0;width:0;height:1px;background:#60a5fa;transition:width .25s}
.nl:hover{color:#fff}
.nl:hover::after{width:100%}

/* label above headings */
.eyebrow{font-size:11px;font-weight:500;font-family:'Lora',Georgia,serif;letter-spacing:.22em;text-transform:uppercase;color:rgba(96,165,250,.75);margin-bottom:10px;display:block;font-style:italic}

/* heading — now uses Playfair Display */
.h1{font-family:'Playfair Display',Georgia,serif;font-size:clamp(3.4rem,8vw,7.5rem);font-weight:900;line-height:.95;letter-spacing:-.01em}
.h2{font-family:'Playfair Display',Georgia,serif;font-size:clamp(2rem,3.8vw,3.2rem);font-weight:700;line-height:1.08;color:#fff;letter-spacing:-.01em}

/* animations */
@keyframes up{from{opacity:0;transform:translateY(32px)}to{opacity:1;transform:translateY(0)}}
@keyframes orb{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(30px,-20px) scale(1.04)}66%{transform:translate(-20px,15px) scale(.97)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes bar{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1)}}
@keyframes pulse{0%,100%{opacity:.35}50%{opacity:.75}}
@keyframes ripple{0%{transform:scale(.85);opacity:.7}100%{transform:scale(2.4);opacity:0}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}

/* preloader */
.pre{position:fixed;inset:0;z-index:9999;background:var(--bg0);display:flex;flex-direction:column;align-items:center;justify-content:center;transition:opacity .7s,visibility .7s}
.pre.out{opacity:0;visibility:hidden}

/* waveform */
.wbar{display:inline-block;width:3px;border-radius:2px;background:linear-gradient(to top,#1d6ef5,#a855f7);animation:bar .7s ease-in-out infinite;transform-origin:bottom}

/* hero canvas */
.hc{position:absolute;inset:0;z-index:0}
.hero{min-height:100vh;display:flex;align-items:center;position:relative;overflow:hidden;background:var(--ghero)}

/* grid helpers */
.g2{display:grid;grid-template-columns:1fr 1fr;gap:32px}
.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.g4{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
@media(max-width:900px){.g2{grid-template-columns:1fr!important}.g3{grid-template-columns:1fr 1fr!important}.g4{grid-template-columns:1fr 1fr!important}}
@media(max-width:560px){.g3,.g4{grid-template-columns:1fr!important}}

/* stat card */
.scard{background:rgba(255,255,255,0.04);border:1px solid var(--border);border-radius:14px;padding:24px 20px;text-align:center}

/* input */
.inp{
  width:100%;padding:13px 16px;
  background:rgba(255,255,255,0.05);
  border:1px solid var(--border);border-radius:10px;
  color:#fff;font-family:'Lora',Georgia,serif;font-size:14px;
  outline:none;transition:border-color .2s;margin-bottom:14px;
}
.inp:focus{border-color:rgba(29,110,245,.5)}
.inp::placeholder{color:rgba(255,255,255,.3)}
`;

function injectCSS() {
  if (document.getElementById("ww-css")) return;
  const s = document.createElement("style");
  s.id = "ww-css";
  s.textContent = CSS;
  document.head.appendChild(s);
}

// ── Three.js scene ────────────────────────────────────────────
function ThreeScene() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(55, el.clientWidth / el.clientHeight, 0.1, 200);
    cam.position.z = 6;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.setClearColor(0, 0);
    el.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0x334488, 0.8));
    const l1 = new THREE.PointLight(0x1d6ef5, 3, 30); l1.position.set(4, 4, 4); scene.add(l1);
    const l2 = new THREE.PointLight(0x7c3aed, 2, 25); l2.position.set(-4, -2, 3); scene.add(l2);
    const l3 = new THREE.PointLight(0x10b981, 1.5, 20); l3.position.set(0, 5, -2); scene.add(l3);

    const rec = new THREE.Group();
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(1.35, 1.35, 0.055, 72),
      new THREE.MeshStandardMaterial({ color: 0x0a0a1c, metalness: .95, roughness: .15 })
    );
    rec.add(disc);
    for (let i = 0; i < 9; i++) {
      const r = 0.45 + i * 0.1;
      const m = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.002, 6, 128),
        new THREE.MeshStandardMaterial({ color: 0x1a2244, metalness: 1, roughness: 0 })
      );
      m.rotation.x = Math.PI / 2; m.position.y = 0.032; rec.add(m);
    }
    const label = new THREE.Mesh(
      new THREE.CylinderGeometry(.32, .32, .065, 32),
      new THREE.MeshStandardMaterial({ color: 0x1d6ef5, metalness: .4, roughness: .6, emissive: 0x0a2a6e, emissiveIntensity: .3 })
    );
    rec.add(label);
    rec.add(new THREE.Mesh(
      new THREE.CylinderGeometry(.044, .044, .09, 16),
      new THREE.MeshStandardMaterial({ color: 0x000000 })
    ));
    rec.position.set(-2.2, 0.4, 0);
    rec.rotation.x = .35;
    scene.add(rec);

    const eq = new THREE.Group();
    const cols = [0x1d6ef5,0x2d7ef6,0x7c3aed,0xa855f7,0x10b981,0x34d399,0x1d6ef5,0x7c3aed,0x10b981,0x2d7ef6];
    const bars = [];
    cols.forEach((c, i) => {
      const h = .3 + Math.random() * 1.6;
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(.11, h, .11),
        new THREE.MeshStandardMaterial({ color: c, metalness: .5, roughness: .3, transparent: true, opacity: .88 })
      );
      mesh.position.x = (i - cols.length / 2) * .165;
      mesh.position.y = h / 2 - 1.4;
      eq.add(mesh);
      bars.push({ mesh, baseH: h, phase: i * .42, speed: .9 + Math.random() * .8 });
    });
    eq.position.set(2.4, -.9, -.4);
    eq.rotation.y = -.25;
    scene.add(eq);

    const knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(.55, .055, 120, 14, 2, 3),
      new THREE.MeshStandardMaterial({ color: 0x10b981, metalness: .8, roughness: .1, emissive: 0x10b981, emissiveIntensity: .18 })
    );
    knot.position.set(1.6, 2.0, -.8);
    scene.add(knot);

    const rings = [];
    [[0x1d6ef5, [-.8, 2.4, -1.2]], [0x7c3aed, [2.8, -.6, -1.8]], [0x10b981, [-2.8, -1.4, -.5]]].forEach(([c, p]) => {
      const m = new THREE.Mesh(
        new THREE.TorusGeometry(.45, .03, 12, 80),
        new THREE.MeshStandardMaterial({ color: c, metalness: .9, roughness: .05, emissive: c, emissiveIntensity: .15 })
      );
      m.position.set(...p); scene.add(m); rings.push(m);
    });

    const N = 220;
    const pos = new Float32Array(N * 3);
    const clr = new Float32Array(N * 3);
    const palette = [[.12,.43,.96],[.49,.23,.93],[.063,.73,.51],[.73,.33,.97]];
    for (let i = 0; i < N; i++) {
      pos[i*3]   = (Math.random()-.5)*16;
      pos[i*3+1] = (Math.random()-.5)*11;
      pos[i*3+2] = (Math.random()-.5)*8 - 2;
      const c = palette[i % palette.length];
      clr[i*3]=c[0]; clr[i*3+1]=c[1]; clr[i*3+2]=c[2];
    }
    const pts = new THREE.Points(
      Object.assign(new THREE.BufferGeometry(), {
        attributes: {
          position: new THREE.BufferAttribute(pos, 3),
          color: new THREE.BufferAttribute(clr, 3),
        }
      }),
      new THREE.PointsMaterial({ size: .045, vertexColors: true, transparent: true, opacity: .75 })
    );
    scene.add(pts);

    const mouse = { x: 0, y: 0 };
    const onMouse = e => { mouse.x = (e.clientX/innerWidth-.5)*2; mouse.y = -(e.clientY/innerHeight-.5)*2; };
    addEventListener("mousemove", onMouse);
    const onResize = () => {
      if (!el) return;
      cam.aspect = el.clientWidth/el.clientHeight;
      cam.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };
    addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let raf;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      rec.rotation.y += .011;
      rec.position.y = .4 + Math.sin(t * .5) * .15;
      bars.forEach(b => {
        const s = .35 + Math.abs(Math.sin(t * b.speed + b.phase)) * 1.6;
        b.mesh.scale.y = THREE.MathUtils.lerp(b.mesh.scale.y, s, .06);
        b.mesh.position.y = (b.mesh.scale.y * b.mesh.geometry.parameters.height) / 2 - 1.4;
      });
      knot.rotation.x += .007;
      knot.rotation.y += .011;
      knot.position.y = 2.0 + Math.sin(t * .7) * .18;
      rings.forEach((r, i) => { r.rotation.x += .006 + i*.003; r.rotation.z += .008; });
      pts.rotation.y += .0006;
      cam.position.x += (mouse.x * .25 - cam.position.x) * .028;
      cam.position.y += (mouse.y * .18 - cam.position.y) * .028;
      cam.lookAt(scene.position);
      renderer.render(scene, cam);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("mousemove", onMouse);
      removeEventListener("resize", onResize);
      renderer.dispose();
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={ref} className="hc" />;
}

// ── Preloader ─────────────────────────────────────────────────
function Preloader({ onDone }) {
  const [pct, setPct] = useState(0);
  const [out, setOut] = useState(false);

  useEffect(() => {
    let v = 0;
    const iv = setInterval(() => {
      v += Math.random() * 11 + 4;
      if (v >= 100) { v = 100; clearInterval(iv); setTimeout(() => { setOut(true); setTimeout(onDone, 700); }, 350); }
      setPct(Math.min(v, 100));
    }, 110);
    return () => clearInterval(iv);
  }, [onDone]);

  return (
    <div className={`pre${out ? " out" : ""}`}>
      <div style={{ position: "relative", width: 110, height: 110, marginBottom: 28 }}>
        <svg width="110" height="110" viewBox="0 0 110 110" style={{ animation: "spin 2.8s linear infinite" }}>
          <defs>
            <linearGradient id="rg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1d6ef5"/>
              <stop offset="100%" stopColor="#7c3aed"/>
            </linearGradient>
          </defs>
          <circle cx="55" cy="55" r="52" fill="#07091a" stroke="url(#rg)" strokeWidth="1.5"/>
          {[38,45,32,25].map((r,i)=><circle key={i} cx="55" cy="55" r={r} fill="none" stroke="rgba(29,110,245,.2)" strokeWidth="1.5"/>)}
          <circle cx="55" cy="55" r="12" fill="url(#rg)"/>
          <circle cx="55" cy="55" r="4" fill="#07091a"/>
          <path d="M55 3 A52 52 0 0 1 107 55" stroke="rgba(96,165,250,.7)" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
        </svg>
        {[0,1,2].map(i => (
          <div key={i} style={{
            position:"absolute",inset:0,borderRadius:"50%",
            border:"1.5px solid rgba(29,110,245,.4)",
            animation:`ripple 2s ease-out infinite`,
            animationDelay:`${i*.66}s`,
          }}/>
        ))}
      </div>

      <div style={{ fontFamily:"'Playfair Display',Georgia,serif", fontSize:"1.5rem", fontWeight:900, letterSpacing:".08em", color:"#fff", marginBottom:4 }}>
        WILDWOOD
      </div>
      <div style={{ fontFamily:"'Lora',Georgia,serif", fontSize:"9px", letterSpacing:".35em", color:"rgba(255,255,255,.35)", textTransform:"uppercase", fontStyle:"italic", marginBottom:28 }}>
        Records
      </div>

      <div style={{ display:"flex", alignItems:"flex-end", gap:4, height:40, marginBottom:28 }}>
        {[.5,.8,.4,.95,.6,.75,.45,.9,.55,.7,.4,.85].map((h,i) => (
          <div key={i} className="wbar" style={{ height:`${h*32}px`, animationDelay:`${i*.07}s`, animationDuration:`${.6+i*.04}s` }}/>
        ))}
      </div>

      <div style={{ width:200, height:2, background:"rgba(255,255,255,.08)", borderRadius:2 }}>
        <div style={{ height:"100%", width:`${pct}%`, background:"linear-gradient(90deg,#1d6ef5,#7c3aed,#10b981)", borderRadius:2, transition:"width .12s ease" }}/>
      </div>
      <div style={{ marginTop:10, fontFamily:"'Lora',serif", fontSize:11, color:"rgba(255,255,255,.3)", letterSpacing:".08em" }}>{Math.round(pct)}%</div>
    </div>
  );
}

// ── Nav ───────────────────────────────────────────────────────
function Nav({ sc }) {
  const links = [
    { l:"Home", h:"#hero" },
    { l:"About", h:"#about" },
    { l:"Services", h:"#services" },
    { l:"Releases", h:"#releases" },
    { l:"Artists", h:"#artists" },
    { l:"Contact", h:"#contact" },
  ];

  return (
    <nav style={{
      position:"fixed",top:0,left:0,right:0,zIndex:200,
      padding:"15px 0",
      background: sc ? "rgba(3,5,15,.82)" : "transparent",
      backdropFilter: sc ? "blur(18px)" : "none",
      borderBottom: sc ? "1px solid rgba(255,255,255,.07)" : "none",
      transition:"all .35s",
    }}>
      <div className="wrap" style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <a href="#hero" style={{ display:"flex", alignItems:"center", gap:9, textDecoration:"none" }}>
          <div style={{ width:34,height:34,borderRadius:"50%",background:"linear-gradient(135deg,#1d6ef5,#7c3aed)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13 }}>🎵</div>
          <div>
            <div style={{ fontFamily:"'Playfair Display',Georgia,serif", fontWeight:900, fontSize:14, color:"#fff", letterSpacing:".06em", lineHeight:1 }}>WILDWOOD</div>
            <div style={{ fontFamily:"'Lora',Georgia,serif", fontStyle:"italic", fontSize:8, color:"rgba(96,165,250,.7)", letterSpacing:".2em", textTransform:"uppercase" }}>Records</div>
          </div>
        </a>

        <div style={{ display:"flex", gap:28, alignItems:"center" }}>
          {links.map(l => <a key={l.h} href={l.h} className="nl">{l.l}</a>)}
          <a href="https://docs.google.com/forms/d/e/1FAIpQLSfDMEeG-bT3izUQMTluslZHoXOW2MCokZu7_bRkn1zoKNUaOQ/viewform" target="_blank" rel="noopener noreferrer" className="btn btn-p" style={{ padding:"9px 20px", fontSize:13 }}>Submit Music</a>
        </div>
      </div>
    </nav>
  );
}

// ── Hero ──────────────────────────────────────────────────────
function Hero() {
  const [on, setOn] = useState(false);
  useEffect(() => { setTimeout(() => setOn(true), 80); }, []);

  return (
    <section id="hero" className="hero">
      <ThreeScene />

      <div style={{ position:"absolute",inset:0,overflow:"hidden",zIndex:1,pointerEvents:"none" }}>
        <div style={{ position:"absolute",width:800,height:800,borderRadius:"50%",background:"radial-gradient(circle,rgba(29,110,245,.18) 0%,transparent 65%)",top:-300,right:-250,animation:"orb 12s ease-in-out infinite" }}/>
        <div style={{ position:"absolute",width:600,height:600,borderRadius:"50%",background:"radial-gradient(circle,rgba(124,58,237,.15) 0%,transparent 65%)",bottom:-200,left:-180,animation:"orb 15s ease-in-out infinite reverse" }}/>
        <div style={{ position:"absolute",width:400,height:400,borderRadius:"50%",background:"radial-gradient(circle,rgba(16,185,129,.1) 0%,transparent 65%)",top:"35%",left:"38%",animation:"orb 9s ease-in-out infinite 3s" }}/>
        <div style={{ position:"absolute",inset:0,backgroundImage:"linear-gradient(rgba(255,255,255,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.025) 1px,transparent 1px)",backgroundSize:"60px 60px" }}/>
      </div>

      <div className="wrap" style={{ position:"relative",zIndex:2,width:"100%" }}>
        <div style={{ maxWidth:680, animation: on?"up .9s ease forwards":"none", opacity:0 }}>

          <div style={{ display:"inline-flex",alignItems:"center",gap:8,padding:"7px 18px",background:"rgba(29,110,245,.1)",border:"1px solid rgba(29,110,245,.25)",borderRadius:40,marginBottom:28,fontSize:12,color:"rgba(96,165,250,.85)",letterSpacing:".1em",textTransform:"uppercase",fontFamily:"'Lora',serif",fontStyle:"italic" }}>
            <span style={{ width:5,height:5,borderRadius:"50%",background:"#60a5fa",display:"inline-block",animation:"pulse 2s infinite" }}/>
            Independent Record Label · Bengaluru, India
          </div>

          <h1 className="h1" style={{ color:"#fff", marginBottom:4 }}>Wildwood</h1>
          <h1 className="h1 tg" style={{ marginBottom:20, fontStyle:"italic" }}>Records</h1>

          <p style={{ fontFamily:"'Lora',Georgia,serif",fontStyle:"italic",fontSize:"clamp(1rem,2vw,1.25rem)",color:"rgba(255,255,255,.5)",marginBottom:18 }}>
            We hunt the underground. We amplify the extraordinary.
          </p>
          <p style={{ fontFamily:"'Lora',Georgia,serif",fontSize:15,color:"rgba(255,255,255,.45)",maxWidth:480,marginBottom:40,lineHeight:1.85 }}>
            An independent label driven by passion — investing in good music and the talented underground artists who create it.
          </p>

          <div style={{ display:"flex",gap:14,flexWrap:"wrap" }}>
            <a href="https://www.youtube.com/channel/UC_n4MvIept-0kK83Q_EEfOw?sub_confirmation=1" target="_blank" rel="noopener noreferrer" className="btn btn-p">
              ▶ Subscribe on YouTube
            </a>
            <a href="https://docs.google.com/forms/d/e/1FAIpQLSfDMEeG-bT3izUQMTluslZHoXOW2MCokZu7_bRkn1zoKNUaOQ/viewform" target="_blank" rel="noopener noreferrer" className="btn btn-o">
              Distribute Music →
            </a>
          </div>
        </div>
      </div>

      <div style={{ position:"absolute",bottom:36,left:"50%",transform:"translateX(-50%)",zIndex:2,display:"flex",flexDirection:"column",alignItems:"center",gap:6 }}>
        <div style={{ width:1,height:44,background:"linear-gradient(to bottom,rgba(29,110,245,.5),transparent)" }}/>
        <span style={{ fontFamily:"'Lora',serif",fontStyle:"italic",fontSize:9,letterSpacing:".22em",color:"rgba(255,255,255,.25)",textTransform:"uppercase" }}>scroll</span>
      </div>
    </section>
  );
}

// ── Stats ─────────────────────────────────────────────────────
function Stats() {
  const data = [
    { n:"19", l:"Music Videos", icon:"🎬" },
    { n:"2.7M", l:"Total Views", icon:"👁" },
    { n:"16+", l:"Artists Signed", icon:"🎤" },
    { n:"150+", l:"Platforms", icon:"🎧" },
    { n:"6", l:"Collaborations", icon:"🤝" },
  ];
  return (
    <div style={{ background:"linear-gradient(90deg,rgba(29,110,245,.12),rgba(124,58,237,.12))",borderTop:"1px solid rgba(255,255,255,.07)",borderBottom:"1px solid rgba(255,255,255,.07)",backdropFilter:"blur(12px)",padding:"36px 0" }}>
      <div className="wrap">
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:16 }}>
          {data.map(s => (
            <div key={s.l} className="scard">
              <div style={{ fontSize:"1.5rem",marginBottom:6 }}>{s.icon}</div>
              <div style={{ fontFamily:"'Playfair Display',Georgia,serif",fontSize:"clamp(1.8rem,3vw,2.6rem)",fontWeight:900,background:"linear-gradient(120deg,#60a5fa,#a78bfa)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",lineHeight:1 }}>{s.n}</div>
              <div style={{ fontFamily:"'Lora',Georgia,serif",fontSize:12,color:"rgba(255,255,255,.38)",marginTop:4,letterSpacing:".04em",fontStyle:"italic" }}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── About ─────────────────────────────────────────────────────
function About() {
  return (
    <section id="about" className="sec" style={{ background:"linear-gradient(180deg,var(--bg0),var(--bg1))" }}>
      <div className="wrap">
        <div className="g2" style={{ alignItems:"center", gap:64 }}>
          <div>
            <span className="eyebrow">Who We Are</span>
            <h2 className="h2" style={{ marginBottom:6 }}>Fuelled by passion,</h2>
            <h2 className="h2 tg2" style={{ marginBottom:28, fontStyle:"italic" }}>built for artists</h2>
            <div style={{ width:48,height:2.5,background:"linear-gradient(90deg,#1d6ef5,#10b981)",borderRadius:2,marginBottom:28 }}/>
            <p style={{ fontFamily:"'Lora',Georgia,serif",fontSize:15,color:"rgba(255,255,255,.55)",lineHeight:1.9,marginBottom:20 }}>
              We are an independent record label based in India, driven by our passion to focus on what's most important — investing our time and resources in good music and the underground talented artists that create it.
            </p>
            <p style={{ fontFamily:"'Lora',Georgia,serif",fontSize:15,color:"rgba(255,255,255,.55)",lineHeight:1.9,marginBottom:36 }}>
              We believe in creating a collaborative environment where artists — whether ours or not — can thrive and grow as individuals, together.
            </p>
            <blockquote style={{ borderLeft:"2px solid rgba(29,110,245,.5)",paddingLeft:20,fontFamily:"'Lora',Georgia,serif",fontStyle:"italic",fontSize:"1.1rem",color:"rgba(255,255,255,.55)",lineHeight:1.75 }}>
              "Music and rhythm find their way into the secret places of the soul."
              <footer style={{ marginTop:8,fontSize:12,fontStyle:"normal",color:"rgba(255,255,255,.3)",letterSpacing:".1em",fontFamily:"'Lora',serif" }}>— PLATO</footer>
            </blockquote>
          </div>

          <div className="g" style={{ padding:44,textAlign:"center",overflow:"hidden",position:"relative" }}>
            <div style={{ position:"absolute",inset:0,background:"radial-gradient(ellipse at center,rgba(29,110,245,.1) 0%,transparent 70%)",pointerEvents:"none" }}/>
            <svg width="180" height="180" viewBox="0 0 180 180" style={{ animation:"spin 5s linear infinite",filter:"drop-shadow(0 0 32px rgba(29,110,245,.4))" }}>
              <defs>
                <radialGradient id="vg" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#12163a"/>
                  <stop offset="100%" stopColor="#07091a"/>
                </radialGradient>
                <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#1d6ef5"/>
                  <stop offset="100%" stopColor="#7c3aed"/>
                </linearGradient>
              </defs>
              <circle cx="90" cy="90" r="86" fill="url(#vg)" stroke="#1a2244" strokeWidth="1.5"/>
              {[64,70,76,58,52,46].map((r,i)=><circle key={i} cx="90" cy="90" r={r} fill="none" stroke={`rgba(29,110,245,${.1+i*.04})`} strokeWidth="1.8"/>)}
              <circle cx="90" cy="90" r="22" fill="url(#lg)"/>
              <circle cx="90" cy="90" r="6" fill="#07091a"/>
              <ellipse cx="70" cy="70" rx="10" ry="5" fill="rgba(255,255,255,.05)" transform="rotate(-35,70,70)"/>
            </svg>
            <div style={{ marginTop:24,fontFamily:"'Playfair Display',Georgia,serif",fontWeight:700,color:"#fff",fontSize:"1.2rem" }}>Wildwood Records</div>
            <div style={{ marginTop:6,fontFamily:"'Lora',Georgia,serif",fontStyle:"italic",fontSize:11,color:"rgba(96,165,250,.6)",letterSpacing:".14em" }}>Est. · Bengaluru, India</div>
            <div style={{ display:"flex",flexWrap:"wrap",gap:7,justifyContent:"center",marginTop:22 }}>
              {["Spotify","Apple Music","JioSaavn","Gaana","Wynk"].map(p => (
                <span key={p} style={{ padding:"4px 11px",fontFamily:"'Lora',serif",fontSize:11,borderRadius:40,background:"rgba(29,110,245,.1)",border:"1px solid rgba(29,110,245,.22)",color:"rgba(96,165,250,.75)" }}>{p}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Services ──────────────────────────────────────────────────
function Services() {
  const cards = [
    { emoji:"🎛️", grad:"rgba(29,110,245,.18)", accent:"#1d6ef5", title:"Music Production", body:"Expert production from concept to mastered track. We create a collaborative environment where artists of every genre can thrive." },
    { emoji:"🌐", grad:"rgba(16,185,129,.14)", accent:"#10b981", title:"Music Distribution", body:"Get your music on Spotify, Apple, JioSaavn, Gaana, Wynk, and 150+ platforms. Caller tunes across all major telecom networks." },
    { emoji:"🌟", grad:"rgba(124,58,237,.18)", accent:"#7c3aed", title:"Talent Management", body:"We represent and amplify artists aiming for international recognition — building lasting careers, not just single releases." },
  ];
  return (
    <section id="services" className="sec" style={{ background:"var(--bg1)" }}>
      <div className="wrap">
        <div style={{ textAlign:"center",marginBottom:56 }}>
          <span className="eyebrow">What We Do</span>
          <h2 className="h2">Our <span className="tg2" style={{ fontStyle:"italic" }}>Services</span></h2>
          <div style={{ width:44,height:2,background:"linear-gradient(90deg,#1d6ef5,#10b981)",borderRadius:2,margin:"14px auto 0" }}/>
        </div>
        <div className="g3">
          {cards.map(c => (
            <div key={c.title} className="g" style={{ padding:34,position:"relative",overflow:"hidden" }}>
              <div style={{ position:"absolute",inset:0,background:`radial-gradient(ellipse at top left,${c.grad},transparent 65%)`,pointerEvents:"none" }}/>
              <div style={{ width:52,height:52,borderRadius:13,background:`${c.accent}18`,border:`1px solid ${c.accent}30`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,marginBottom:18,position:"relative" }}>{c.emoji}</div>
              <h3 style={{ fontFamily:"'Playfair Display',Georgia,serif",fontSize:"1.05rem",fontWeight:700,color:"#fff",marginBottom:10,position:"relative" }}>{c.title}</h3>
              <p style={{ fontFamily:"'Lora',Georgia,serif",fontSize:14,color:"rgba(255,255,255,.48)",lineHeight:1.8,position:"relative" }}>{c.body}</p>
              <div style={{ position:"absolute",bottom:18,right:18,color:c.accent,fontSize:18,opacity:.6 }}>→</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Releases ──────────────────────────────────────────────────
function Releases() {
  return (
    <section id="releases" className="sec" style={{ background:"linear-gradient(180deg,var(--bg1),var(--bg2))" }}>
      <div className="wrap">
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-end",marginBottom:44,flexWrap:"wrap",gap:16 }}>
          <div>
            <span className="eyebrow">Latest Work</span>
            <h2 className="h2">Featured <span className="tg2" style={{ fontStyle:"italic" }}>Releases</span></h2>
          </div>
          <a href="https://www.youtube.com/c/WildWoodRecords/featured" target="_blank" rel="noopener noreferrer" className="btn btn-o">View All →</a>
        </div>

        <div className="g" style={{ padding:4,overflow:"hidden" }}>
          <div style={{ position:"relative",paddingBottom:"46%",background:"#05070f",borderRadius:16,overflow:"hidden" }}>
            <iframe
              src="https://www.youtube.com/embed?listType=user_uploads&list=WildWoodRecords&rel=0&modestbranding=1&color=white"
              title="Wildwood Records"
              style={{ position:"absolute",inset:0,width:"100%",height:"100%",border:"none" }}
              allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>

        <div style={{ textAlign:"center",marginTop:40 }}>
          <a href="https://www.youtube.com/channel/UC_n4MvIept-0kK83Q_EEfOw?sub_confirmation=1" target="_blank" rel="noopener noreferrer" className="btn btn-p">▶ Subscribe to Channel</a>
        </div>
      </div>
    </section>
  );
}

// ── Artists ───────────────────────────────────────────────────
function Artists() {
  const list = [
    { n:"Artist 01", g:"Hip-Hop / Rap", e:"🎤", c:"#1d6ef5" },
    { n:"Artist 02", g:"R&B / Soul", e:"🎸", c:"#7c3aed" },
    { n:"Artist 03", g:"Pop / Indie", e:"🎹", c:"#10b981" },
    { n:"Artist 04", g:"Electronic", e:"🎧", c:"#a855f7" },
    { n:"Artist 05", g:"Folk / Acoustic", e:"🪗", c:"#3b8ef8" },
    { n:"Artist 06", g:"Classical Fusion", e:"🎻", c:"#34d399" },
  ];
  return (
    <section id="artists" className="sec" style={{ background:"var(--bg2)" }}>
      <div className="wrap">
        <div style={{ textAlign:"center",marginBottom:54 }}>
          <span className="eyebrow">The Roster</span>
          <h2 className="h2">Our <span className="tg2" style={{ fontStyle:"italic" }}>Artists</span></h2>
          <div style={{ width:44,height:2,background:"linear-gradient(90deg,#7c3aed,#1d6ef5)",borderRadius:2,margin:"14px auto 0" }}/>
        </div>
        <div className="g3">
          {list.map(a => (
            <div key={a.n} className="g" style={{ padding:30,textAlign:"center" }}>
              <div style={{ width:68,height:68,borderRadius:"50%",background:`${a.c}20`,border:`1.5px solid ${a.c}40`,boxShadow:`0 0 24px ${a.c}25`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.8rem",margin:"0 auto 14px" }}>{a.e}</div>
              <div style={{ fontFamily:"'Playfair Display',Georgia,serif",fontWeight:700,color:"#fff",marginBottom:5 }}>{a.n}</div>
              <div style={{ fontFamily:"'Lora',Georgia,serif",fontSize:12,color:"rgba(255,255,255,.38)",letterSpacing:".04em",fontStyle:"italic" }}>{a.g}</div>
              <div style={{ marginTop:18,display:"inline-block",padding:"6px 18px",background:`${a.c}12`,border:`1px solid ${a.c}28`,borderRadius:40,fontFamily:"'Lora',serif",fontSize:12,color:a.c,cursor:"pointer" }}>View Profile</div>
            </div>
          ))}
        </div>
        <p style={{ textAlign:"center",marginTop:36,fontFamily:"'Lora',Georgia,serif",color:"rgba(255,255,255,.3)",fontSize:14,fontStyle:"italic" }}>
          And 10+ more underground artists.{" "}
          <a href="#contact" style={{ color:"rgba(96,165,250,.75)",textDecoration:"none" }}>Are you one of them? →</a>
        </p>
      </div>
    </section>
  );
}

// ── Contact ───────────────────────────────────────────────────
function Contact() {
  const [form, setForm] = useState({ name:"",email:"",message:"" });
  const [sent, setSent] = useState(false);

  const send = () => {
    if (!form.name || !form.email || !form.message) return;
    setSent(true);
    setForm({ name:"",email:"",message:"" });
    setTimeout(() => setSent(false), 4000);
  };

  return (
    <section id="contact" className="sec" style={{ background:"linear-gradient(180deg,var(--bg2),var(--bg0))" }}>
      <div className="wrap">
        <div className="g2" style={{ alignItems:"start", gap:56 }}>
          <div>
            <span className="eyebrow">Get In Touch</span>
            <h2 className="h2" style={{ marginBottom:6 }}>Let's make</h2>
            <h2 className="h2 tg2" style={{ marginBottom:28, fontStyle:"italic" }}>music together</h2>
            <div style={{ width:44,height:2,background:"linear-gradient(90deg,#1d6ef5,#10b981)",borderRadius:2,marginBottom:28 }}/>
            <p style={{ fontFamily:"'Lora',Georgia,serif",fontSize:15,color:"rgba(255,255,255,.5)",lineHeight:1.85,marginBottom:36 }}>
              Whether you're an artist looking for distribution, production, or management — we want to hear from you.
            </p>
            {[
              { i:"📍", l:"Location", v:"Bengaluru, Karnataka, India" },
              { i:"📧", l:"Email", v:"contact@wildwoodrecords.in" },
              { i:"🌐", l:"YouTube", v:"youtube.com/c/WildWoodRecords" },
            ].map(c => (
              <div key={c.l} style={{ display:"flex",alignItems:"flex-start",gap:14,marginBottom:22 }}>
                <div style={{ width:40,height:40,borderRadius:10,background:"rgba(29,110,245,.1)",border:"1px solid rgba(29,110,245,.2)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:17,flexShrink:0 }}>{c.i}</div>
                <div>
                  <div style={{ fontFamily:"'Lora',serif",fontStyle:"italic",fontSize:10,color:"rgba(255,255,255,.32)",letterSpacing:".12em",textTransform:"uppercase",marginBottom:2 }}>{c.l}</div>
                  <div style={{ fontFamily:"'Lora',serif",fontSize:14,color:"rgba(255,255,255,.65)" }}>{c.v}</div>
                </div>
              </div>
            ))}

            <div style={{ display:"flex",gap:10,marginTop:28 }}>
              {[
                { label:"YouTube", url:"https://www.youtube.com/channel/UC_n4MvIept-0kK83Q_EEfOw", t:"▶" },
                { label:"Facebook", url:"https://www.facebook.com/WildwoodRecords", t:"f" },
                { label:"Instagram", url:"https://www.instagram.com/wildwood_records/", t:"◎" },
              ].map(s => (
                <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer"
                  title={s.label}
                  style={{ width:40,height:40,borderRadius:"50%",background:"rgba(29,110,245,.1)",border:"1px solid rgba(29,110,245,.22)",display:"flex",alignItems:"center",justifyContent:"center",color:"#60a5fa",textDecoration:"none",fontSize:15,fontWeight:700,transition:"all .2s" }}>
                  {s.t}
                </a>
              ))}
            </div>
          </div>

          <div className="g" style={{ padding:36 }}>
            {sent ? (
              <div style={{ textAlign:"center",padding:"40px 0" }}>
                <div style={{ fontSize:40,marginBottom:14 }}>✅</div>
                <div style={{ fontFamily:"'Playfair Display',Georgia,serif",fontWeight:700,color:"#fff",fontSize:"1.2rem",marginBottom:8 }}>Message sent!</div>
                <div style={{ fontFamily:"'Lora',serif",fontStyle:"italic",fontSize:14,color:"rgba(255,255,255,.4)" }}>We'll get back to you soon.</div>
              </div>
            ) : (
              <>
                <div style={{ fontFamily:"'Playfair Display',Georgia,serif",fontWeight:700,color:"#fff",fontSize:"1.05rem",marginBottom:24 }}>Send a Message</div>
                <input className="inp" type="text" placeholder="Your Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
                <input className="inp" type="email" placeholder="Your Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
                <textarea className="inp" placeholder="Your message..." rows={5} value={form.message} onChange={e=>setForm({...form,message:e.target.value})} style={{ resize:"vertical",marginBottom:22 }}/>
                <button className="btn btn-p" onClick={send} style={{ width:"100%",justifyContent:"center" }}>Send Message →</button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Footer ────────────────────────────────────────────────────
function Footer() {
  return (
    <footer style={{ padding:"32px 0",background:"var(--bg0)",borderTop:"1px solid rgba(255,255,255,.06)" }}>
      <div className="wrap" style={{ display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:16 }}>
        <div>
          <div style={{ fontFamily:"'Playfair Display',Georgia,serif",fontWeight:900,fontSize:15,color:"#fff",letterSpacing:".08em" }}>Wildwood Records</div>
          <div style={{ fontFamily:"'Lora',Georgia,serif",fontStyle:"italic",fontSize:12,color:"rgba(255,255,255,.25)",marginTop:3 }}>© 2024 All Rights Reserved</div>
        </div>
        <div style={{ fontFamily:"'Lora',Georgia,serif",fontStyle:"italic",fontSize:13,color:"rgba(255,255,255,.25)" }}>Made with passion for underground music</div>
      </div>
    </footer>
  );
}

// ── App ───────────────────────────────────────────────────────
export default function App() {
  const [ready, setReady] = useState(false);
  const [sc, setSc] = useState(false);

  useEffect(() => { injectCSS(); }, []);

  useEffect(() => {
    const h = () => setSc(window.scrollY > 55);
    addEventListener("scroll", h);
    return () => removeEventListener("scroll", h);
  }, []);

  const done = useCallback(() => setReady(true), []);

  return (
    <>
      {!ready && <Preloader onDone={done}/>}
      {ready && (
        <>
          <Nav sc={sc}/>
          <main>
            <Hero/>
            <Stats/>
            <About/>
            <Services/>
            <Releases/>
            <Artists/>
            <Contact/>
          </main>
          <Footer/>
        </>
      )}
    </>
  );
}