import {z} from 'zod';
import {TRANSITION_NAMES} from '../transitions/presentations';

export const STYLE_NAMES = ['cinematic', 'editorial', 'minimalist', 'documentary', 'premium', 'infographic', 'technical', 'abstract', 'dramatic', 'illustrative', 'experimental'] as const;
export const SCENE_KINDS = ['open', 'kinetic', 'process', 'data', 'comparison', 'timeline', 'mockup', 'problem', 'solution', 'reveal', 'illustration', 'editorial', 'minimal', 'cta'] as const;
export const MOVES = ['push', 'pull', 'panLeft', 'panRight', 'tiltUp', 'tiltDown', 'drift', 'static'] as const;
export const SFX_NAMES = ['whoosh', 'swish', 'click', 'pop', 'tick', 'thud', 'chime', 'blip', 'flip'] as const;

/** Cümle referansı: "s12". Metin plana kopyalanmaz; render'da data/scripts'ten okunur. */
export const SentRef = z.string().regex(/^s\d+$/);

export const SceneSchema = z.object({
  id: z.string(),
  kind: z.enum(SCENE_KINDS),
  from: SentRef,
  to: SentRef,
  /** kind'a özgü kısa ekran verisi (başlık, adımlar, rakamlar…). Uzun metin YAZMAYIN. */
  props: z.record(z.string(), z.any()).default({}),
  camera: z.object({move: z.enum(MOVES), amount: z.number().optional(), handheld: z.number().optional()}).optional(),
  background: z.enum(['gradient', 'grid', 'aurora', 'paper', 'dots', 'solid']).optional(),
  /** bu sahneye GİRİŞ geçişi (ilk sahnede yok sayılır) */
  transition: z.object({name: z.enum(TRANSITION_NAMES), frames: z.number().int().min(4).max(30).default(14)}).optional(),
  /** ek ses efektleri; at: 'start' | 'wN' (sahnedeki N. kelime) | kare */
  sfx: z.array(z.object({at: z.union([z.literal('start'), z.string().regex(/^w\d+$/), z.number()]), name: z.enum(SFX_NAMES), gain: z.number().optional()})).default([]),
  /** üstte vurgulanacak kelimeler */
  emphasize: z.array(z.string()).default([]),
});

export const PlanSchema = z.object({
  id: z.string(),
  style: z.enum(STYLE_NAMES).default('cinematic'),
  topic: z.string().optional(),
  format: z.object({width: z.number().default(1920), height: z.number().default(1080), fps: z.number().default(30)}).default({width: 1920, height: 1080, fps: 30}),
  subtitles: z.object({enabled: z.boolean().default(true), wordsPerPage: z.number().default(7), box: z.boolean().default(true)}).default({enabled: true, wordsPerPage: 7, box: true}),
  scenes: z.array(SceneSchema).min(1),
  endScreen: z.object({id: z.string().nullable()}).optional(),
});
export type Plan = z.infer<typeof PlanSchema>;
export type Scene = z.infer<typeof SceneSchema>;
export type SceneKind = (typeof SCENE_KINDS)[number];
