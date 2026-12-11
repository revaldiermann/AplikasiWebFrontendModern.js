import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, RoundedBox, useTexture } from "@react-three/drei";
import * as THREE from "three";
import "./assets/Lanyard.css";

const HOME = new THREE.Vector3(0, -1.23, 0.03);
const ANCHOR_Y = 1.05;
const ATTACH_OFFSET = 1.23;

function LanyardScene({ frontImage, backImage, strapImage, autoFlip = true }) {
  const rig = useRef();
  const card = useRef();
  const strapMesh = useRef();
  const dragging = useRef(false);
  const physics = useRef({
    velocity: new THREE.Vector3(),
    angularVelocity: new THREE.Vector3(),
    pointerStart: new THREE.Vector3(),
    previousPointer: new THREE.Vector3(),
    cardStart: new THREE.Vector3(),
    lastDelta: new THREE.Vector3(),
  });
  const elapsed = useRef(0);
  const flipTimer = useRef(0);
  const flipAngle = useRef(0);
  const rigTarget = useRef({ x: 0.07, y: 0 });
  const rigVelocity = useRef({ x: 0, y: 0 });

  const [front, back, strap] = useTexture([frontImage, backImage, strapImage]);

  useMemo(() => {
    [front, back, strap].forEach((texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
    });
  }, [front, back, strap]);

  useFrame((_, delta) => {
    if (!rig.current || !card.current || !strapMesh.current) return;
    const dt = Math.min(delta, 0.033);
    const p = physics.current;
    elapsed.current += dt;

    if (!dragging.current) {
      // Pegas 3D: kartu berayun, melewati titik netral, lalu mereda.
      const displacement = card.current.position.clone().sub(HOME);
      const acceleration = displacement
        .multiplyScalar(-13.5)
        .addScaledVector(p.velocity, -3.8);

      p.velocity.addScaledVector(acceleration, dt);
      card.current.position.addScaledVector(p.velocity, dt);
      p.velocity.multiplyScalar(Math.exp(-0.12 * dt));

      p.angularVelocity.x += (-card.current.rotation.x * 10 - p.angularVelocity.x * 3.2) * dt;
      p.angularVelocity.y += (-card.current.rotation.y * 10 - p.angularVelocity.y * 3.2) * dt;
      p.angularVelocity.z += (-card.current.rotation.z * 10 - p.angularVelocity.z * 3.2) * dt;
      card.current.rotation.x += p.angularVelocity.x * dt;
      card.current.rotation.y += p.angularVelocity.y * dt;
      card.current.rotation.z += p.angularVelocity.z * dt;

      rigTarget.current.x = 0.07 + Math.sin(elapsed.current * 1.15) * 0.035
        - (card.current.position.y - HOME.y) * 0.12;
      rigTarget.current.y = Math.sin(elapsed.current * 0.72) * 0.08
        + card.current.position.x * 0.18;

      if (autoFlip && p.velocity.length() < 0.12) {
        flipTimer.current += dt;
        if (flipTimer.current > 9) {
          flipTimer.current = 0;
          flipAngle.current = flipAngle.current === 0 ? Math.PI : 0;
        }
      } else {
        flipTimer.current = 0;
      }
    } else {
      rigTarget.current.x = THREE.MathUtils.clamp(
        0.07 - (card.current.position.y - HOME.y) * 0.12, -0.45, 0.45
      );
      rigTarget.current.y = THREE.MathUtils.clamp(card.current.position.x * 0.22, -0.55, 0.55);
    }

    const desiredY = rigTarget.current.y + flipAngle.current;
    rigVelocity.current.x += (rigTarget.current.x - rig.current.rotation.x) * 5.5 * dt;
    rigVelocity.current.y += (desiredY - rig.current.rotation.y) * 3.2 * dt;
    rigVelocity.current.x *= Math.pow(0.84, dt * 60);
    rigVelocity.current.y *= Math.pow(0.88, dt * 60);
    rig.current.rotation.x += rigVelocity.current.x * dt;
    rig.current.rotation.y += rigVelocity.current.y * dt;
    rig.current.rotation.z = THREE.MathUtils.damp(
      rig.current.rotation.z, -rigTarget.current.y * 0.28, 3, dt
    );

    // Panjang dan kemiringan tali mengikuti gerakan kartu.
    const attachY = card.current.position.y + ATTACH_OFFSET;
    const dx = card.current.position.x;
    const dy = ANCHOR_Y - attachY;
    const length = Math.max(0.18, Math.hypot(dx, dy));
    strapMesh.current.position.set(dx * 0.5, (ANCHOR_Y + attachY) * 0.5, -0.1);
    strapMesh.current.scale.y = length;
    strapMesh.current.rotation.z = -Math.atan2(dx, dy);
  });

  const localPoint = (point) => {
    const result = point.clone();
    rig.current?.worldToLocal(result);
    return result;
  };

  const startDrag = (event) => {
    event.stopPropagation();
    if (!rig.current || !card.current) return;
    dragging.current = true;
    flipTimer.current = 0;
    const point = localPoint(event.point);
    const p = physics.current;
    p.pointerStart.copy(point);
    p.previousPointer.copy(point);
    p.cardStart.copy(card.current.position);
    p.lastDelta.set(0, 0, 0);
    p.velocity.set(0, 0, 0);
    p.angularVelocity.set(0, 0, 0);
    event.target.setPointerCapture?.(event.pointerId);
  };

  const moveDrag = (event) => {
    if (!dragging.current || !rig.current || !card.current) return;
    event.stopPropagation();
    const point = localPoint(event.point);
    const p = physics.current;
    const delta = point.clone().sub(p.pointerStart);
    const next = p.cardStart.clone().add(delta);

    next.x = THREE.MathUtils.clamp(next.x, -2, 2);
    next.y = THREE.MathUtils.clamp(next.y, -3, 0.8);
    next.z = THREE.MathUtils.clamp(next.z, -0.7, 1);
    card.current.position.copy(next);

    p.lastDelta.copy(point).sub(p.previousPointer);
    p.previousPointer.copy(point);

    card.current.rotation.z = THREE.MathUtils.clamp(-p.lastDelta.x * 2.2, -0.65, 0.65);
    card.current.rotation.x = THREE.MathUtils.clamp(p.lastDelta.y * 1.5, -0.5, 0.5);
  };

  const endDrag = (event) => {
    if (!dragging.current) return;
    event?.stopPropagation?.();
    dragging.current = false;
    const p = physics.current;

    // Momentum dari arah gerakan terakhir membuat kartu terlempar saat dilepas.
    p.velocity.set(
      THREE.MathUtils.clamp(p.lastDelta.x * 9, -5, 5),
      THREE.MathUtils.clamp(p.lastDelta.y * 9, -6, 6),
      THREE.MathUtils.clamp(p.lastDelta.z * 7, -3, 3)
    );
    p.angularVelocity.set(
      THREE.MathUtils.clamp(p.lastDelta.y * 12, -7, 7),
      THREE.MathUtils.clamp(p.lastDelta.x * 12, -7, 7),
      THREE.MathUtils.clamp(-p.lastDelta.x * 14, -8, 8)
    );
  };

  return (
    <group ref={rig} position={[0, 0.5, 0]}>
      <mesh ref={strapMesh} position={[0, 0.55, -0.1]}>
        <planeGeometry args={[0.36, 1]} />
        <meshStandardMaterial map={strap} roughness={0.85} metalness={0.12} side={THREE.DoubleSide} />
      </mesh>

      {/* Pengait atas yang tetap tertambat */}
      <mesh position={[0, 0.02, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.13, 0.035, 12, 32]} />
        <meshStandardMaterial color="#bfc5d2" metalness={0.9} roughness={0.22} />
      </mesh>
      <mesh position={[0, -0.13, 0.02]}>
        <cylinderGeometry args={[0.045, 0.045, 0.18, 24]} />
        <meshStandardMaterial color="#aeb7c7" metalness={0.92} roughness={0.2} />
      </mesh>

      {/* Ring bawah dan kartu bergerak sebagai satu benda */}
      <group
        ref={card}
        position={HOME.toArray()}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
      >
        <mesh position={[0, 1.0, -0.01]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.11, 0.025, 12, 32]} />
          <meshStandardMaterial color="#d5d9e2" metalness={0.95} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0.87, -0.01]}>
          <cylinderGeometry args={[0.035, 0.035, 0.18, 20]} />
          <meshStandardMaterial color="#bfc5d2" metalness={0.95} roughness={0.2} />
        </mesh>

        <RoundedBox args={[1.55, 2.32, 0.09]} radius={0.12} smoothness={8}>
          <meshStandardMaterial color="#111827" metalness={0.48} roughness={0.3} />
        </RoundedBox>
        <mesh position={[0, 0, 0.052]}>
          <planeGeometry args={[1.47, 2.24]} />
          <meshBasicMaterial map={front} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, -0.052]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[1.47, 2.24]} />
          <meshBasicMaterial map={back} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, 0.06]}>
          <planeGeometry args={[1.47, 2.24]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.045} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}

function Loader() {
  return null;
}

export default function Lanyard({
  frontImage = "/assets/front-card.webp",
  backImage = "/assets/back-card.webp",
  strapImage = "/assets/strap.webp",
  autoFlip = true,
  className = "",
}) {
  return (
    <section className={`lanyard-card-container ${className}`} aria-label="Interactive 3D identity card">
      <div className="lanyard-viewport">
        <Canvas
          dpr={[1, 1.8]}
          camera={{ position: [0, 0, 5.4], fov: 34 }}
          gl={{ alpha: true, antialias: true }}
          onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
        >
          <ambientLight intensity={1.5} />
          <directionalLight position={[3, 4, 5]} intensity={2.2} />
          <pointLight position={[-3, -2, 2]} intensity={1.1} color="#8b5cf6" />
          <Suspense fallback={<Loader />}>
            <LanyardScene frontImage={frontImage} backImage={backImage} strapImage={strapImage} autoFlip={autoFlip} />
            <Environment preset="city" />
          </Suspense>
        </Canvas>
      </div>
    </section>
  );
}
