import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, ContactShadows, Decal } from '@react-three/drei';
import * as THREE from 'three';
import { renderToString } from 'react-dom/server';
import { 
  SiReact, SiNodedotjs, SiTypescript, SiPython, SiThreedotjs, 
  SiNextdotjs, SiMongodb, SiDocker,
  SiFigma, SiGit, SiRust, SiGraphql, SiRedis, SiPostgresql, SiTailwindcss 
} from 'react-icons/si';
import { FaAws } from 'react-icons/fa';

const TECHS = [
  { name: 'React', color: '#61DAFB', Icon: SiReact },
  { name: 'Node.js', color: '#68A063', Icon: SiNodedotjs },
  { name: 'TypeScript', color: '#3178C6', Icon: SiTypescript },
  { name: 'Python', color: '#3572A5', Icon: SiPython },
  { name: 'Three.js', color: '#000000', Icon: SiThreedotjs },
  { name: 'Next.js', color: '#000000', Icon: SiNextdotjs },
  { name: 'MongoDB', color: '#47A248', Icon: SiMongodb },
  { name: 'Docker', color: '#2496ED', Icon: SiDocker },
  { name: 'AWS', color: '#FF9900', Icon: FaAws },
  { name: 'Figma', color: '#F24E1E', Icon: SiFigma },
  { name: 'Git', color: '#F05032', Icon: SiGit },
  { name: 'Rust', color: '#DEA584', Icon: SiRust },
  { name: 'GraphQL', color: '#E10098', Icon: SiGraphql },
  { name: 'Redis', color: '#DC382D', Icon: SiRedis },
  { name: 'PostgreSQL', color: '#336791', Icon: SiPostgresql },
  { name: 'Tailwind', color: '#38BDF8', Icon: SiTailwindcss },
];

/**
 * Renders a React Icon to an SVG string, cleanly converting it to a Base64-encoded
 * Texture so it can be strictly mapped as a Decal (looks exactly like printed ink).
 */
