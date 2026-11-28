import type {EaseName} from './ease';

export type StyleName =
  | 'cinematic' | 'editorial' | 'minimalist' | 'documentary' | 'premium' | 'infographic'
  | 'technical' | 'abstract' | 'dramatic' | 'illustrative' | 'experimental';

export interface Palette {
  bg: string; bg2: string; fg: string; muted: string;
  accent: string; accent2: string; good: string; bad: string; warn: string; surface: string; line: string;
}
export interface Style {
  name: StyleName;
  palette: Palette;
  fonts: {display: string; body: string; mono: string};
  /** hareket kişiliği */
  motion: {enter: EaseName; exit: EaseName; speed: number; stagger: number; spring: 'smooth' | 'snappy' | 'bouncy' | 'heavy'};
  look: {grain: number; vignette: number; glow: number; bgKind: 'gradient' | 'grid' | 'aurora' | 'paper' | 'dots' | 'solid'; radius: number};
  /** önerilen geçiş ailesi (planlayıcı buradan seçer) */
  transitions: string[];
}
const F = {playfair: 'Playfair Display', inter: 'Inter', mono: 'JetBrains Mono'};

export const styles: Record<StyleName, Style> = {
  cinematic: {name: 'cinematic', palette: {bg: '#07090d', bg2: '#10151f', fg: '#f4efe6', muted: '#9aa3b2', accent: '#e8b04a', accent2: '#4aa3e8', good: '#5fd08f', bad: '#ef5b5b', warn: '#f0a23a', surface: '#141a26', line: '#263043'},
    fonts: {display: F.playfair, body: F.inter, mono: F.mono}, motion: {enter: 'out', exit: 'in', speed: 0.9, stagger: 5, spring: 'heavy'},
    look: {grain: 0.07, vignette: 0.55, glow: 0.5, bgKind: 'aurora', radius: 18}, transitions: ['lightSweep', 'blurZoom', 'fade', 'iris']},
  editorial: {name: 'editorial', palette: {bg: '#f3efe7', bg2: '#e8e2d5', fg: '#14120f', muted: '#6b645a', accent: '#c8321f', accent2: '#1f4fc8', good: '#1f8a4c', bad: '#c8321f', warn: '#c27a12', surface: '#fbf8f1', line: '#cfc7b6'},
    fonts: {display: F.playfair, body: F.inter, mono: F.mono}, motion: {enter: 'out', exit: 'inOut', speed: 1, stagger: 4, spring: 'smooth'},
    look: {grain: 0.05, vignette: 0.12, glow: 0, bgKind: 'paper', radius: 6}, transitions: ['slice', 'wipe', 'shapeWipe']},
  minimalist: {name: 'minimalist', palette: {bg: '#fafafa', bg2: '#f0f0f0', fg: '#0d0d0d', muted: '#7a7a7a', accent: '#0d0d0d', accent2: '#2f6bff', good: '#18a058', bad: '#e5484d', warn: '#e08a00', surface: '#ffffff', line: '#e2e2e2'},
    fonts: {display: F.inter, body: F.inter, mono: F.mono}, motion: {enter: 'inOut', exit: 'inOut', speed: 0.85, stagger: 3, spring: 'smooth'},
    look: {grain: 0, vignette: 0, glow: 0, bgKind: 'solid', radius: 14}, transitions: ['fade', 'wipe']},
  documentary: {name: 'documentary', palette: {bg: '#101214', bg2: '#1a1d20', fg: '#ece9e2', muted: '#8d9299', accent: '#d9a441', accent2: '#6aa6a1', good: '#74b88b', bad: '#d4574e', warn: '#d9a441', surface: '#1b1e22', line: '#2c3136'},
    fonts: {display: F.playfair, body: F.inter, mono: F.mono}, motion: {enter: 'inOut', exit: 'inOut', speed: 0.8, stagger: 6, spring: 'smooth'},
    look: {grain: 0.1, vignette: 0.4, glow: 0.15, bgKind: 'gradient', radius: 10}, transitions: ['blurZoom', 'fade', 'slice']},
  premium: {name: 'premium', palette: {bg: '#0b0a10', bg2: '#15131d', fg: '#f7f3ff', muted: '#a79fbd', accent: '#b794ff', accent2: '#ffd37a', good: '#6ee7b7', bad: '#ff6b81', warn: '#ffd37a', surface: '#171421', line: '#2a2540'},
    fonts: {display: F.playfair, body: F.inter, mono: F.mono}, motion: {enter: 'out', exit: 'in', speed: 1, stagger: 4, spring: 'smooth'},
    look: {grain: 0.04, vignette: 0.35, glow: 0.7, bgKind: 'aurora', radius: 22}, transitions: ['lightSweep', 'iris', 'blurZoom']},
  infographic: {name: 'infographic', palette: {bg: '#0f1b2d', bg2: '#16273f', fg: '#f2f6ff', muted: '#8fa3c0', accent: '#2fd0c0', accent2: '#ffb84d', good: '#4ade80', bad: '#ff6b6b', warn: '#ffb84d', surface: '#1a2d49', line: '#2b4468'},
    fonts: {display: F.inter, body: F.inter, mono: F.mono}, motion: {enter: 'snap', exit: 'in', speed: 1.1, stagger: 3, spring: 'snappy'},
    look: {grain: 0.02, vignette: 0.2, glow: 0.25, bgKind: 'grid', radius: 16}, transitions: ['wipe', 'slice', 'shapeWipe']},
  technical: {name: 'technical', palette: {bg: '#0a0f0d', bg2: '#111a16', fg: '#dff5e8', muted: '#7fa391', accent: '#3dffa0', accent2: '#4cc9ff', good: '#3dffa0', bad: '#ff5c7a', warn: '#ffd24c', surface: '#0f1914', line: '#1e3328'},
    fonts: {display: F.mono, body: F.inter, mono: F.mono}, motion: {enter: 'snap', exit: 'in', speed: 1.2, stagger: 2, spring: 'snappy'},
    look: {grain: 0.03, vignette: 0.3, glow: 0.45, bgKind: 'grid', radius: 4}, transitions: ['glitch', 'wipe', 'slice']},
  abstract: {name: 'abstract', palette: {bg: '#120d24', bg2: '#1d1340', fg: '#fff6ff', muted: '#b9a6e8', accent: '#ff5fa2', accent2: '#5ff0ff', good: '#7dffb0', bad: '#ff5f6d', warn: '#ffc857', surface: '#241a4d', line: '#3a2b78'},
    fonts: {display: F.inter, body: F.inter, mono: F.mono}, motion: {enter: 'back', exit: 'in', speed: 1.05, stagger: 4, spring: 'bouncy'},
    look: {grain: 0.05, vignette: 0.3, glow: 0.8, bgKind: 'aurora', radius: 28}, transitions: ['iris', 'shapeWipe', 'blurZoom']},
  dramatic: {name: 'dramatic', palette: {bg: '#050505', bg2: '#120808', fg: '#ffffff', muted: '#a8a0a0', accent: '#ff3b30', accent2: '#ffcc00', good: '#34c759', bad: '#ff3b30', warn: '#ffcc00', surface: '#140b0b', line: '#2e1a1a'},
    fonts: {display: F.playfair, body: F.inter, mono: F.mono}, motion: {enter: 'snap', exit: 'in', speed: 1.25, stagger: 2, spring: 'heavy'},
    look: {grain: 0.1, vignette: 0.7, glow: 0.6, bgKind: 'gradient', radius: 8}, transitions: ['glitch', 'blurZoom', 'lightSweep']},
  illustrative: {name: 'illustrative', palette: {bg: '#fff4e0', bg2: '#ffe7bf', fg: '#2a1f3d', muted: '#7a6a8f', accent: '#ff7a59', accent2: '#3a86ff', good: '#2bb673', bad: '#e63946', warn: '#f4a300', surface: '#fffaf0', line: '#ecd7ae'},
    fonts: {display: F.inter, body: F.inter, mono: F.mono}, motion: {enter: 'back', exit: 'inOut', speed: 1, stagger: 4, spring: 'bouncy'},
    look: {grain: 0.03, vignette: 0.08, glow: 0, bgKind: 'dots', radius: 24}, transitions: ['shapeWipe', 'slice', 'iris']},
  experimental: {name: 'experimental', palette: {bg: '#0d0d0d', bg2: '#1a1a1a', fg: '#f2f2f2', muted: '#8a8a8a', accent: '#c6ff3d', accent2: '#ff3dcb', good: '#c6ff3d', bad: '#ff3d3d', warn: '#ffb03d', surface: '#181818', line: '#333333'},
    fonts: {display: F.mono, body: F.inter, mono: F.mono}, motion: {enter: 'snap', exit: 'in', speed: 1.3, stagger: 2, spring: 'snappy'},
    look: {grain: 0.12, vignette: 0.25, glow: 0.4, bgKind: 'dots', radius: 0}, transitions: ['glitch', 'slice', 'shapeWipe']},
};
export const getStyle = (n: StyleName = 'cinematic') => styles[n];
