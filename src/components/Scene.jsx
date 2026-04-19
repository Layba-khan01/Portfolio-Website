import { useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useScroll, Text, Float } from '@react-three/drei';
import * as THREE from 'three';
import CharacterProxy from './CharacterProxy';
import gsap from 'gsap';

export default function Scene() {
  const scroll = useScroll();
  const characterRef = useRef();
  
  // Custom props to animate via GSAP
  const animState = useRef({
    charX: 0,
    charY: 0,
    charZ: 0,
    charRotY: 0,
    camX: 0,
    camY: 1.5,
    camZ: 5,
  });

  useLayoutEffect(() => {
    // We create a timeline that is synced to scroll! GSAP works well standalone too, but with Drei ScrollControls, it's easier to just map scroll.offset directly, or use GSAP timeline and scrub it manually.
    // Drei's useScroll allows us to check ranges easily.
  }, []);

  useFrame((state) => {
    const r1 = scroll.range(0, 1/7); // Hero to About
    const r2 = scroll.range(1/7, 1/7); // About
    const r3 = scroll.range(2/7, 1/7); // Work (desk)
    const r4 = scroll.range(3/7, 1/7); // Projects 
    const r5 = scroll.range(4/7, 1/7); // Skills
    const r6 = scroll.range(5/7, 1/7); // GitHub
    const r7 = scroll.range(6/7, 1/7); // Contact

    const offset = scroll.offset;

    // Default target states
    let targetX = 0;
    let targetY = -0.5;
    let targetZ = 0;
    let targetRotY = 0;

    let camTargetX = 0;
    let camTargetY = 1.5;
    let camTargetZ = 5;

    // 1. Hero
    if (offset < 1/7) {
      targetX = 0;
      targetY = -0.5;
      targetZ = 1;
      // Head tracks mouse inside CharacterProxy
    } 
    // 2. About (moves left)
    else if (offset >= 1/7 && offset < 2/7) {
      targetX = -1.5;
      targetY = -0.5;
      targetZ = 0;
      targetRotY = Math.PI / 4;
    }
    // 3. Work (Center, sitting at desk)
    else if (offset >= 2/7 && offset < 3/7) {
      targetX = 0;
      targetY = -1; // Lower because sitting
      targetZ = -1;
      targetRotY = 0;
    }
    // 4. Projects (Walks away)
    else if (offset >= 3/7 && offset < 4/7) {
      targetX = 3;
      targetY = -0.5;
      targetZ = -3;
      targetRotY = Math.PI / 2;
    }
    // 5. Skills (Ping Pong balls, character can stay back)
    else if (offset >= 4/7 && offset < 5/7) {
      targetX = 3;
      targetY = -0.5;
      targetZ = -3;
      targetRotY = Math.PI / 2;
    }
    // 6. GitHub (Super focused tight shot left)
    else if (offset >= 5/7 && offset < 6/7) {
      targetX = -1;
      targetY = -1;
      targetZ = 2; // closer to camera
      targetRotY = Math.PI / 4; // Looking right towards screen
      
      camTargetX = -1;
      camTargetY = 0;
      camTargetZ = 3; // Tight shot
    }
    // 7. Contact (Center, waves)
    else {
      targetX = 0;
      targetY = -0.5;
      targetZ = 1;
      targetRotY = 0;
    }

    // Interpolate values
    if (characterRef.current) {
      characterRef.current.position.x = THREE.MathUtils.lerp(characterRef.current.position.x, targetX, 0.05);
      characterRef.current.position.y = THREE.MathUtils.lerp(characterRef.current.position.y, targetY, 0.05);
      characterRef.current.position.z = THREE.MathUtils.lerp(characterRef.current.position.z, targetZ, 0.05);
      characterRef.current.rotation.y = THREE.MathUtils.lerp(characterRef.current.rotation.y, targetRotY, 0.05);
    }
    
    // Move Camera
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, camTargetX, 0.05);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, camTargetY, 0.05);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, camTargetZ, 0.05);
  });

  return (
    <group>
      {/* Name Text behind character for Hero Section */}
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5} position={[0, 1.5, -2]}>
        <Text
          font="https://fonts.gstatic.com/s/syne/v22/8vIL7w4avzrsh7N63g.woff"
          fontSize={1.5}
          color="#1a1a1a"
          anchorX="center"
          anchorY="middle"
          characters="LAYBAKHAN"
        >
          LAYBA KHAN
        </Text>
      </Float>

      {/* Main Character via Proxy */}
      <group ref={characterRef} position={[0, -0.5, 1]}>
        <CharacterProxy />
      </group>

      {/* Desk Prop (Visible mostly in Work section) */}
      {/* We can manage item visibility based on scroll easily via scale interpolations */}
      <DeskModel scroll={scroll} />
      
      {/* Skill Balls */}
      <SkillsCluster scroll={scroll} />
    </group>
  );
}

