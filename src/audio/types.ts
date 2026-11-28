export interface AlignedWord {w: string; startFrame: number; endFrame: number; matched: boolean}
export interface AlignedSentence {i: string; t: string; startFrame: number; endFrame: number; conf: number; words: AlignedWord[]}
export interface Alignment {id: string; fps: number; durationFrames: number; conf: number; lowConf: string[]; sentences: AlignedSentence[]}
