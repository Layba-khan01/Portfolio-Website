import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const SCENE_POSES = {
  hero: {
    position: [0, -0.48, 0],
    rotation: [0, 0, 0],
    bobSpeed: 1.0,
    bobAmount: 0.02,
    swaySpeed: 0.55,
    swayAmount: 0.05,
    armLift: 0.04
  },
  about: {
    position: [-0.08, -0.86, 0],
    rotation: [0, 0.06, 0],
    bobSpeed: 0.85,
    bobAmount: 0.012,
    swaySpeed: 0.35,
    swayAmount: 0.03,
    armLift: 0.02
  },
  whatido: {
    position: [0, -0.86, 0.1],
    rotation: [0.04, 0, 0],
    bobSpeed: 0.9,
    bobAmount: 0.012,
    swaySpeed: 0.45,
    swayAmount: 0.03,
    armLift: 0.18
  },
  github: {
    position: [0.08, -0.86, 0],
    rotation: [-0.04, 0, 0],
    bobSpeed: 0.8,
    bobAmount: 0.01,
    swaySpeed: 0.4,
    swayAmount: 0.025,
    armLift: 0.06
  },
  contact: {
    position: [0, -0.86, 0],
    rotation: [0, 0, 0],
    bobSpeed: 0.95,
    bobAmount: 0.015,
    swaySpeed: 0.4,
    swayAmount: 0.04,
    armLift: 0.28
  }
};

const SCENE_ORDER = ['hero', 'about', 'whatido', 'github', 'contact'];

const lerpPose = (a, b, t) => ({
  position: [
    THREE.MathUtils.lerp(a.position[0], b.position[0], t),
    THREE.MathUtils.lerp(a.position[1], b.position[1], t),
    THREE.MathUtils.lerp(a.position[2], b.position[2], t)
  ],
  rotation: [
    THREE.MathUtils.lerp(a.rotation[0], b.rotation[0], t),
    THREE.MathUtils.lerp(a.rotation[1], b.rotation[1], t),
    THREE.MathUtils.lerp(a.rotation[2], b.rotation[2], t)
  ],
  bobSpeed: THREE.MathUtils.lerp(a.bobSpeed, b.bobSpeed, t),
  bobAmount: THREE.MathUtils.lerp(a.bobAmount, b.bobAmount, t),
  swaySpeed: THREE.MathUtils.lerp(a.swaySpeed, b.swaySpeed, t),
  swayAmount: THREE.MathUtils.lerp(a.swayAmount, b.swayAmount, t),
  armLift: THREE.MathUtils.lerp(a.armLift, b.armLift, t)
});

const getTimelinePose = (progress) => {
  const p = THREE.MathUtils.clamp(progress, 0, 1);
  const segCount = SCENE_ORDER.length - 1;
  const scaled = p * segCount;
  const index = Math.min(segCount - 1, Math.floor(scaled));
  const local = scaled - index;
  const eased = local * local * (3 - 2 * local);
  const poseA = SCENE_POSES[SCENE_ORDER[index]];
  const poseB = SCENE_POSES[SCENE_ORDER[index + 1]];
  return lerpPose(poseA, poseB, eased);
};

