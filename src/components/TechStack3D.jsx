import React, { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, ContactShadows, Decal } from '@react-three/drei';
import * as THREE from 'three';
import { renderToString } from 'react-dom/server';
import { 
  SiLinux, SiGnubash, SiWireshark, SiSplunk, SiCisco,
  SiPython, SiJavascript, SiTypescript, SiHtml5, 
  SiNumpy, SiPandas, SiScikitlearn, SiScipy, SiPytorch, SiTensorflow,
  SiNodedotjs, SiReact, SiFastapi, SiNextdotjs, SiSvelte,
  SiMysql, SiPostgresql, SiMongodb, SiDatabricks, 
  SiGooglecloud, SiDocker, SiGit, SiGithub, SiVercel, SiMeta,
  SiCanva, SiNotion, SiPinterest, SiDribbble, SiFreelancer
} from 'react-icons/si';
import { 
  FaAws, FaTerminal, FaCss3Alt, FaDatabase, FaChartBar, FaWindows, FaCode
} from 'react-icons/fa';

// Array mapped exactly to the user's provided tech stack categories
const TECHS = [
  // Cybersecurity & Networking
  { name: 'Linux', color: '#FCC624', Icon: SiLinux },
  { name: 'Bash', color: '#4EAA25', Icon: SiGnubash },
  { name: 'PowerShell', color: '#5391FE', Icon: FaTerminal },
  { name: 'Wireshark', color: '#1679A7', Icon: SiWireshark },
  { name: 'Splunk', color: '#000000', Icon: SiSplunk },
  { name: 'Cisco', color: '#1BA0D7', Icon: SiCisco },
  
  // Languages & Libraries
  { name: 'Python', color: '#3776AB', Icon: SiPython },
  { name: 'JS', color: '#F7DF1E', Icon: SiJavascript },
  { name: 'TS', color: '#3178C6', Icon: SiTypescript },
  { name: 'HTML5', color: '#E34F26', Icon: SiHtml5 },
  { name: 'CSS3', color: '#1572B6', Icon: FaCss3Alt },
  { name: 'NumPy', color: '#013243', Icon: SiNumpy },
  { name: 'Pandas', color: '#150458', Icon: SiPandas },
  { name: 'Scikit', color: '#F7931E', Icon: SiScikitlearn },
  { name: 'SciPy', color: '#8CAAAB', Icon: SiScipy },
  { name: 'PyTorch', color: '#EE4C2C', Icon: SiPytorch },
  { name: 'TensorFlow', color: '#FF6F00', Icon: SiTensorflow },

  // Frameworks & Runtime
  { name: 'Node', color: '#339933', Icon: SiNodedotjs },
  { name: 'React', color: '#61DAFB', Icon: SiReact },
  { name: 'FastAPI', color: '#009688', Icon: SiFastapi },
  { name: 'Next', color: '#000000', Icon: SiNextdotjs },
  { name: 'Svelte', color: '#FF3E00', Icon: SiSvelte },

  // Data Science & Analysis
  { name: 'MySQL', color: '#4479A1', Icon: SiMysql },
  { name: 'Postgres', color: '#4169E1', Icon: SiPostgresql },
  { name: 'MongoDB', color: '#47A248', Icon: SiMongodb },
  { name: 'Databricks', color: '#FF3621', Icon: SiDatabricks },
  { name: 'Oracle', color: '#F00000', Icon: FaDatabase },
  { name: 'PowerBI', color: '#F2C811', Icon: FaChartBar },

  // Cloud & DevOps
  { name: 'AWS', color: '#232F3E', Icon: FaAws },
  { name: 'Azure', color: '#0089D6', Icon: FaWindows },
  { name: 'Google Cloud', color: '#4285F4', Icon: SiGooglecloud },
  { name: 'Docker', color: '#2496ED', Icon: SiDocker },
  { name: 'Git', color: '#F05032', Icon: SiGit },
  { name: 'GitHub', color: '#181717', Icon: SiGithub },
  { name: 'Vercel', color: '#000000', Icon: SiVercel },
  { name: 'Meta', color: '#0468FF', Icon: SiMeta },

  // Design & Productivity
  { name: 'VS Code', color: '#007ACC', Icon: FaCode },
  { name: 'Canva', color: '#00C4CC', Icon: SiCanva },
  { name: 'Notion', color: '#000000', Icon: SiNotion },
  { name: 'Pinterest', color: '#BD081C', Icon: SiPinterest },
  { name: 'Dribbble', color: '#EA4C89', Icon: SiDribbble },
  { name: 'Freelancer', color: '#29B2FE', Icon: SiFreelancer }
];

