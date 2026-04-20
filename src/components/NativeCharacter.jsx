import { useMemo, useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function NativeCharacter({ sceneType }) {
  const { group, head, lArm, rArm, hairTail } = useMemo(() => {
    function mats() {
      const S = (v) => new THREE.MeshStandardMaterial(v);
      return {
        // Fair skin as in the reference image
        skin: S({ color: 0xfce0cf, roughness: 0.4, metalness: 0.1 }),
        // Warm brown hair
        hair: S({ color: 0x5c3a21, roughness: 0.7, metalness: 0.1 }),
        // Dark grey cap
        cap: S({ color: 0x222222, roughness: 0.9, metalness: 0.1 }),
        // Black T-shirt
        top: S({ color: 0x1d1d1f, roughness: 0.8 }),
        eye: S({ color: 0xffffff }),
        iris: S({ color: 0x1a1a1a }),
        pupil: S({ color: 0x000000 }),
        lip: S({ color: 0xd98c8c, roughness: 0.5 }), // Small simple smile
        watch: S({ color: 0x444444, roughness: 0.6 }), // Watch/Wristband
        logo: S({ color: 0x888888, roughness: 0.5 }) // Gray dash logo on chest
      };
    }
    
    const m = mats();
    const g = new THREE.Group();
    const add = (mesh, x, y, z, rx, ry, rz, sx, sy, sz) => {
      if (x !== undefined) mesh.position.set(x, y, z);
      if (rx !== undefined) mesh.rotation.set(rx, ry, rz);
      if (sx !== undefined) mesh.scale.set(sx, sy, sz);
      mesh.castShadow = true;
      g.add(mesh);
      return mesh;
    };
    
    const assignPos = (mesh, x, y, z) => {
      mesh.position.set(x, y, z);
      return mesh;
    };

    // --- HEAD GROUP --- //
    // To allow the entire head assembly (cap, hair, face) to rotate together
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.45, 0); // Neck pivot point
    g.add(headGroup);

    const headMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.35, 32), m.skin);
    headMesh.position.set(0, 0.15, 0);
    // Bevel the head edges using spheres to give it that soft squarish "pop mart" chibi look
    const headTop = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), m.skin);
    headTop.position.set(0, 0.32, 0);
    const headBot = new THREE.Mesh(new THREE.SphereGeometry(0.22, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), m.skin);
    headBot.position.set(0, -0.02, 0);
    headGroup.add(headMesh, headTop, headBot);

    // --- CAP --- //
    // Cap dome
    const capDome = new THREE.Mesh(new THREE.SphereGeometry(0.25, 32, 16, 0, Math.PI * 2, 0, Math.PI / 1.8), m.cap);
    capDome.position.set(0, 0.16, 0);
    capDome.scale.set(1.0, 0.9, 1.05);
    headGroup.add(capDome);
    // Cap bill
    const capBill = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.02, 32), m.cap);
    capBill.position.set(0, 0.12, 0.12);
    capBill.scale.set(1, 1, 0.7);
    headGroup.add(capBill);

    // --- HAIR --- //
    // Side ponytail on the character's right side (viewer's left context based on image)
    const hairTail = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.06, 16, 32, Math.PI), m.hair);
    hairTail.position.set(-0.25, -0.05, -0.05); // Viewer's left
    hairTail.rotation.set(0, 0, -Math.PI / 2.5);
    hairTail.scale.set(1, 1.5, 0.5);
    headGroup.add(hairTail);
    // Hair tufts on sides
    const lSideHair = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.1), m.hair);
    lSideHair.position.set(-0.24, 0.05, 0.05); lSideHair.rotation.z = -0.2; headGroup.add(lSideHair);
    const rSideHair = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.1), m.hair);
    rSideHair.position.set(0.24, 0.05, 0.05); rSideHair.rotation.z = 0.2; headGroup.add(rSideHair);

    // --- FACE --- //
    // Large Eyes
    [-0.1, 0.1].forEach(x => {
      // Eye White
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 24, 24), m.eye);
      eye.position.set(x, 0.1, 0.22);
      eye.scale.set(1, 0.8, 0.4);
      headGroup.add(eye);
      // Iris & Pupil (Dark with highlights usually)
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 16), m.iris);
      iris.position.set(x, 0.1, 0.235);
      iris.scale.set(1, 0.8, 0.3);
      headGroup.add(iris);
      
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.015, 16, 16), m.pupil);
      pupil.position.set(x, 0.1, 0.242);
      pupil.scale.set(1, 0.8, 0.2);
      headGroup.add(pupil);
    });

    // Nose (tiny)
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), m.skin);
    nose.position.set(0, 0.04, 0.24);
    nose.scale.set(1, 0.6, 1);
    headGroup.add(nose);

    // Mouth (tiny smile)
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.005, 8, 16, Math.PI), m.lip);
    lip.position.set(0, 0.01, 0.235);
    lip.rotation.z = Math.PI; // flip to smile
    headGroup.add(lip);

    // --- UPPER BODY --- //
    // Neck
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.15, 16), m.skin), 0, 1.35, 0);

    // T-Shirt Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.4, 0.22), m.top);
    // Subdivide and smooth torso for rounded shirt look
    add(torso, 0, 1.15, 0);

    // Chest Dash Logo (Grey)
    const logo = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.01, 0.02), m.logo);
    add(logo, 0.08, 1.25, 0.115);

    // Shoulders (T-shirt sleeves)
    [-1, 1].forEach(s => {
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16, 0, Math.PI), m.top);
      sh.rotation.z = s * Math.PI / 2; 
      sh.position.set(s * 0.22, 1.3, 0); 
      g.add(sh);
      
      // Sleeve extension
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.08, 0.15, 16), m.top);
      sleeve.rotation.z = s * 0.4;
      sleeve.position.set(s * 0.27, 1.22, 0);
      g.add(sleeve);
    });

    // --- ARMS --- //
    function makeArm(side) {
      const ag = new THREE.Group();
      // Upper arm skin
      ag.add(assignPos(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.2, 12), m.skin), 0, -0.1, 0));
      // Elbow
      ag.add(assignPos(new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), m.skin), 0, -0.21, 0));
      // Lower arm skin
      ag.add(assignPos(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.2, 12), m.skin), 0, -0.32, 0));
      
      // Hands
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), m.skin);
      hand.scale.set(1, 0.8, 0.6); 
      ag.add(assignPos(hand, 0, -0.45, 0));
      
      // Wrist Accessory (Watch on left wrist - side = -1)
      if (side === -1) {
        const watch = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.03, 16), m.watch);
        // Face of watch
        const face = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.04, 0.02), m.watch);
        face.position.set(0.04, 0, 0);
        watch.add(face);
        ag.add(assignPos(watch, 0, -0.4, 0));
      } else if (side === 1) {
         // Thin black wristband on right wrist
         const band = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.041, 0.015, 16), m.cap);
         ag.add(assignPos(band, 0, -0.4, 0));
      }

      ag.position.set(side * 0.31, 1.2, 0);
      return ag;
    }
    const lArm = makeArm(-1), rArm = makeArm(1);
    g.add(lArm, rArm);

    // NOTE: Legs are actively EXCLUDED as per user instruction "wherever you are showing the lower profile... I want the upper body".

    return { group: g, head: headGroup, lArm, rArm, hairTail };
  }, []);

  const [phase, setPhase] = useState('walking');

  useEffect(() => {
    // Initial poses based on sceneType
    // All scenes will now frame ONLY the upper body. We shift the group down significantly.
    group.position.y = -0.8; // Lower the whole model so the upper body is centered

    if (sceneType === 'about') {
      group.position.set(3.5, -0.8, 0);
      group.rotation.y = -Math.PI * 0.4;
    }
    if (sceneType === 'whatido') {
      group.position.set(0, -0.8, 0.12);
      head.rotation.x = 0.18;
      lArm.position.set(-0.31, 1.2, 0.1); lArm.rotation.x = Math.PI * 0.42; lArm.rotation.z = 0.22;
      rArm.position.set(0.31, 1.2, 0.1); rArm.rotation.x = Math.PI * 0.42; rArm.rotation.z = -0.22;
    }
    if (sceneType === 'github') {
      group.position.set(0.08, -0.8, 0);
      head.rotation.x = -0.14;
    }
    if (sceneType === 'contact') {
      group.position.set(-4, -0.8, 0);
      group.rotation.y = Math.PI * 0.35;
    }
    if (sceneType === 'hero') {
      group.position.set(0, -0.4, 0); // Center the bust nicely above the text in hero
    }
  }, [sceneType, group, head, lArm, rArm]);

  useFrame(({ clock, pointer }) => {
    const t = clock.getElapsedTime();
    
    // Animate hair tail flowing gently in all scenes
    hairTail.rotation.x = Math.sin(t * 1.5) * 0.05;

    if (sceneType === 'hero') {
      group.position.y = -0.4 + Math.sin(t) * 0.022;
      group.rotation.y = Math.sin(t * 0.45) * 0.065;
      
    // CRITICAL: Head directly tracks the mouse cursor coordinates smoothly
      // pointer.x goes from -1 to 1 (left to right)
      // pointer.y goes from -1 to 1 (bottom to top)
      const targetLookX = -pointer.y * 0.6; // Inverted Y so it looks UP when cursor is UP
      const targetLookY = pointer.x * 0.9;  // Positive X so it looks RIGHT when cursor is on RIGHT
      
      // Smooth interpolation for head tracking
      head.rotation.x += (targetLookX - head.rotation.x) * 0.1;
      head.rotation.y += (targetLookY - head.rotation.y) * 0.1;
      
      lArm.rotation.x = Math.sin(t) * 0.07;
      rArm.rotation.x = Math.sin(t + Math.PI) * 0.07;
    } else if (sceneType === 'about') {
      if (group.position.x > -0.1) {
        group.position.x -= 0.045;
        const w = t * 5;
        lArm.rotation.x = Math.sin(w + Math.PI) * 0.28; rArm.rotation.x = Math.sin(w) * 0.28;
        group.rotation.y = -Math.PI * 0.4 + (3.5 - group.position.x) * 0.13;
        if (group.position.x <= -0.1) { group.position.x = -0.1; group.rotation.y = 0.05; }
      } else {
        group.position.y = -0.8 + Math.sin(t * 0.9) * 0.018;
        group.rotation.y = 0.05 + Math.sin(t * 0.35) * 0.05;
        head.rotation.y = Math.sin(t * 0.5) * 0.08;
        lArm.rotation.x = 0; rArm.rotation.x = 0;
      }
    } else if (sceneType === 'whatido') {
      group.position.y = -0.8 + Math.sin(t * 0.85) * 0.01;
      head.rotation.y = Math.sin(t * 0.55) * 0.06; 
      head.rotation.x = 0.18 + Math.sin(t * 0.4) * 0.025;
      lArm.rotation.x = Math.PI * 0.42 + Math.sin(t * 6) * 0.06;
      rArm.rotation.x = Math.PI * 0.42 + Math.sin(t * 6 + 0.9) * 0.06;
    } else if (sceneType === 'github') {
      head.rotation.x = -0.14 + Math.sin(t * 0.4) * 0.03;
      head.rotation.y = Math.sin(t * 0.45) * 0.045;
    } else if (sceneType === 'contact') {
        if (phase === 'walking') {
            group.position.x += 0.043;
            group.rotation.y = Math.PI * 0.35 - group.position.x * 0.09;
            const w = t * 5;
            lArm.rotation.x = Math.sin(w + Math.PI) * 0.3; rArm.rotation.x = Math.sin(w) * 0.3;
            if (group.position.x >= 0) { group.position.x = 0; group.rotation.y = 0; setPhase('waving'); }
        } else if(phase === 'waving') {
            group.position.y = -0.8 + Math.sin(t) * 0.02;
            rArm.rotation.x = -1.62 + Math.sin(t * 6) * 0.55;
            rArm.rotation.z = -1.3 + Math.sin(t * 6) * 0.35;
            lArm.rotation.x = 0.06; lArm.rotation.z = 0;
            head.rotation.y = Math.sin(t * 0.7) * 0.1;
            if (group.position.y < -0.8 && Math.random() < 0.01) setPhase('folded'); 
        } else {
            group.position.y = -0.8 + Math.sin(t * 0.75) * 0.014;
            group.rotation.y = Math.sin(t * 0.35) * 0.055;
            head.rotation.y = Math.sin(t * 0.5) * 0.07;
            rArm.rotation.x = Math.PI * 0.44; rArm.rotation.z = -0.38;
            lArm.rotation.x = Math.PI * 0.44; lArm.rotation.z = 0.38;
        }
    }
  });

  return <primitive object={group} />;
}
