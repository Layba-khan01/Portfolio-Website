import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { 
  SiReact, SiNodedotjs, SiTypescript, SiPython, SiThreedotjs, 
  SiNextdotjs, SiMongodb, SiDocker, 
  SiFigma, SiGit, SiRust, SiGraphql, SiRedis, SiPostgresql, SiTailwindcss 
} from 'react-icons/si';
import { FaAws } from 'react-icons/fa';

// Icons mapped from react-icons/si and fa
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

function PhysicsBalls() {
  const { viewport, mouse } = useThree();
  const ballsRef = useRef([]);

  // Generate physics state
  const state = useMemo(() => {
    return TECHS.map((t) => {
      // Screen limits based on viewport. Random radius relative to viewport
      const r = 0.5 + Math.random() * 0.4;
      const x = (Math.random() - 0.5) * (viewport.width - r * 2);
      const y = (Math.random() - 0.5) * (viewport.height - r * 2);
      return {
        ...t, 
        r, x, y, 
        vx: (Math.random() - 0.5) * 0.1, 
        vy: (Math.random() - 0.5) * 0.1
      };
    });
  }, [viewport.width, viewport.height]);

  useFrame(() => {
    // Convert normalized mouse to world units
    const mx = mouse.x * (viewport.width / 2);
    const my = mouse.y * (viewport.height / 2);
    // Add offset because physics bounding box may vary, though mouse is relatively accurate.
    
    // Bounds
    const W = viewport.width / 2;
    const H = viewport.height / 2;

    state.forEach((b, i) => {
      // Repel from mouse
      const dx = b.x - mx;
      const dy = b.y - my;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 3.0 && dist > 0) {
        const force = (3.0 - dist) / 3.0 * 0.05;
        b.vx += (dx / dist) * force;
        b.vy += (dy / dist) * force;
      }

      // Drag
      b.vx *= 0.98;
      b.vy *= 0.98;

      // Speed limits
      const sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
      if (sp > 0.3) {
        b.vx *= 0.3 / sp;
        b.vy *= 0.3 / sp;
      }
      // Minimum wander movement
      if (sp < 0.01) {
        b.vx += (Math.random() - 0.5) * 0.01;
        b.vy += (Math.random() - 0.5) * 0.01;
      }

      b.x += b.vx;
      b.y += b.vy;

      // Wall collisions
      if (b.x - b.r < -W) { b.x = -W + b.r; b.vx *= -0.8; }
      if (b.x + b.r > W) { b.x = W - b.r; b.vx *= -0.8; }
      if (b.y - b.r < -H) { b.y = -H + b.r; b.vy *= -0.8; }
      if (b.y + b.r > H) { b.y = H - b.r; b.vy *= -0.8; }

      // Sphere-to-sphere collisions
      state.forEach(o => {
        if (o === b) return;
        const cdx = b.x - o.x;
        const cdy = b.y - o.y;
        const cdist = Math.sqrt(cdx * cdx + cdy * cdy);
        if (cdist < b.r + o.r && cdist > 0) {
          const nx = cdx / cdist;
          const ny = cdy / cdist;
          const overlap = (b.r + o.r - cdist) / 2;
          b.x += nx * overlap;
          b.y += ny * overlap;
          o.x -= nx * overlap;
          o.y -= ny * overlap;
          
          const rv = (b.vx - o.vx) * nx + (b.vy - o.vy) * ny;
          if (rv < 0) {
             b.vx -= rv * nx;
             b.vy -= rv * ny;
             o.vx += rv * nx;
             o.vy += rv * ny;
          }
        }
      });

      // Apply coordinates safely to mesh
      const mesh = ballsRef.current[i];
      if (mesh) {
        mesh.position.set(b.x, b.y, 0);
        // Slightly rotate based on velocity
        mesh.rotation.y += b.vx * 0.2;
        mesh.rotation.x -= b.vy * 0.2;
      }
    });
  });

  return (
    <group>
      {state.map((b, i) => {
        const Icon = b.Icon;
        return (
          <mesh key={i} ref={el => ballsRef.current[i] = el} castShadow receiveShadow>
            <sphereGeometry args={[b.r, 32, 32]} />
            <meshStandardMaterial color={0xffffff} roughness={0.3} metalness={0.1} />
            <Html transform center position={[0, 0, b.r + 0.05]} occlude>
              <div style={{
                color: b.color,
                fontSize: `${b.r * 60}px`,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                background: 'rgba(255,255,255,0.05)',
                borderRadius: '50%',
                pointerEvents: 'none'
              }}>
                <Icon />
              </div>
            </Html>
            {/* Provide a label on the back or bottom? Users said "only the logo" */}
          </mesh>
        );
      })}
    </group>
  );
}

export default function TechStack3D() {
  return (
    <div style={{ width: '100%', height: '500px' }}>
      <Canvas camera={{ position: [0, 0, 10], fov: 40 }}>
        <ambientLight intensity={1.5} color={0xffffff} />
        <directionalLight position={[5, 10, 5]} intensity={2.5} castShadow />
        <directionalLight position={[-5, 5, 2]} intensity={1.0} color={0xd0d0ff} />
        <pointLight position={[0, 0, 5]} intensity={1.0} color={0xfff0ff} />
        
        <PhysicsBalls />
      </Canvas>
    </div>
  );
}
