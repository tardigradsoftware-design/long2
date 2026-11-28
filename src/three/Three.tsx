import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {noise2D} from '@remotion/noise';
import {useStyle} from '../core/context';
import {rand} from '../core/ease';

/** 3D sahne kabuğu: ışık, perspektif kamera, deterministik. Çocuklar `frame`e göre kendini animate eder. */
export const ThreeStage: React.FC<{children: React.ReactNode; fov?: number; camZ?: number; camX?: number; camY?: number; ambient?: number}> = ({children, fov = 40, camZ = 12, camX = 0, camY = 0, ambient = 0.6}) => {
  const {width, height} = useVideoConfig();
  const st = useStyle();
  return (
    <ThreeCanvas width={width} height={height} style={{position: 'absolute', inset: 0}} camera={{fov, position: [camX, camY, camZ], near: 0.1, far: 100}} gl={{alpha: true, antialias: true, preserveDrawingBuffer: true}}>
      <ambientLight intensity={ambient} />
      <directionalLight position={[6, 8, 10]} intensity={2.2} color={'#ffffff'} />
      <pointLight position={[-8, -4, 6]} intensity={60} color={st.palette.accent2} />
      <pointLight position={[8, 4, 4]} intensity={50} color={st.palette.accent} />
      {children}
    </ThreeCanvas>
  );
};

/** Dönen altın paralar (para / birikim metaforu). */
export const Coins3D: React.FC<{count?: number; spread?: number; seed?: number}> = ({count = 14, spread = 9, seed = 5}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const coins = useMemo(() => Array.from({length: count}, (_, i) => ({x: (rand(seed + i) - 0.5) * spread, y0: rand(seed + i * 3) * 12 - 6, z: (rand(seed + i * 7) - 0.5) * 5, s: 0.6 + rand(seed + i * 11) * 0.7, rs: 0.02 + rand(seed + i * 13) * 0.04})), [count, seed, spread]);
  return (
    <>
      {coins.map((c, i) => (
        <mesh key={i} position={[c.x + noise2D('cx' + i, f / 80, 0) * 0.6, ((c.y0 - f * 0.035 * (0.6 + c.s) + 9) % 12) - 6, c.z]} rotation={[Math.PI / 2 + f * c.rs, f * c.rs * 1.7, 0]} scale={c.s}>
          <cylinderGeometry args={[0.8, 0.8, 0.14, 40]} />
          <meshStandardMaterial color={st.palette.warn} metalness={0.9} roughness={0.28} />
        </mesh>
      ))}
    </>
  );
};

/** Süzülen ikosahedron/octahedron kümesi — soyut derinlik arka planı. */
export const FloatingShapes3D: React.FC<{count?: number; seed?: number; wire?: boolean}> = ({count = 10, seed = 2, wire = false}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const items = useMemo(() => Array.from({length: count}, (_, i) => ({x: (rand(seed + i) - 0.5) * 14, y: (rand(seed + i * 3) - 0.5) * 8, z: -rand(seed + i * 5) * 6, s: 0.5 + rand(seed + i * 7) * 1.2, k: i % 3})), [count, seed]);
  const cols = [st.palette.accent, st.palette.accent2, st.palette.fg];
  return (
    <>
      {items.map((it, i) => (
        <mesh key={i} position={[it.x, it.y + Math.sin(f / 40 + i) * 0.4, it.z]} rotation={[f * 0.01 * (i % 3 + 1), f * 0.013, 0]} scale={it.s}>
          {it.k === 0 ? <icosahedronGeometry args={[1, 0]} /> : it.k === 1 ? <octahedronGeometry args={[1, 0]} /> : <torusGeometry args={[0.9, 0.25, 16, 48]} />}
          <meshStandardMaterial color={cols[it.k]} wireframe={wire} metalness={0.4} roughness={0.35} transparent opacity={0.9} />
        </mesh>
      ))}
    </>
  );
};

/** Extrude edilmiş düz blok başlık yerine: basit 3D kutu istifi (çubuk grafik) — veri sahnesi için. */
export const Bars3D: React.FC<{values: number[]; delay?: number}> = ({values, delay = 0}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const max = Math.max(...values);
  return (
    <group rotation={[0.35, -0.5 + Math.sin(f / 90) * 0.08, 0]}>
      {values.map((v, i) => {
        const t = Math.min(1, Math.max(0, (f - delay - i * 5) / 24));
        const e = 1 - Math.pow(1 - t, 3);
        const h = (v / max) * 5 * e + 0.001;
        return (
          <mesh key={i} position={[(i - (values.length - 1) / 2) * 1.5, h / 2 - 2.5, 0]}>
            <boxGeometry args={[1.1, h, 1.1]} />
            <meshStandardMaterial color={i === values.length - 1 ? st.palette.accent : st.palette.accent2} metalness={0.3} roughness={0.4} />
          </mesh>
        );
      })}
    </group>
  );
};
