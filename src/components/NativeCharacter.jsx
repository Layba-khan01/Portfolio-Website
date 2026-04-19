import { useMemo, useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function NativeCharacter({ sceneType }) {
  const { group, head, lArm, rArm, lLeg, rLeg, hsl, hsr, hairBack } = useMemo(() => {
    function mats() {
      const S = (v) => new THREE.MeshStandardMaterial(v);
      return {
        skin: S({ color: 0xC8855A, roughness: 0.62, metalness: 0.04 }),
        hair: S({ color: 0x0f0806, roughness: 0.82, metalness: 0.06 }),
        top: S({ color: 0x0e0e0e, roughness: 0.88 }),
        pants: S({ color: 0x1a1a2e, roughness: 0.82 }),
        shoe: S({ color: 0x0d0d0d, metalness: 0.35, roughness: 0.5 }),
        eye: S({ color: 0xffffff }),
        iris: S({ color: 0x4a2800 }),
        pupil: S({ color: 0x1a0800 }),
        lip: S({ color: 0x8B3252, roughness: 0.5 }),
        brow: S({ color: 0x180800, roughness: 0.9 }),
        belt: S({ color: 0x222222, roughness: 0.8 }),
        nail: S({ color: 0x7a2240, metalness: 0.2, roughness: 0.4 }),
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

    const hairBack = new THREE.Mesh(new THREE.CylinderGeometry(0.228, 0.13, 1.08, 22, 1, false, 0, Math.PI * 2), m.hair);
    hairBack.scale.set(1, 1, 0.5);
    add(hairBack, 0, 1.3, -0.052);

    const hsl = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.04, 0.92, 10), m.hair);
    add(hsl, -0.215, 1.17, -0.018, 0, 0, 0.15);
    const hsr = hsl.clone();
    add(hsr, 0.215, 1.17, -0.018, 0, 0, -0.15);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.205, 32, 32), m.skin);
    head.scale.set(1, 1.07, 1);
    add(head, 0, 1.73, 0);

    const hcap = new THREE.Mesh(new THREE.SphereGeometry(0.212, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), m.hair);
    hcap.scale.set(1, 1.07, 1);
    add(hcap, 0, 1.73, 0);

    [-0.076, 0.076].forEach(x => {
      add(new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 14), m.eye), x, 1.748, 0.194);
      add(new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 12), m.iris), x, 1.748, 0.21);
      add(new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 10), m.pupil), x, 1.748, 0.222);
      const lash = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.0045, 4, 20, Math.PI), m.brow);
      lash.rotation.set(0, 0, Math.PI); lash.position.set(x, 1.735, 0.215); g.add(lash);
    });

    [-0.078, 0.078].forEach((x, i) => {
      const br = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.013, 0.016), m.brow);
      br.position.set(x, 1.79, 0.192); br.rotation.z = i === 0 ? 0.07 : -0.07; g.add(br);
      const br2 = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.009, 0.012), m.brow);
      br2.position.set(x + (i === 0 ? -0.018 : 0.018), 1.793, 0.192); br2.rotation.z = i === 0 ? 0.18 : -0.18; g.add(br2);
    });

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), m.skin);
    nose.scale.set(0.7, 0.6, 1); add(nose, 0, 1.714, 0.206);

    const lipU = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8, 0, Math.PI), m.lip);
    lipU.scale.set(1, 0.44, 0.54); add(lipU, 0, 1.682, 0.202);
    const lipL = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8, 0, Math.PI, Math.PI, Math.PI), m.lip);
    lipL.scale.set(1, 0.56, 0.54); add(lipL, 0, 1.677, 0.202);

    add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.086, 0.152, 16), m.skin), 0, 1.505, 0);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.52, 0.2), m.top);
    add(torso, 0, 1.145, 0.004);
    [-1, 1].forEach(s => {
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.098, 10, 10, 0, Math.PI), m.top);
      sh.rotation.z = s * Math.PI / 2; sh.position.set(s * 0.24, 1.365, 0); g.add(sh);
    });
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.088, 0.04, 14), m.skin), 0, 1.4, 0.042);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.065, 0.21), m.belt), 0, 0.867, 0);

    function makeArm(side) {
      const ag = new THREE.Group();
      ag.add(Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.05, 0.32, 12), m.skin), { position: new THREE.Vector3(0, -0.16, 0) }));
      ag.add(Object.assign(new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), m.skin), { position: new THREE.Vector3(0, -0.335, 0) }));
      ag.add(Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.04, 0.29, 12), m.skin), { position: new THREE.Vector3(0, -0.495, 0) }));
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 12), m.skin);
      hand.scale.set(1, 0.82, 0.68); ag.add(Object.assign(hand, { position: new THREE.Vector3(0, -0.65, 0) }));
      ag.position.set(side * 0.258, 1.325, 0.01);
      return ag;
    }
    const lArm = makeArm(-1), rArm = makeArm(1);
    g.add(lArm, rArm);

    function makeLeg(side) {
      const lg = new THREE.Group();
      lg.add(Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.076, 0.43, 12), m.pants), { position: new THREE.Vector3(0, -0.215, 0) }));
      lg.add(Object.assign(new THREE.Mesh(new THREE.SphereGeometry(0.079, 10, 10), m.pants), { position: new THREE.Vector3(0, -0.455, 0) }));
      lg.add(Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.062, 0.37, 12), m.pants), { position: new THREE.Vector3(0, -0.65, 0) }));
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.108, 0.072, 0.21), m.shoe);
      foot.position.set(side * 0.01, -0.862, 0.052); lg.add(foot);
      lg.position.set(side * 0.11, 0.822, 0);
      return lg;
    }
    const lLeg = makeLeg(-1), rLeg = makeLeg(1);
    g.add(lLeg, rLeg);

    return { group: g, head, lArm, rArm, lLeg, rLeg, hsl, hsr, hairBack };
  }, []);

  const [phase, setPhase] = useState('walking');
  const [done, setDone] = useState(false);

  useEffect(() => {
    // Initial poses based on sceneType
    if (sceneType === 'about') {
      group.position.set(3.5, 0, 0);
      group.rotation.y = -Math.PI * 0.4;
    }
    if (sceneType === 'whatido') {
      group.position.set(0, 0, 0.12);
      head.position.set(0, 1.72, 0.02); head.rotation.x = 0.18;
      lArm.position.set(-0.21, 1.22, 0.1); lArm.rotation.x = Math.PI * 0.42; lArm.rotation.z = 0.22;
      rArm.position.set(0.21, 1.22, 0.1); rArm.rotation.x = Math.PI * 0.42; rArm.rotation.z = -0.22;
      group.remove(lLeg); group.remove(rLeg); // Remove standing legs
      // Add seated legs
      const pm = new THREE.MeshStandardMaterial({ color: 0x1a1a2e, roughness: 0.82 });
      [-1, 1].forEach(s2 => {
        const slg = new THREE.Group();
        slg.add(Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.076, 0.43, 12), pm), { position: new THREE.Vector3(0, 0, 0) }));
        slg.add(Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.062, 0.35, 12), pm), { position: new THREE.Vector3(0, -0.37, 0.18) }));
        slg.position.set(s2 * 0.11, 0.8, 0.16); slg.rotation.x = -Math.PI * 0.42;
        group.add(slg);
      });
    }
    if (sceneType === 'github') {
      group.position.set(0.08, -0.15, 0);
      head.rotation.x = -0.14;
      // Add glasses
      const gm = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.9, roughness: 0.1, transparent: true, opacity: 0.75 });
      [[-0.076, 1.748, 0.211], [0.076, 1.748, 0.211]].forEach(([x, y, z]) => {
        const lens = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.0055, 6, 28), gm);
        lens.position.set(x, y, z); group.add(lens);
      });
      group.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.007, 0.01), gm), { position: new THREE.Vector3(0, 1.748, 0.246) }));
    }
    if (sceneType === 'contact') {
      group.position.set(-4, 0, 0);
      group.rotation.y = Math.PI * 0.35;
    }
  }, [sceneType, group, head, lArm, rArm, lLeg, rLeg]);

  useFrame(({ clock, pointer }) => {
    const t = clock.getElapsedTime();
    if (sceneType === 'hero') {
      group.position.y = Math.sin(t) * 0.022;
      group.rotation.y = Math.sin(t * 0.45) * 0.065;
      head.rotation.y = Math.sin(t * 0.6) * 0.09;
      hsl.rotation.z = 0.15 + Math.sin(t * 0.9) * 0.04;
      hsr.rotation.z = -0.15 - Math.sin(t * 0.9) * 0.04;
      hairBack.rotation.z = Math.sin(t * 0.7) * 0.022;
      lArm.rotation.x = Math.sin(t) * 0.07;
      rArm.rotation.x = Math.sin(t + Math.PI) * 0.07;
    } else if (sceneType === 'about') {
      if (group.position.x > -0.1) {
        group.position.x -= 0.045;
        const w = t * 5;
        lLeg.rotation.x = Math.sin(w) * 0.42; rLeg.rotation.x = Math.sin(w + Math.PI) * 0.42;
        lArm.rotation.x = Math.sin(w + Math.PI) * 0.28; rArm.rotation.x = Math.sin(w) * 0.28;
        hsl.rotation.z = 0.15 + Math.sin(t * 4) * 0.06; hsr.rotation.z = -0.15 - Math.sin(t * 4) * 0.06;
        group.rotation.y = -Math.PI * 0.4 + (3.5 - group.position.x) * 0.13;
        if (group.position.x <= -0.1 && !done) { setDone(true); group.position.x = -0.1; group.rotation.y = 0.05; }
      } else {
        group.position.y = Math.sin(t * 0.9) * 0.018;
        group.rotation.y = 0.05 + Math.sin(t * 0.35) * 0.05;
        head.rotation.y = Math.sin(t * 0.5) * 0.08;
        hsl.rotation.z = 0.15 + Math.sin(t * 0.8) * 0.03; hsr.rotation.z = -0.15 - Math.sin(t * 0.8) * 0.03;
        lArm.rotation.x = 0; rArm.rotation.x = 0; lLeg.rotation.x = 0; rLeg.rotation.x = 0;
      }
    } else if (sceneType === 'whatido') {
      group.position.y = Math.sin(t * 0.85) * 0.01;
      head.rotation.y = Math.sin(t * 0.55) * 0.06; head.rotation.x = 0.18 + Math.sin(t * 0.4) * 0.025;
      hsl.rotation.z = 0.15 + Math.sin(t * 0.7) * 0.03; hsr.rotation.z = -0.15 - Math.sin(t * 0.7) * 0.03;
      lArm.rotation.x = Math.PI * 0.42 + Math.sin(t * 6) * 0.06;
      rArm.rotation.x = Math.PI * 0.42 + Math.sin(t * 6 + 0.9) * 0.06;
    } else if (sceneType === 'github') {
      head.rotation.x = -0.14 + Math.sin(t * 0.4) * 0.03;
      head.rotation.y = Math.sin(t * 0.45) * 0.045;
      hsl.rotation.z = 0.15 + Math.sin(t * 0.7) * 0.028; hsr.rotation.z = -0.15 - Math.sin(t * 0.7) * 0.028;
    } else if (sceneType === 'contact') {
        if (phase === 'walking') {
            group.position.x += 0.043;
            group.rotation.y = Math.PI * 0.35 - group.position.x * 0.09;
            const w = t * 5;
            lLeg.rotation.x = Math.sin(w) * 0.42; rLeg.rotation.x = Math.sin(w + Math.PI) * 0.42;
            lArm.rotation.x = Math.sin(w + Math.PI) * 0.3; rArm.rotation.x = Math.sin(w) * 0.3;
            hsl.rotation.z = 0.15 + Math.sin(t * 4) * 0.06; hsr.rotation.z = -0.15 - Math.sin(t * 4) * 0.06;
            hairBack.rotation.z = Math.sin(t * 3) * 0.035;
            if (group.position.x >= 0) { group.position.x = 0; group.rotation.y = 0; setPhase('waving'); }
        } else if(phase === 'waving') {
            group.position.y = Math.sin(t) * 0.02;
            rArm.rotation.x = -1.62 + Math.sin(t * 6) * 0.55;
            rArm.rotation.z = -1.3 + Math.sin(t * 6) * 0.35;
            lArm.rotation.x = 0.06; lArm.rotation.z = 0;
            lLeg.rotation.x = 0; rLeg.rotation.x = 0;
            head.rotation.y = Math.sin(t * 0.7) * 0.1;
            hsl.rotation.z = 0.15 + Math.sin(t * 0.8) * 0.04; hsr.rotation.z = -0.15 - Math.sin(t * 0.8) * 0.04;
            // if we need sparks they would go here
            if (group.position.y < 0 && Math.random() < 0.01) setPhase('folded'); // hacky time switch since t is global clock
        } else {
            group.position.y = Math.sin(t * 0.75) * 0.014;
            group.rotation.y = Math.sin(t * 0.35) * 0.055;
            head.rotation.y = Math.sin(t * 0.5) * 0.07;
            rArm.rotation.x = Math.PI * 0.44; rArm.rotation.z = -0.38;
            lArm.rotation.x = Math.PI * 0.44; lArm.rotation.z = 0.38;
            lLeg.rotation.x = 0; rLeg.rotation.x = 0;
            hsl.rotation.z = 0.15 + Math.sin(t * 0.65) * 0.03; hsr.rotation.z = -0.15 - Math.sin(t * 0.65) * 0.03;
        }
    }
  });

  return <primitive object={group} />;
}
