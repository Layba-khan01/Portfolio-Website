import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import NativeCharacter from './components/NativeCharacter';
import { FaFile, FaGithub, FaLinkedin, FaTwitter, FaInstagram, FaEnvelope, FaPhone } from 'react-icons/fa';
import './index.css';

// Reusable Observer for Reveal animations
function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.15 });
    
    if (ref.current) {
      observer.observe(ref.current);
    }
    return () => observer.disconnect();
  }, []);
  return ref;
}

// 1. Hero Scene
function HeroScene() {
  const ptRef = useRef();
  const orbsRef = useRef([]);
  
  const orbC = [0xc084fc, 0x00e5c0, 0xff6b9d, 0xc084fc, 0x00e5c0, 0xff6b9d];
  const orbsConfig = useMemo(() => orbC.map((c, i) => ({
    color: c,
    a: (i / 6) * Math.PI * 2,
    sp: 0.35 + Math.random() * 0.4,
    r: 1 + Math.random() * 0.45,
    yB: 0.9 + Math.random() * 0.8
  })), []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (ptRef.current) {
      ptRef.current.position.x = Math.sin(t * 0.8) * 1.6;
      ptRef.current.position.z = Math.cos(t * 0.8) * 1.6;
    }
    orbsRef.current.forEach((o, i) => {
      if (!o) return;
      const conf = orbsConfig[i];
      conf.a += conf.sp * 0.011;
      o.position.set(
        Math.cos(conf.a) * conf.r,
        conf.yB + Math.sin(t * 1.1 + conf.a) * 0.18,
        Math.sin(conf.a) * 0.65
      );
    });
  });

  return (
    <>
      <ambientLight intensity={0.5} color={0x7c5daa} />
      <directionalLight color={0xfff0f8} intensity={2.0} position={[2, 6, 4]} castShadow />
      <directionalLight color={0xffd0ff} intensity={0.45} position={[-4, 2, 1]} />
      <directionalLight color={0x00e5c0} intensity={0.3} position={[0, 3, -4]} />
      <pointLight ref={ptRef} color={0xc084fc} intensity={2.2} distance={8} position={[0, 0.6, 1.5]} />
      
      <gridHelper args={[22, 32, 0xc084fc, 0xc084fc]} position={[0, -0.01, 0]} material-opacity={0.07} material-transparent={true} />
      
      <NativeCharacter sceneType="hero" />
      
      {orbsConfig.map((conf, i) => (
        <mesh key={i} ref={el => orbsRef.current[i] = el}>
          <sphereGeometry args={[0.048 + Math.random() * 0.06, 14, 14]} />
          <meshStandardMaterial color={conf.color} emissive={conf.color} emissiveIntensity={0.7} transparent opacity={0.85} />
        </mesh>
      ))}
    </>
  );
}

// 2. About Scene
function AboutScene() {
  return (
    <>
      <ambientLight intensity={0.55} color={0x7c5daa} />
      <directionalLight color={0xfff0f8} intensity={1.65} position={[2.5, 5, 3]} castShadow />
      <directionalLight color={0xffd0ff} intensity={0.42} position={[-3, 2, 1]} />
      <directionalLight color={0x00e5c0} intensity={0.32} position={[0, 3, -3]} />
      <pointLight color={0xc084fc} intensity={1.5} distance={5} position={[1, 2, 1]} />
      
      <NativeCharacter sceneType="about" />
    </>
  );
}