export default function NativeCharacter({ sceneType, timelineProgress }) {
  const rootRef = useRef(null);
  const headRef = useRef(null);
  const ponyRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);
  const sceneElapsedRef = useRef(0);
  const [phase, setPhase] = useState('idle');

  useEffect(() => {
    sceneElapsedRef.current = 0;
    if (sceneType === 'about' || sceneType === 'contact') {
      setPhase('enter');
      return;
    }
    setPhase('idle');
  }, [sceneType]);

  const figurine = useMemo(() => {
    const mkMat = (params) => new THREE.MeshStandardMaterial(params);
    const materials = {
      skin: mkMat({ color: 0xf6dccf, roughness: 0.5, metalness: 0.01 }),
      cap: mkMat({ color: 0x1b1d27, roughness: 0.74, metalness: 0.06 }),
      capSeam: mkMat({ color: 0x2a2d39, roughness: 0.75, metalness: 0.08 }),
      hair: mkMat({ color: 0x8d5b4a, roughness: 0.68, metalness: 0.05 }),
      shirt: mkMat({ color: 0x1a1e29, roughness: 0.72, metalness: 0.04 }),
      pants: mkMat({ color: 0x2f3650, roughness: 0.6, metalness: 0.08 }),
      pantsSeam: mkMat({ color: 0x4b5573, roughness: 0.65, metalness: 0.03 }),
      sole: mkMat({ color: 0xb59f8f, roughness: 0.82, metalness: 0.02 }),
      shoeTop: mkMat({ color: 0xdedee2, roughness: 0.76, metalness: 0.04 }),
      shoeLace: mkMat({ color: 0x262933, roughness: 0.55, metalness: 0.1 }),
      watch: mkMat({ color: 0x42475a, roughness: 0.55, metalness: 0.22 }),
      eyeWhite: mkMat({ color: 0xf1ded6, roughness: 0.55, metalness: 0.0 }),
      eyeDark: mkMat({ color: 0x2a2528, roughness: 0.25, metalness: 0.1 }),
      lid: mkMat({ color: 0xf1d3c5, roughness: 0.55, metalness: 0.0 }),
      blush: mkMat({ color: 0xf2a898, roughness: 0.8, metalness: 0.0 })
    };

    const root = new THREE.Group();
    root.scale.setScalar(1.2);

    const body = new THREE.Group();
    body.position.set(0, 0.65, 0);
    root.add(body);

    const headPivot = new THREE.Group();
    headPivot.position.set(0, 1.24, 0.02);
    body.add(headPivot);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.41, 46, 40), materials.skin);
    head.scale.set(1.08, 0.9, 1.0);
    head.position.set(0, 0.02, 0);
    head.castShadow = true;
    headPivot.add(head);

    const earL = new THREE.Mesh(new THREE.SphereGeometry(0.048, 18, 16), materials.skin);
    earL.scale.set(0.68, 0.86, 0.55);
    earL.position.set(-0.405, -0.03, 0.02);
    const earR = earL.clone();
    earR.position.x = 0.39;
    headPivot.add(earL, earR);

    const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 10), materials.blush);
    cheekL.position.set(-0.18, -0.06, 0.29);
    const cheekR = cheekL.clone();
    cheekR.position.x = 0.18;
    headPivot.add(cheekL, cheekR);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 12), materials.skin);
    nose.scale.set(1, 0.7, 0.8);
    nose.position.set(0, -0.01, 0.33);
    headPivot.add(nose);

    const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.004, 8, 16, Math.PI), materials.blush);
    mouth.rotation.set(0.1, 0, Math.PI);
    mouth.position.set(0, -0.135, 0.315);
    headPivot.add(mouth);

    const makeEye = (x, side) => {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(x, -0.015, 0.31);
      eyeGroup.rotation.z = side * 0.045;

      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.06, 18, 18), materials.eyeWhite);
      sclera.scale.set(1.42, 0.56, 0.27);
      sclera.position.z = -0.01;

      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.044, 18, 18), materials.eyeDark);
      iris.scale.set(1.06, 0.72, 0.3);
      iris.position.set(0.0, -0.013, 0.015);

      const pupilSpec = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.0 }));
      pupilSpec.position.set(0.012, 0.006, 0.03);

      const lid = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 16), materials.lid);
      lid.scale.set(1.45, 0.48, 0.22);
      lid.position.set(0, 0.02, 0.02);

      eyeGroup.add(sclera, iris, lid, pupilSpec);
      return eyeGroup;
    };
    headPivot.add(makeEye(-0.14, -1), makeEye(0.14, 1));

    const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.365, 42, 28, 0, Math.PI * 2, 0, Math.PI / 1.8), materials.cap);
    capTop.scale.set(1.09, 0.82, 1.06);
    capTop.position.set(0, 0.205, 0.02);
    capTop.castShadow = true;
    headPivot.add(capTop);

    const capBill = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.265, 0.04, 36), materials.cap);
    capBill.rotation.set(Math.PI / 1.98, 0, 0);
    capBill.scale.set(1.08, 0.26, 0.8);
    capBill.position.set(0, 0.04, 0.235);
    capBill.castShadow = true;
    headPivot.add(capBill);

    const capLip = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.008, 10, 24, Math.PI), materials.capSeam);
    capLip.rotation.set(1.5, 0, 0);
    capLip.position.set(0, 0.038, 0.265);
    headPivot.add(capLip);

    const capButton = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 16), materials.cap);
    capButton.position.set(0, 0.345, 0.01);
    headPivot.add(capButton);

    const seamTop = new THREE.Vector3(0, 0.34, 0.01);
    [
      new THREE.Vector3(0, 0.19, 0.33),
      new THREE.Vector3(0.26, 0.2, 0.14),
      new THREE.Vector3(0.2, 0.2, -0.2),
      new THREE.Vector3(-0.2, 0.2, -0.2),
      new THREE.Vector3(-0.26, 0.2, 0.14)
    ].forEach((rimPt) => {
      const dir = new THREE.Vector3().subVectors(rimPt, seamTop);
      const len = dir.length();
      const seam = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, len, 8), materials.capSeam);
      seam.position.copy(new THREE.Vector3().addVectors(seamTop, rimPt).multiplyScalar(0.5));
      seam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      headPivot.add(seam);
    });

    const sideHairL = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.12, 4, 8), materials.hair);
    sideHairL.position.set(-0.25, 0.0, 0.11);
    sideHairL.rotation.set(0.05, 0.22, -0.28);
    const sideHairR = sideHairL.clone();
    sideHairR.position.x = 0.25;
    sideHairR.rotation.z = 0.28;
    sideHairR.rotation.y = -0.22;
    headPivot.add(sideHairL, sideHairR);

    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.27, 28, 22), materials.hair);
    backHair.scale.set(1.02, 0.6, 0.62);
    backHair.position.set(0, -0.07, -0.2);
    headPivot.add(backHair);

    const ponyRoot = new THREE.Group();
    ponyRoot.position.set(-0.17, -0.09, 0.11);
    headPivot.add(ponyRoot);

    const pony1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.26, 6, 16), materials.hair);
    pony1.rotation.set(0.05, 0.45, -0.65);
    pony1.position.set(-0.075, -0.01, 0.03);

    const pony2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.24, 6, 16), materials.hair);
    pony2.rotation.set(-0.08, 0.5, -0.73);
    pony2.position.set(-0.12, -0.23, 0.03);

    const ponyTip = new THREE.Mesh(new THREE.SphereGeometry(0.067, 16, 16), materials.hair);
    ponyTip.scale.set(0.97, 1.72, 0.75);
    ponyTip.position.set(-0.145, -0.43, 0.05);

    ponyRoot.add(pony1, pony2, ponyTip);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.072, 0.07, 20), materials.skin);
    neck.position.set(0, 0.94, 0.0);
    neck.castShadow = true;
    body.add(neck);

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.225, 0.25, 8, 18), materials.shirt);
    torso.scale.set(1.0, 0.88, 0.82);
    torso.position.set(0, 0.6, 0.01);
    torso.castShadow = true;
    body.add(torso);

    const chestMark = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.015, 0.025), new THREE.MeshStandardMaterial({ color: 0xa8aab4, roughness: 0.35, metalness: 0.2 }));
    chestMark.position.set(0.11, 0.675, 0.195);
    body.add(chestMark);

    const makeArm = (side) => {
      const arm = new THREE.Group();
      arm.position.set(side * 0.29, 0.77, 0.02);

      const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.12, 4, 12), materials.shirt);
      sleeve.rotation.z = side * 0.22;
      sleeve.position.set(side * 0.015, -0.02, 0);

      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.16, 4, 10), materials.skin);
      upper.position.set(side * 0.018, -0.14, 0.01);

      const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.14, 4, 10), materials.skin);
      lower.position.set(side * 0.026, -0.32, 0.01);

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 14), materials.skin);
      hand.scale.set(0.82, 1.0, 0.68);
      hand.position.set(side * 0.03, -0.45, 0.02);

      arm.add(sleeve, upper, lower, hand);
      return arm;
    };

    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);

    const leftBand = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 10, 24), materials.cap);
    leftBand.rotation.set(Math.PI / 2, 0, 0.2);
    leftBand.position.set(-0.03, -0.37, 0.02);
    leftArm.add(leftBand);

    const watchBand = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.012, 10, 24), materials.watch);
    watchBand.rotation.set(Math.PI / 2, 0, -0.2);
    watchBand.position.set(0.03, -0.37, 0.02);
    rightArm.add(watchBand);

    const watchFace = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 18), materials.watch);
    watchFace.rotation.set(Math.PI / 2, 0, 0);
    watchFace.position.set(0.068, -0.37, 0.02);
    rightArm.add(watchFace);

    body.add(leftArm, rightArm);

    const hips = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.14, 6, 14), materials.pants);
    hips.scale.set(1.15, 0.75, 0.9);
    hips.position.set(0, 0.24, 0.01);
    hips.castShadow = true;
    body.add(hips);

    const makeLeg = (side) => {
      const leg = new THREE.Group();
      leg.position.set(side * 0.11, 0.05, 0.01);

      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.092, 0.19, 6, 14), materials.pants);
      thigh.position.set(0, 0.02, 0.0);
      thigh.castShadow = true;

      const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.081, 0.15, 6, 12), materials.pants);
      calf.position.set(0, -0.195, 0.01);
      calf.castShadow = true;

      const seam = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.33, 8), materials.pantsSeam);
      seam.position.set(side * -0.03, -0.13, 0.08);
      seam.rotation.x = 0.08;

      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.079, 0.012, 10, 24), materials.pants);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(0, -0.295, 0.02);

      const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.05, 6, 14), materials.shoeTop);
      shoe.rotation.x = Math.PI / 2;
      shoe.scale.set(1.12, 0.58, 0.82);
      shoe.position.set(0, -0.395, 0.08);

      const lace = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.01, 0.038), materials.shoeLace);
      lace.position.set(0, -0.383, 0.114);

      const sole = new THREE.Mesh(new THREE.SphereGeometry(0.086, 16, 14), materials.sole);
      sole.scale.set(1.15, 0.55, 0.9);
      sole.position.set(0, -0.42, 0.065);

      leg.add(thigh, calf, seam, cuff, shoe, lace, sole);
      return leg;
    };

    const leftLeg = makeLeg(-1);
    const rightLeg = makeLeg(1);
    body.add(leftLeg, rightLeg);

    root.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    return {
      root,
      headPivot,
      ponyRoot,
      leftArm,
      rightArm
    };
  }, []);

  useFrame(({ clock, pointer }, delta) => {
    if (!rootRef.current) return;
    sceneElapsedRef.current += delta;

    const t = clock.getElapsedTime();
    const isTimelineDriven = typeof timelineProgress === 'number';
    const pose = isTimelineDriven
      ? getTimelinePose(timelineProgress)
      : (SCENE_POSES[sceneType] || SCENE_POSES.hero);
    const bob = Math.sin(t * pose.bobSpeed) * pose.bobAmount;
    const sway = Math.sin(t * pose.swaySpeed) * pose.swayAmount;

    let targetX = pose.position[0];
    const targetY = pose.position[1] + bob;
    const targetZ = pose.position[2];
    const targetRX = pose.rotation[0];
    const targetRY = pose.rotation[1] + sway;
    const targetRZ = pose.rotation[2];

    // Staged transitions inspired by the reference portfolio's timeline flow.
    if (!isTimelineDriven && phase === 'enter' && sceneType === 'about') {
      const p = Math.min(sceneElapsedRef.current / 1.8, 1);
      const eased = p * p * (3 - 2 * p);
      targetX = THREE.MathUtils.lerp(2.8, pose.position[0], eased);
      if (leftArmRef.current && rightArmRef.current) {
        leftArmRef.current.rotation.x = Math.sin(t * 5 + Math.PI) * 0.28;
        rightArmRef.current.rotation.x = Math.sin(t * 5) * 0.28;
      }
      if (p >= 1) {
        setPhase('idle');
      }
    }

    if (!isTimelineDriven && phase === 'enter' && sceneType === 'contact') {
      const p = Math.min(sceneElapsedRef.current / 1.6, 1);
      const eased = p * p * (3 - 2 * p);
      targetX = THREE.MathUtils.lerp(-2.9, pose.position[0], eased);
      if (leftArmRef.current && rightArmRef.current) {
        leftArmRef.current.rotation.x = Math.sin(t * 5 + Math.PI) * 0.3;
        rightArmRef.current.rotation.x = Math.sin(t * 5) * 0.3;
      }
      if (p >= 1) {
        sceneElapsedRef.current = 0;
        setPhase('wave');
      }
    }

    if (!isTimelineDriven && phase === 'wave' && sceneType === 'contact' && sceneElapsedRef.current > 2.3) {
      setPhase('idle');
    }

    rootRef.current.position.x = THREE.MathUtils.damp(rootRef.current.position.x, targetX, 5.5, delta);
    rootRef.current.position.y = THREE.MathUtils.damp(rootRef.current.position.y, targetY, 5.5, delta);
    rootRef.current.position.z = THREE.MathUtils.damp(rootRef.current.position.z, targetZ, 5.5, delta);

    rootRef.current.rotation.x = THREE.MathUtils.damp(rootRef.current.rotation.x, targetRX, 5.2, delta);
    rootRef.current.rotation.y = THREE.MathUtils.damp(rootRef.current.rotation.y, targetRY, 5.2, delta);
    rootRef.current.rotation.z = THREE.MathUtils.damp(rootRef.current.rotation.z, targetRZ, 5.2, delta);

    if (headRef.current) {
      const heroFocus = isTimelineDriven
        ? THREE.MathUtils.clamp(1 - (timelineProgress || 0) * 4, 0, 1)
        : (sceneType === 'hero' ? 1 : 0);
      const heroTrackX = -pointer.y * 0.22 * heroFocus + Math.sin(t * 0.35) * 0.04 * (1 - heroFocus);
      const heroTrackY = pointer.x * 0.3 * heroFocus + Math.sin(t * 0.25) * 0.05 * (1 - heroFocus);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, heroTrackX, 0.12);
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, heroTrackY, 0.12);
    }

    if (ponyRef.current) {
      const ponySwing = Math.sin(t * 1.8) * 0.09;
      ponyRef.current.rotation.z = THREE.MathUtils.lerp(ponyRef.current.rotation.z, -0.22 + ponySwing, 0.16);
      ponyRef.current.rotation.x = THREE.MathUtils.lerp(ponyRef.current.rotation.x, Math.sin(t * 1.2) * 0.06, 0.16);
    }

    const armWave = Math.sin(t * 1.2) * 0.03;
    if (leftArmRef.current) {
      const leftTarget = pose.armLift + armWave * 0.5;
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, leftTarget, 0.14);
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, 0.08, 0.14);
    }
    if (rightArmRef.current) {
      let rightExtra = armWave;
      const contactWeight = isTimelineDriven
        ? THREE.MathUtils.smoothstep(timelineProgress || 0, 0.82, 1)
        : (sceneType === 'contact' ? 1 : 0);
      if ((sceneType === 'contact' && phase === 'wave') || (isTimelineDriven && contactWeight > 0.45)) {
        rightExtra = -1.45 + Math.sin(t * 6.2) * 0.55;
      } else if (sceneType === 'contact' || (isTimelineDriven && contactWeight > 0)) {
        rightExtra = Math.sin(t * 5.2) * (0.25 * Math.max(contactWeight, 0.2));
      }
      const rightTarget = pose.armLift + rightExtra;
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, rightTarget, 0.14);
      const waveMode = (sceneType === 'contact' && phase === 'wave') || (isTimelineDriven && contactWeight > 0.45);
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, waveMode ? -1.2 : -0.08, 0.14);
    }
  });

  return (
    <primitive
      object={figurine.root}
      ref={(obj) => {
        rootRef.current = obj;
        headRef.current = figurine.headPivot;
        ponyRef.current = figurine.ponyRoot;
        leftArmRef.current = figurine.leftArm;
        rightArmRef.current = figurine.rightArm;
      }}
    />
  );
}