/**
 * Creates a valid Decal Texture from React Icons safely mapped as Base64 SVGs.
 */
const getIconTexture = (IconComponent, color) => {
  try {
    const rawSvg = renderToString(<IconComponent size={256} color={color} style={{color: color}} />);
    let svgString = rawSvg.replace(/currentColor/g, color);
    if (!svgString.includes('xmlns="http://www.w3.org/2000/svg"')) {
      svgString = svgString.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    const b64 = btoa(unescape(encodeURIComponent(svgString)));
    const src = `data:image/svg+xml;base64,${b64}`;
    const tex = new THREE.TextureLoader().load(src);
    tex.anisotropy = 16;
    return tex;
  } catch (error) {
    console.error("SVG Texture error", error);
    return new THREE.Texture();
  }
};

function Ball({ tech, bData, meshRef }) {
  const decalTex = useMemo(() => getIconTexture(tech.Icon, tech.color), [tech]);

  return (
    <mesh ref={meshRef} castShadow receiveShadow>
      <sphereGeometry args={[bData.r, 32, 32]} />
      <meshStandardMaterial 
        color="#ffffff"
        roughness={0.25} 
        metalness={0.05}
        envMapIntensity={1.5}
        clearcoat={0.8}
        clearcoatRoughness={0.2}
      />
      
      {/* Front Side Printed Decal */}
      <Decal 
        position={[0, 0, bData.r]} 
        rotation={[0, 0, 0]} 
        scale={[bData.r * 1.5, bData.r * 1.5, bData.r * 1.5]} 
        map={decalTex} 
        depthTest={true}
      />
      
      {/* Back Side Printed Decal */}
      <Decal 
        position={[0, 0, -bData.r]} 
        rotation={[0, Math.PI, 0]} 
        scale={[bData.r * 1.5, bData.r * 1.5, bData.r * 1.5]} 
        map={decalTex} 
        depthTest={true}
      />
    </mesh>
  );
}

function PhysicsBalls() {
  const { viewport, mouse } = useThree();
  const ballsRef = useRef([]);

  const state = useMemo(() => {
    return TECHS.map((t) => {
      // Smoother, LARGER ping-pong ball size 
      const r = 0.75 + Math.random() * 0.4; 
      
      // Spawn them tightly near the exact center below the text
      const spread = 0.05;
      const x = (Math.random() - 0.5) * spread;
      const y = (Math.random() - 0.5) * spread - 1.0;
      const z = (Math.random() - 0.5) * spread;
      
      return {
        ...t, r, x, y, z, 
        vx: 0, vy: 0, vz: 0
      };
    });
  }, []);

  useFrame((stateObj) => {
    const time = stateObj.clock.getElapsedTime();
    const mx = mouse.x * (viewport.width / 2);
    const my = mouse.y * (viewport.height / 2);

    state.forEach((b, i) => {
      // 1. Elliptical Gravity
      // Weaker pull means the cluster is more loosely packed!
      const gravX = time < 1.0 ? 0.0 : 0.0006; 
      const gravY = time < 1.0 ? 0.0 : 0.004;
      const gravZ = time < 1.0 ? 0.0 : 0.004;
      
      // Target resting location is shifted slightly down, but well within camera view!
      const targetY = -1.0;
      
      b.vx += (0 - b.x) * gravX;
      b.vy += (targetY - b.y) * gravY;
      b.vz += (0 - b.z) * gravZ;

      // 2. Slow Churning/Orbiting
      // Causes the entire ellipse to slowly rotate around the Y-axis so balls in the back come to the front!
      if (time > 1.5) {
        const orbitSpeed = 0.0015;
        b.vx += b.z * orbitSpeed;
        b.vz -= b.x * orbitSpeed;
        
        // Gentle independent vertical drifting
        b.vy += Math.sin(time * 0.5 + i) * 0.001;
      }

      // 3. Dynamic Mouse Interaction
      const dx = b.x - mx;
      const dy = b.y - my;
      const dist2d = Math.sqrt(dx * dx + dy * dy);
      
      // Highly sensitive interaction radius, strong enough to spread them across the screen vividly!
      if (dist2d < 6.5 && b.z > -2) {
        const force = (6.5 - dist2d) / 6.5 * 0.045; 
        b.vx += (dx / dist2d) * force;
        b.vy += (dy / dist2d) * force;
        b.vz -= force * 0.6;
      }

      // 3. Balanced Friction (Allows smooth gliding without violent bouncing)
      b.vx *= 0.95;
      b.vy *= 0.95;
      b.vz *= 0.95;

      // Smooth Collisions
      state.forEach(o => {
        if (o === b) return;
        const cdx = b.x - o.x;
        const cdy = b.y - o.y;
        const cdz = b.z - o.z;
        const cdist = Math.sqrt(cdx * cdx + cdy * cdy + cdz * cdz);
        // Added padding ensures the cluster remains loosely packed!
        const minDist = b.r + o.r + 0.15;
        
        if (cdist < minDist && cdist > 0) {
          const nx = cdx / cdist;
          const ny = cdy / cdist;
          const nz = cdz / cdist;
          
          // Separate them strictly
          const overlap = (minDist - cdist) / 2;
          b.x += nx * overlap;
          b.y += ny * overlap;
          b.z += nz * overlap;
          o.x -= nx * overlap;
          o.y -= ny * overlap;
          o.z -= nz * overlap;
          
          // Elastic momentum transfer for smooth interactions
          const rv = (b.vx - o.vx) * nx + (b.vy - o.vy) * ny + (b.vz - o.vz) * nz;
          if (rv < 0) {
             const restitution = 0.8;
             b.vx -= rv * nx * restitution;
             b.vy -= rv * ny * restitution;
             b.vz -= rv * nz * restitution;
             o.vx += rv * nx * restitution;
             o.vy += rv * ny * restitution;
             o.vz += rv * nz * restitution;
          }
        }
      });

      // Update actual coordinates
      b.x += b.vx;
      b.y += b.vy;
      b.z += b.vz;

      // Limits for Z bounds to keep them visible
      if (b.z < -2) { b.z = -2; b.vz *= -0.5; }
      if (b.z > 2) { b.z = 2; b.vz *= -0.5; }

      // Smooth rotation dampening to keep logos mostly visible
      const mesh = ballsRef.current[i];
      if (mesh) {
        mesh.position.set(b.x, b.y, b.z);
        // Tilt them based on velocity naturally
        mesh.rotation.y += b.vx * 0.3;
        mesh.rotation.x -= b.vy * 0.3;
        // Dampen rotation to face center gradually (stops wild spinning)
        mesh.rotation.x += (0 - mesh.rotation.x) * 0.05;
        mesh.rotation.y += (0 - mesh.rotation.y) * 0.05;
      }
    });
  });

  return (
    <group>
      {state.map((b, i) => (
        <Ball 
          key={i} 
          tech={TECHS[i]} 
          bData={b} 
          meshRef={el => ballsRef.current[i] = el} 
        />
      ))}
    </group>
  );
}

export default function TechStack3D() {
  return (
    <div style={{ 
      width: '100%', 
      height: '100vh', 
      position: 'relative', 
      zIndex: 2, 
      display: 'flex', 
      justifyContent: 'center',
      filter: 'drop-shadow(0px 20px 20px rgba(0,0,0,0.8))'
    }}>
      <Canvas camera={{ position: [0, 0, 18], fov: 40 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={1.5} color={0xffffff} />
        <directionalLight position={[10, 10, 10]} intensity={2.0} castShadow />
        <directionalLight position={[-10, 5, -5]} intensity={1.5} color={0xd0d0ff} />
        
        <Environment preset="city" />
        
        <PhysicsBalls />
        
        <ContactShadows 
          position={[0, -5.5, 0]} 
          opacity={0.4} 
          scale={30} 
          blur={3} 
          far={10} 
        />
      </Canvas>
    </div>
  );
}
