import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, ContactShadows, Decal } from '@react-three/drei';
import * as THREE from 'three';
const LOGO_FILES = [
  'AWS DymanoDB.svg',
  'AWS.svg',
  'Azure.svg',
  'Bash.svg',
  'Canva.svg',
  'Cisco.svg',
  'CSS3.svg',
  'Docker.svg',
  'Dribbble.svg',
  'GCP.svg',
  'Git.svg',
  'GitHub.svg',
  'HTML5.svg',
  'Javascript.svg',
  'Latex.svg',
  'Linux.svg',
  'Matplotlib.svg',
  'Meta.svg',
  'MongoDB.svg',
  'MySQL.svg',
  'Next.js.svg',
  'Node.js.svg',
  'Notion.svg',
  'Numpy.svg',
  'OpenCV.svg',
  'Oracle.svg',
  'Pandas.svg',
  'Pinterest.svg',
  'PostgresSQL.svg',
  'Power BI.svg',
  'Powershell.svg',
  'Python.svg',
  'PyTorch.svg',
  'React.svg',
  'Scipy.svg',
  'Splunk.svg',
  'TensorFlow.svg',
  'Typescript.svg',
  'Vercel.svg',
  'Visual Studio Code (VS Code).svg',
  'Vite.js.svg',
  'web3js.svg',
  'Wireshark.svg'
];

const logoModules = import.meta.glob('../assets/Logos/*.svg', {
  eager: true,
  import: 'default'
});

const techNameFromFile = (fileName) =>
  fileName
    .replace(/\.svg$/i, '')
    .replace(/\s*\(VS Code\)/i, '')
    .replace(/\bDymanoDB\b/i, 'DynamoDB');

// Uses the exact SVG logos uploaded by the user.
const TECHS = LOGO_FILES.map((fileName) => ({
  name: techNameFromFile(fileName),
  logoUrl: logoModules[`../assets/Logos/${fileName}`]
})).filter((tech) => tech.logoUrl);

const textureLoader = new THREE.TextureLoader();

/**
 * Loads the exact SVG logo as a decal texture without recoloring.
 */
const getLogoTexture = (logoUrl) => {
  try {
    const tex = textureLoader.load(logoUrl);
    tex.anisotropy = 16;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  } catch (error) {
    console.error('SVG texture load error', error);
    return new THREE.Texture();
  }
};

function Ball({ tech, bData, meshRef }) {
  const decalTex = useMemo(() => getLogoTexture(tech.logoUrl), [tech.logoUrl]);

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