// 3. Work Scene
function WorkScene() {
  const sgRef = useRef();
  const sfRef = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (sgRef.current) sgRef.current.intensity = 1.9 + Math.sin(t * 3) * 0.25;
    if (sfRef.current) sfRef.current.emissiveIntensity = 0.28 + Math.sin(t * 2.5) * 0.09;
  });

  return (
    <>
      <ambientLight intensity={0.55} color={0x7c5daa} />
      <directionalLight color={0xfff0f8} intensity={1.65} position={[2.5, 5, 3]} castShadow />
      <directionalLight color={0xffd0ff} intensity={0.42} position={[-3, 2, 1]} />
      <pointLight ref={sgRef} color={0x00e5c0} intensity={2.2} distance={3} position={[0, 1.38, 0.22]} />
      <pointLight color={0xc084fc} intensity={1.2} distance={4} position={[-1.2, 2, 0.5]} />
      
      {/* Desk Geometry */}
      <mesh position={[0, 0.74, 0]} receiveShadow>
        <boxGeometry args={[1.8, 0.055, 0.8]} />
        <meshStandardMaterial color={0x2a1a0a} roughness={0.6} />
      </mesh>
      {[[0.82, -0.32], [0.82, 0.32], [-0.82, -0.32], [-0.82, 0.32]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.37, z]}>
          <boxGeometry args={[0.055, 0.7, 0.055]} />
          <meshStandardMaterial color={0x2a1a0a} roughness={0.6} />
        </mesh>
      ))}
      
      {/* Laptop */}
      <mesh position={[0, 0.79, 0.04]}>
        <boxGeometry args={[0.58, 0.028, 0.4]} />
        <meshStandardMaterial color={0x1c1c1c} metalness={0.85} roughness={0.15} />
      </mesh>
      <mesh position={[0, 1.01, -0.185]} rotation={[-0.13, 0, 0]}>
        <boxGeometry args={[0.56, 0.36, 0.018]} />
        <meshStandardMaterial color={0x1c1c1c} metalness={0.85} roughness={0.15} />
      </mesh>
      <mesh position={[0, 1.01, -0.176]} rotation={[-0.13, 0, 0]}>
        <planeGeometry args={[0.5, 0.3]} />
        <meshStandardMaterial ref={sfRef} color={0x001a14} emissive={0x00e5c0} emissiveIntensity={0.32} />
      </mesh>
      <mesh position={[0.67, 0.83, 0.06]}>
        <cylinderGeometry args={[0.055, 0.048, 0.11, 12]} />
        <meshStandardMaterial color={0xc084fc} />
      </mesh>

      <NativeCharacter sceneType="whatido" />
    </>
  );
}