// Simple Desk representation for Work scene
function DeskModel({ scroll }) {
  const deskRef = useRef();
  useFrame(() => {
    // Only show around 2/7 to 3/7
    const offset = scroll.offset;
    const isVisible = offset > 0.20 && offset < 0.45;
    const targetScale = isVisible ? 1 : 0;
    if (deskRef.current) {
      deskRef.current.scale.setScalar(THREE.MathUtils.lerp(deskRef.current.scale.x, targetScale, 0.1));
    }
  });

  return (
    <group ref={deskRef} position={[0, -1.2, -0.5]} scale={0}>
      <mesh castShadow receiveShadow position={[0, 0, 0]}>
        <boxGeometry args={[2, 0.1, 1]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      {/* Legs */}
      <mesh position={[-0.9, -0.5, -0.4]}><boxGeometry args={[0.05, 1, 0.05]}/><meshStandardMaterial color="#111"/></mesh>
      <mesh position={[0.9, -0.5, -0.4]}><boxGeometry args={[0.05, 1, 0.05]}/><meshStandardMaterial color="#111"/></mesh>
      <mesh position={[-0.9, -0.5, 0.4]}><boxGeometry args={[0.05, 1, 0.05]}/><meshStandardMaterial color="#111"/></mesh>
      <mesh position={[0.9, -0.5, 0.4]}><boxGeometry args={[0.05, 1, 0.05]}/><meshStandardMaterial color="#111"/></mesh>
      
      {/* Laptop */}
      <group position={[0, 0.05, 0]}>
        <mesh position={[0, 0.02, 0.2]}><boxGeometry args={[0.6, 0.02, 0.4]}/><meshStandardMaterial color="#555"/></mesh>
        <mesh position={[0, 0.2, 0]} rotation={[0.3, 0, 0]}><boxGeometry args={[0.6, 0.4, 0.02]}/><meshStandardMaterial color="#777"/></mesh>
        {/* Screen Glow */}
        <pointLight position={[0, 0.2, 0.2]} intensity={2} color="#00f2fe" distance={1.5} />
      </group>
    </group>
  );
}

function SkillsCluster({ scroll }) {
  const groupRef = useRef();
  
  useFrame((state) => {
    const offset = scroll.offset;
    // Show only around skills section 4/7
    const isVisible = offset > 0.5 && offset < 0.65;
    const targetScale = isVisible ? 1 : 0;
    
    if (groupRef.current) {
      groupRef.current.scale.setScalar(THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.1));
      if (isVisible) {
         // Subtle floating
         const t = state.clock.getElapsedTime();
         groupRef.current.position.y = Math.sin(t) * 0.1;
         
         // Move inversely with cursor for a parallax / magnetic effect
         const mouseX = state.pointer.x;
         const mouseY = state.pointer.y;
         groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, mouseX * 0.5, 0.1);
         groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, (mouseY * 0.5) + Math.sin(t) * 0.1, 0.1);
      }
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]} scale={0}>
      <mesh position={[-1, 1, -1]}><sphereGeometry args={[0.2, 32, 32]}/><meshStandardMaterial color="#fff" roughness={0.1}/></mesh>
      <mesh position={[1, 0.5, -1]}><sphereGeometry args={[0.3, 32, 32]}/><meshStandardMaterial color="#f0f0f0" roughness={0.05}/></mesh>
      <mesh position={[0, 1.5, -2]}><sphereGeometry args={[0.25, 32, 32]}/><meshStandardMaterial color="#fafafa" roughness={0.2}/></mesh>
      <mesh position={[-0.5, 0, -1.5]}><sphereGeometry args={[0.15, 32, 32]}/><meshStandardMaterial color="#fff" roughness={0.1}/></mesh>
      {/* Ambient pinkish light on balls */}
      <pointLight position={[0, 1, -1]} intensity={1} color="#ff758c" distance={3} />
    </group>
  );
}
