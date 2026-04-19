import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useScroll } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';

export default function CharacterProxy(props) {
  const group = useRef();
  const headRef = useRef();
  const hairLeftRef = useRef();
  const hairRightRef = useRef();
  const scroll = useScroll();

  // Character Traits Mapping
  const skinMaterial = new THREE.MeshStandardMaterial({ 
    color: '#C8855A', 
    metalness: 0.2, 
    roughness: 0.4 
  });
  
  const hairMaterial = new THREE.MeshStandardMaterial({ 
    color: '#0f0806',
    roughness: 0.8
  });

  const topMaterial = new THREE.MeshStandardMaterial({
    color: '#0e0e0e',
    roughness: 0.6
  });

  useFrame((state) => {
    // Basic Breathing Animation
    const t = state.clock.getElapsedTime();
    if (group.current) {
      // Gentle sway
      group.current.position.y = Math.sin(t * 2) * 0.05 + props.position[1];
    }

    // Hair swaying
    if (hairLeftRef.current && hairRightRef.current) {
      hairLeftRef.current.rotation.z = Math.sin(t * 3) * 0.05 + 0.2;
      hairRightRef.current.rotation.z = Math.sin(t * 3 + 1) * -0.05 - 0.2;
    }

    // Head turning to cursor (Hero Section only - simplified for proxy)
    // We can fade this effect based on scroll position later
    if (headRef.current) {
      const mouseX = (state.pointer.x * Math.PI) / 4;
      const mouseY = (state.pointer.y * Math.PI) / 4;
      
      // Smooth interpolation for head rotation
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, mouseX, 0.1);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, -mouseY, 0.1);
    }
  });

  return (
    <group ref={group} {...props} dispose={null}>
      {/* Tapered Torso */}
      <mesh position={[0, -1, 0]} material={topMaterial} castShadow receiveShadow>
        <cylinderGeometry args={[0.35, 0.25, 1.2, 32]} />
      </mesh>
      
      {/* Shoulders (softer curves) */}
      <mesh position={[0, -0.4, 0]} material={topMaterial} castShadow receiveShadow>
        <capsuleGeometry args={[0.3, 0.5, 4, 16]} />
        <meshStandardMaterial color="#0e0e0e" />
      </mesh>

      {/* Head Group */}
      <group ref={headRef} position={[0, 0.4, 0]}>
        {/* Neck */}
        <mesh position={[0, -0.6, 0]} material={skinMaterial} castShadow receiveShadow>
          <cylinderGeometry args={[0.1, 0.12, 0.4, 16]} />
        </mesh>

        {/* Head Base */}
        <mesh position={[0, -0.1, 0]} material={skinMaterial} castShadow receiveShadow>
          <sphereGeometry args={[0.3, 32, 32]} />
        </mesh>

        {/* Eyes */}
        <mesh position={[-0.1, -0.05, 0.26]}>
          <sphereGeometry args={[0.04, 16, 16]} />
          <meshStandardMaterial color="#111" />
        </mesh>
        <mesh position={[0.1, -0.05, 0.26]}>
          <sphereGeometry args={[0.04, 16, 16]} />
          <meshStandardMaterial color="#111" />
        </mesh>
        {/* Irises */}
        <mesh position={[-0.1, -0.05, 0.29]}>
          <sphereGeometry args={[0.015, 16, 16]} />
          <meshStandardMaterial color="#4a2800" />
        </mesh>
        <mesh position={[0.1, -0.05, 0.29]}>
          <sphereGeometry args={[0.015, 16, 16]} />
          <meshStandardMaterial color="#4a2800" />
        </mesh>
        
        {/* Lips (mauve-rose) */}
        <mesh position={[0, -0.2, 0.27]}>
          <capsuleGeometry args={[0.02, 0.08, 4, 8]} />
          <meshStandardMaterial color="#8B3252" />
          <mesh rotation={[0, 0, Math.PI/2]} />
        </mesh>

        {/* Hair - Back volume */}
        <mesh position={[0, 0, -0.1]} material={hairMaterial} castShadow receiveShadow>
          <sphereGeometry args={[0.32, 32, 32]} />
        </mesh>
        <mesh position={[0, -0.5, -0.15]} material={hairMaterial} castShadow receiveShadow>
          <cylinderGeometry args={[0.25, 0.3, 1, 16]} />
        </mesh>

        {/* Hair - Side Strands */}
        <mesh ref={hairLeftRef} position={[-0.3, -0.3, 0.1]} material={hairMaterial} castShadow receiveShadow>
          <cylinderGeometry args={[0.05, 0.02, 0.8, 8]} />
        </mesh>
        <mesh ref={hairRightRef} position={[0.3, -0.3, 0.1]} material={hairMaterial} castShadow receiveShadow>
          <cylinderGeometry args={[0.05, 0.02, 0.8, 8]} />
        </mesh>
      </group>
    </group>
  );
}