const getIconTexture = (IconComponent, color) => {
  try {
    const rawSvg = renderToString(<IconComponent size={256} color={color} style={{color: color}} />);
    let svgString = rawSvg.replace(/currentColor/g, color);
    
    // Ensure XML info is present
    if (!svgString.includes('xmlns="http://www.w3.org/2000/svg"')) {
      svgString = svgString.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    
    // Create bulletproof base64 DataURI for TextureLoader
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
        color="#f0f0f0"
        roughness={0.2} 
        metalness={0.02}
        envMapIntensity={2.0}
        clearcoat={1.0}
        clearcoatRoughness={0.15}
      />
      
      {/* Decal on the front side */}
      <Decal 
        position={[0, 0, bData.r]} 
        rotation={[0, 0, 0]} 
        scale={[bData.r * 1.4, bData.r * 1.4, bData.r * 1.4]} 
        map={decalTex} 
        depthTest={true}
      />
      
      {/* Decal on the back side (rotated 180 deg) */}
      <Decal 
        position={[0, 0, -bData.r]} 
        rotation={[0, Math.PI, 0]} 
        scale={[bData.r * 1.4, bData.r * 1.4, bData.r * 1.4]} 
        map={decalTex} 
        depthTest={true}
      />
    </mesh>
  );
}

function PhysicsBalls() {
  const { viewport, mouse } = useThree();
  const ballsRef = useRef([]);

  // Generate initial compact physics state
  const state = useMemo(() => {
    return TECHS.map((t) => {
      // random ping pong sizes
      const r = 0.5 + Math.random() * 0.4;
      
      // Extremely compact initial positions around 0,0,0
      const spread = 0.01;
      const x = (Math.random() - 0.5) * spread;
      const y = (Math.random() - 0.5) * spread;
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
      // 1. Central Gravity vs Spread 
      // Initially let gravity be 0 or small so they blast outwards from collision.
      // After spreading, re-apply gravitational pull to hold them together compactly.
      const gravitateForce = time < 1.0 ? 0.0 : 0.012; 
      
      b.vx += (0 - b.x) * gravitateForce;
      b.vy += (0 - b.y) * gravitateForce;
      b.vz += (0 - b.z) * gravitateForce;

      // 2. Mouse Interaction
      const dx = b.x - mx;
      const dy = b.y - my;
      const dist2d = Math.sqrt(dx * dx + dy * dy);
      
      // Allow mouse to plunge into the cluster and shove them
      if (dist2d < 3.5 && b.z > -2) {
        const force = (3.5 - dist2d) / 3.5 * 0.06;
        b.vx += (dx / dist2d) * force;
        b.vy += (dy / dist2d) * force;
      }

      // 3. Friction
      b.vx *= 0.92;
      b.vy *= 0.92;
      b.vz *= 0.92;

      // 4. Collision resolution
      state.forEach(o => {
        if (o === b) return;
        const cdx = b.x - o.x;
        const cdy = b.y - o.y;
        const cdz = b.z - o.z;
        const cdist = Math.sqrt(cdx * cdx + cdy * cdy + cdz * cdz);
        const minDist = b.r + o.r;
        
        if (cdist < minDist && cdist > 0) {
          const nx = cdx / cdist;
          const ny = cdy / cdist;
          const nz = cdz / cdist;
          
          // Physically shove them apart
          const overlap = (minDist - cdist) / 2;
          b.x += nx * overlap;
          b.y += ny * overlap;
          b.z += nz * overlap;
          o.x -= nx * overlap;
          o.y -= ny * overlap;
          o.z -= nz * overlap;
          
          // Momentum dampening
          const rv = (b.vx - o.vx) * nx + (b.vy - o.vy) * ny + (b.vz - o.vz) * nz;
          if (rv < 0) {
             b.vx -= rv * nx * 1.5;
             b.vy -= rv * ny * 1.5;
             b.vz -= rv * nz * 1.5;
             o.vx += rv * nx * 1.5;
             o.vy += rv * ny * 1.5;
             o.vz += rv * nz * 1.5;
          }
        }
      });

      // Maintain a little jitter so the cluster feels alive
      if (time > 2.0 && Math.random() < 0.05) {
         b.vx += (Math.random() - 0.5) * 0.04;
         b.vy += (Math.random() - 0.5) * 0.04;
         b.vz += (Math.random() - 0.5) * 0.04;
      }

      b.x += b.vx;
      b.y += b.vy;
      b.z += b.vz;

      // Ensure they don't break too far out of z bounds during cluster burst
      if (b.z < -4) { b.z = -4; b.vz *= -0.5; }
      if (b.z > 2) { b.z = 2; b.vz *= -0.5; }

      // Apply positions and rotation to Mesh
      const mesh = ballsRef.current[i];
      if (mesh) {
        mesh.position.set(b.x, b.y, b.z);
        // Spin physically naturally! Since they have 2 decals (front & back), spinning is fine.
        mesh.rotation.y += b.vx * 0.2;
        mesh.rotation.x -= b.vy * 0.2;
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
    <div style={{ width: '100%', height: '700px', margin: '0 auto', display: 'flex', justifyContent: 'center' }}>
      <Canvas camera={{ position: [0, 0, 15], fov: 45 }} gl={{ antialias: true }}>
        <ambientLight intensity={1.5} color={0xffffff} />
        <directionalLight position={[10, 10, 10]} intensity={2.0} castShadow />
        <directionalLight position={[-10, 5, -5]} intensity={1.0} color={0xd0d0ff} />
        
        <Environment preset="city" />
        
        <PhysicsBalls />
        
        <ContactShadows 
          position={[0, -5, 0]} 
          opacity={0.5} 
          scale={25} 
          blur={2.5} 
          far={10} 
        />
      </Canvas>
    </div>
  );
}