// 4. Tech Stack Physics Canvas (2D)
function TechStackCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const W = cv.parentElement.clientWidth;
    const H = 500;
    cv.width = W; 
    cv.height = H;
    const ctx = cv.getContext('2d');
    
    const techs = [
      {name:'React',color:'#61DAFB',e:'⚛'},{name:'Node.js',color:'#68A063',e:'⬡'},
      {name:'TypeScript',color:'#3178C6',e:'TS'},{name:'Python',color:'#3572A5',e:'🐍'},
      {name:'Three.js',color:'#049EF4',e:'◈'},{name:'Next.js',color:'#cccccc',e:'N'},
      {name:'MongoDB',color:'#47A248',e:'🍃'},{name:'Docker',color:'#2496ED',e:'🐳'},
      {name:'AWS',color:'#FF9900',e:'☁'},{name:'Figma',color:'#F24E1E',e:'●'},
      {name:'Git',color:'#F05032',e:'⌥'},{name:'Rust',color:'#DEA584',e:'⚙'},
      {name:'GraphQL',color:'#E10098',e:'◎'},{name:'Redis',color:'#DC382D',e:'⬡'},
      {name:'PostgreSQL',color:'#336791',e:'🐘'},{name:'Tailwind',color:'#38BDF8',e:'✦'},
    ];
    
    const balls = techs.map(t => {
      const r = 36 + Math.random() * 12;
      return {
        ...t, r, 
        x: r + Math.random() * (W - r * 2), 
        y: r + Math.random() * (H - r * 2), 
        vx: (Math.random() - 0.5) * 2.5, 
        vy: (Math.random() - 0.5) * 2.5
      };
    });

    let mx = -999, my = -999;
    const onMove = e => { const rc = cv.getBoundingClientRect(); mx = e.clientX - rc.left; my = e.clientY - rc.top; };
    const onLeave = () => { mx = -999; my = -999; };
    cv.addEventListener('mousemove', onMove);
    cv.addEventListener('mouseleave', onLeave);

    let animationId;
    function loop() {
      animationId = requestAnimationFrame(loop); 
      ctx.clearRect(0, 0, W, H);
      balls.forEach(b => {
        const dx = b.x - mx, dy = b.y - my, d = Math.sqrt(dx * dx + dy * dy);
        if (d < 130 && d > 0) { const f = (130 - d) / 130 * 0.9; b.vx += (dx / d) * f; b.vy += (dy / d) * f; }
        b.vx *= 0.978; b.vy *= 0.978;
        const sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
        if (sp > 4) { b.vx *= 4 / sp; b.vy *= 4 / sp; }
        if (sp < 0.4) { b.vx += (Math.random() - 0.5) * 0.1; b.vy += (Math.random() - 0.5) * 0.1; }
        b.x += b.vx; b.y += b.vy;
        if (b.x - b.r < 0) { b.x = b.r; b.vx *= -0.8; }
        if (b.x + b.r > W) { b.x = W - b.r; b.vx *= -0.8; }
        if (b.y - b.r < 0) { b.y = b.r; b.vy *= -0.8; }
        if (b.y + b.r > H) { b.y = H - b.r; b.vy *= -0.8; }
        
        balls.forEach(o => {
          if (o === b) return;
          const dx = b.x - o.x, dy = b.y - o.y, dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < b.r + o.r && dist > 0) {
            const nx = dx / dist, ny = dy / dist, ov = (b.r + o.r - dist) / 2;
            b.x += nx * ov; b.y += ny * ov; o.x -= nx * ov; o.y -= ny * ov;
            const rv = (b.vx - o.vx) * nx + (b.vy - o.vy) * ny;
            if (rv < 0) { b.vx -= rv * nx; b.vy -= rv * ny; o.vx += rv * nx; o.vy += rv * ny; }
          }
        });
      });
      
      balls.forEach(b => {
        const hv = Math.sqrt((b.x - mx) ** 2 + (b.y - my) ** 2) < b.r;
        const g = ctx.createRadialGradient(b.x, b.y, b.r * 0.3, b.x, b.y, b.r * 1.5);
        g.addColorStop(0, b.color + '44'); g.addColorStop(1, 'transparent');
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 1.5, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = hv ? b.color + 'ee' : '#13131e'; ctx.fill();
        ctx.strokeStyle = b.color; ctx.lineWidth = hv ? 2.5 : 1.5; ctx.stroke();
        ctx.save();
        ctx.font = `bold ${b.r * 0.55}px monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = b.color; ctx.fillText(b.e, b.x, b.y - 4);
        ctx.font = `${b.r * 0.28}px "DM Sans",sans-serif`;
        ctx.fillStyle = hv ? b.color : '#9988bb'; ctx.fillText(b.name, b.x, b.y + b.r * 0.42);
        ctx.restore();
      });
    }
    loop();

    return () => {
      cancelAnimationFrame(animationId);
      cv.removeEventListener('mousemove', onMove);
      cv.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} id="tech-canvas"></canvas>;
}

// 5. Github Scene
function GithubScene() {
  const sgRef = useRef();
  const sfRef = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (sgRef.current) sgRef.current.intensity = 2.4 + Math.sin(t * 4) * 0.35;
    if (sfRef.current) sfRef.current.emissiveIntensity = 0.33 + Math.sin(t * 3) * 0.09;
  });

  return (
    <>
      <ambientLight intensity={0.42} color={0x1a0d2e} />
      <directionalLight color={0xffffff} intensity={1.3} position={[1.5, 5, 2]} />
      <pointLight ref={sgRef} color={0x00e5c0} intensity={2.8} distance={2.8} position={[0.05, 1.5, 0.12]} />
      <directionalLight color={0xc084fc} intensity={0.4} position={[-2, 2, -1]} />
      
      <NativeCharacter sceneType="github" />
    </>
  );
}

// 6. Contact Scene
function ContactScene() {
  const sparksRef = useRef([]);
  const spC = [0xc084fc, 0xff6b9d, 0xffaa44, 0x00e5c0, 0xc084fc];
  
  const sparksConf = useMemo(() => spC.map((c, i) => ({
    color: c,
    a: (i / spC.length) * Math.PI * 2,
    ph: Math.random() * Math.PI * 2
  })), []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    sparksRef.current.forEach((sp, i) => {
      if (!sp) return;
      // We will just let sparks fly around center
      const conf = sparksConf[i];
      conf.a += 0.022;
      sp.position.set(
         Math.cos(conf.a) * 0.58,
         1.62 + Math.sin(t * 1.4 + conf.ph) * 0.22,
         Math.sin(conf.a) * 0.32
      );
    });
  });

  return (
    <>
      <ambientLight intensity={0.55} color={0x7c5daa} />
      <directionalLight color={0xfff0f8} intensity={1.65} position={[2.5, 5, 3]} castShadow />
      <directionalLight color={0xffd0ff} intensity={0.42} position={[-3, 2, 1]} />
      <pointLight color={0xc084fc} intensity={1.8} distance={6} position={[0.5, 2.5, 1]} />
      <directionalLight color={0xff6b9d} intensity={0.25} position={[-2, 2, 2]} />
      
      <NativeCharacter sceneType="contact" />
      
      {sparksConf.map((conf, i) => (
        <mesh key={i} ref={el => sparksRef.current[i] = el}>
          <sphereGeometry args={[0.038, 8, 8]} />
          <meshStandardMaterial color={conf.color} emissive={conf.color} emissiveIntensity={0.9} />
        </mesh>
      ))}
    </>
  );
}

// GitHub Chart Dummy Component
function GitHubChart() {
  const grid = useMemo(() => {
    const r = [];
    for(let d = 0; d < 7; d++) {
      const row = [];
      for(let w = 0; w < 52; w++) {
        const rnd = Math.random();
        row.push(rnd < 0.35 ? 0 : rnd < 0.55 ? 1 : rnd < 0.75 ? 2 : rnd < 0.9 ? 3 : 4);
      }
      r.push(row);
    }
    return r;
  }, []);

  return (
    <div className="gh-chart">
      {grid.map((row, i) => (
        <div className="gh-row" key={i}>
          {row.map((level, j) => (
            <div key={j} className="gh-cell" data-level={level} />
          ))}
        </div>
      ))}
      <div style={{ display: 'flex', gap: '3px', marginTop: '6px', fontSize: '10px', color: 'var(--muted)' }}>
        {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m) => (
          <span key={m} style={{ width: `${(52/12)*17}px` }}>{m}</span>
        ))}
      </div>
    </div>
  );
}

// Main App Layout matching exactly user reference HTML
export default function App() {
  const [particles, setParticles] = useState([]);
  useEffect(() => {
    const pf = [];
    for(let i=0; i<30; i++) {
       pf.push({
         left: `${Math.random()*100}%`,
         dur: `${6 + Math.random()*10}s`,
         delay: `${Math.random()*8}s`,
         drift: `${(Math.random()-0.5)*100}px`
       });
    }
    setParticles(pf);
  }, []);

  // Use manual cursor
  const cursorRef = useRef();
  const ringRef = useRef();
  useEffect(() => {
    let mx=0, my=0, rx=0, ry=0;
    const handleMove = e => { mx=e.clientX; my=e.clientY; if(cursorRef.current){cursorRef.current.style.left=mx+'px'; cursorRef.current.style.top=my+'px';} };
    document.addEventListener('mousemove', handleMove);
    
    let req;
    const loop = () => {
      rx+=(mx-rx)*0.12; ry+=(my-ry)*0.12;
      if(ringRef.current){ ringRef.current.style.left=rx+'px'; ringRef.current.style.top=ry+'px'; }
      req = requestAnimationFrame(loop);
    };
    loop();

    const hoverels = document.querySelectorAll('a, button, .project-card, .do-item, .social-btn');
    const hIn = () => {
       if(cursorRef.current) { cursorRef.current.style.transform='translate(-50%,-50%) scale(2)'; cursorRef.current.style.background='var(--accent3)'; }
       if(ringRef.current) { ringRef.current.style.width='60px'; ringRef.current.style.height='60px'; }
    };
    const hOut = () => {
       if(cursorRef.current) { cursorRef.current.style.transform='translate(-50%,-50%) scale(1)'; cursorRef.current.style.background='var(--accent)'; }
       if(ringRef.current) { ringRef.current.style.width='40px'; ringRef.current.style.height='40px'; }
    };
    hoverels.forEach(el => { el.addEventListener('mouseenter', hIn); el.addEventListener('mouseleave', hOut); });

    return () => {
      document.removeEventListener('mousemove', handleMove);
      cancelAnimationFrame(req);
      hoverels.forEach(el => { el.removeEventListener('mouseenter', hIn); el.removeEventListener('mouseleave', hOut); });
    };
  }, []);

  const revealRef1 = useReveal();
  const revealRef2 = useReveal();
  const revealRef3 = useReveal();
  const revealRef4 = useReveal();
  const revealRef5 = useReveal();
  const revealRef6 = useReveal();

  return (
    <>
      <div className="noise"></div>
      <div id="cursor" ref={cursorRef}></div>
      <div id="cursor-ring" ref={ringRef}></div>
      <nav>
        <div className="nav-logo">LAYBA.</div>
        <ul className="nav-links">
          <li><a href="#about">About</a></li>
          <li><a href="#whatido">Work</a></li>
          <li><a href="#projects">Projects</a></li>
          <li><a href="#techstack">Stack</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>
      </nav>

      <section id="hero">
        <div className="grid-overlay"></div>
        <div className="particle-field">
          {particles.map((p, i) => (
             <div key={i} className="particle" style={{left: p.left, '--dur': p.dur, '--delay': p.delay, '--drift': p.drift}} />
          ))}
        </div>
        <div className="hero-canvas-container">
          <Canvas camera={{ position: [0, 1.65, 4.6], fov: 48 }} gl={{ toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2 }}>
            <HeroScene />
          </Canvas>
        </div>
        <div className="hero-content">
          <p className="hero-eyebrow">✦ Available for opportunities</p>
          <h1 className="hero-name"><span style={{display:'block'}}>Layba</span><span className="accent-word">Khan</span></h1>
          <p className="hero-tagline">Full-Stack Developer · UI/UX Enthusiast · Problem Solver</p>
        </div>
        <div className="hero-scroll-hint"><span>Scroll</span><div className="scroll-line"></div></div>
      </section>

      <section id="about">
        <div ref={revealRef1} className="about-left reveal-left">
          <div className="about-glow"></div>
          <div className="about-char-stage">
             <div className="canvas-wrapper">
               <Canvas camera={{ position: [0.2, 1.55, 3.3], fov: 46 }}>
                 <AboutScene />
               </Canvas>
             </div>
          </div>
        </div>
        <div ref={revealRef2} className="about-right reveal-right">
          <p className="section-label">Who I am</p>
          <h2 className="section-title">Crafting digital<br/><span style={{color:'var(--accent)'}}>experiences</span> that matter</h2>
          <div className="stats-row">
            <div><div className="stat-num">3+</div><div className="stat-label">Years Experience</div></div>
            <div><div className="stat-num">40+</div><div className="stat-label">Projects Built</div></div>
            <div><div className="stat-num">15+</div><div className="stat-label">Happy Clients</div></div>
          </div>
          <p className="about-bio">I'm a full-stack developer passionate about building beautiful, performant web applications. I blend clean code with compelling design to create experiences people remember.</p>
          <a href="#" className="resume-btn">
             <FaFile /> View Resume
          </a>
        </div>
      </section>

      <section id="whatido">
        <div className="grid-overlay"></div>
        <div className="whatido-inner">
          <div ref={revealRef3} className="whatido-left reveal-left">
             <div className="whatido-stage">
                <div className="canvas-wrapper">
                   <Canvas camera={{ position: [0, 2.0, 3.6], fov: 46 }}>
                      <WorkScene />
                   </Canvas>
                </div>
             </div>
          </div>
          <div ref={revealRef4} className="whatido-right reveal-right">
            <p className="section-label">My Craft</p>
            <h2 className="section-title">What I <span style={{color:'var(--accent)'}}>Do</span></h2>
            <div className="do-items">
              <div className="do-item"><div className="do-icon purple">🌐</div><div className="do-text"><h3>Full-Stack Development</h3><p>End-to-end web apps with React, Node.js, and modern databases.</p></div></div>
              <div className="do-item"><div className="do-icon teal">🎨</div><div className="do-text"><h3>UI/UX Design</h3><p>Pixel-perfect interfaces grounded in user research.</p></div></div>
              <div className="do-item"><div className="do-icon pink">⚡</div><div className="do-text"><h3>Performance Engineering</h3><p>Obsessed with speed. Core Web Vitals, bundle optimization.</p></div></div>
            </div>
          </div>
        </div>
      </section>

      <section id="techstack">
        <div className="techstack-header">
          <p className="section-label">Arsenal</p>
          <h2 className="section-title">My <span style={{color:'var(--accent)'}}>Tech Stack</span></h2>
          <p style={{color:'var(--muted)', marginTop:'0.8rem', fontSize:'1rem', fontWeight:300}}>Move your cursor to interact</p>
        </div>
        <TechStackCanvas />
      </section>

      <section id="github-section">
        <div ref={revealRef5} className="gh-left reveal-left">
           <div className="gh-char-stage">
             <div className="canvas-wrapper">
                <Canvas camera={{ position: [-0.25, 1.88, 2.85], fov: 46 }}>
                   <GithubScene />
                </Canvas>
             </div>
           </div>
        </div>
        <div ref={revealRef6} className="gh-right reveal-right">
          <p className="section-label">Contributions</p>
          <h2 className="section-title">GitHub <span style={{color:'var(--accent)'}}>Activity</span></h2>
          <GitHubChart />
        </div>
      </section>

      <section id="contact">
        <div className="grid-overlay"></div>
        <div className="contact-inner">
          <div className="contact-header">
            <p className="section-label">Let's Connect</p>
            <h2 className="section-title">Get In <span style={{color:'var(--accent)'}}>Touch</span></h2>
          </div>
          <div className="contact-body">
            <div className="contact-char-stage">
              <div className="canvas-wrapper">
                <Canvas camera={{ position: [0, 1.55, 3.9], fov: 46 }}>
                   <ContactScene />
                </Canvas>
              </div>
            </div>
            <div className="contact-info">
              <div className="contact-group">
                <div className="contact-group-label">Direct Contact</div>
                <a href="#" className="contact-item"><div className="contact-icon">📧</div><div><div className="contact-item-label">Email</div><div className="contact-item-value">hello@laybakhan.com</div></div></a>
                <a href="#" className="contact-item"><div className="contact-icon">📱</div><div><div className="contact-item-label">Phone</div><div className="contact-item-value">+1 234 567 890</div></div></a>
              </div>
              <div className="contact-group">
                <div className="contact-group-label">Socials</div>
                <div className="socials-row">
                  <a href="#" className="social-btn"><FaGithub /></a>
                  <a href="#" className="social-btn"><FaLinkedin /></a>
                  <a href="#" className="social-btn"><FaTwitter /></a>
                  <a href="#" className="social-btn"><FaInstagram /></a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <footer><p>Crafted with ❤️ and React Three Fiber · © 2026 Layba Khan</p></footer>
    </>
  );
}
