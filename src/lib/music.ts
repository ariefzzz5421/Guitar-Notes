const NOTES = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
const FLAT: Record<string,string> = {Db:"C#",Eb:"D#",Gb:"F#",Ab:"G#",Bb:"A#"};
export function parseChord(chord: string) {
  const [main, bass] = chord.split("/");
  const m = main.match(/^([A-G][#b]?)(.*)$/);
  if (!m) return { root: "C", suffix: "", bass };
  return { root: FLAT[m[1]] || m[1], suffix: m[2] || "", bass };
}
export function transposeChord(chord: string, semis: number): string {
  if (!semis) return chord;
  const { root, suffix, bass } = parseChord(chord);
  const shift = (n: string) => NOTES[(NOTES.indexOf(FLAT[n] || n) + semis % 12 + 12) % 12];
  return shift(root) + suffix + (bass ? "/" + shift(bass) : "");
}
export const transposeKey = (key: string, semis: number) =>
  key.replace(/[A-G][#b]?/g, n => NOTES[(NOTES.indexOf(FLAT[n] || n) + semis % 12 + 12) % 12]);

// frets [lowE,A,D,G,B,highE], -1 = mute
const OPEN: Record<string, number[]> = {
  C:[-1,3,2,0,1,0], Cm:[-1,3,5,5,4,3], "C#":[-1,4,3,1,2,1], D:[-1,-1,0,2,3,2],
  Dm:[-1,-1,0,2,3,1], E:[0,2,2,1,0,0], Em:[0,2,2,0,0,0], F:[1,3,3,2,1,1],
  Fm:[1,3,3,1,1,1], G:[3,2,0,0,0,3], Gm:[3,5,5,3,3,3], A:[-1,0,2,2,2,0],
  Am:[-1,0,2,2,1,0], B:[-1,2,4,4,4,2], Bm:[-1,2,4,4,3,2], Bb:[-1,1,3,3,3,1],
  "F#m":[2,4,4,2,2,2], "C#m":[-1,4,6,6,5,4], "G#m":[4,6,6,4,4,4], "D#m":[-1,6,8,8,7,6],
  "A#m":[-1,1,3,3,2,1], "D/F#":[2,0,0,2,3,2], "G/B":[-1,2,0,0,0,3], "E/G#":[4,2,2,1,0,0],
  "A/C#":[-1,4,2,2,2,0], "G/Bb":[-1,1,0,0,0,3],
};
const SUFFIX_SHAPES: Record<string, (r:number)=>number[]> = {
  "": r => barre(r, false), m: r => barre(r, true),
  "7": r => barre7(r), maj7: r => barre(r,false), m7: r => barre(r,true),
  sus2: r => barre(r,false), sus4: r => barre(r,false), add9: r => barre(r,false),
  "11": r => barre(r,true), "6": r => barre(r,false), dim: r => barre(r,true),
  "5": r => power(r),
};
function barre(rootIdx: number, minor: boolean): number[] {
  // E-shape barre: root on low E string; E=4
  const f = ((rootIdx - 4) % 12 + 12) % 12;
  if (f === 0) return minor ? [0,2,2,0,0,0] : [0,2,2,1,0,0];
  return [f, f+2, f+2, f+(minor?0:1), f, f];
}
function barre7(rootIdx: number): number[] {
  const f = ((rootIdx - 4) % 12 + 12) % 12;
  if (f === 0) return [0,2,0,1,0,0];
  return [f, f+2, f, f+1, f, f];
}
function power(rootIdx: number): number[] {
  const f = ((rootIdx - 4) % 12 + 12) % 12;
  return [f, f+2, f+2, -1, -1, -1];
}
export function chordShape(chord: string): number[] {
  if (OPEN[chord]) return OPEN[chord];
  const { root, suffix } = parseChord(chord);
  const base = root + suffix.replace(/^(maj7|m7|sus2|sus4|add9|11|7|6|5|m|dim).*$/, "$1");
  if (OPEN[base]) return OPEN[base];
  const fn = SUFFIX_SHAPES[suffix] || SUFFIX_SHAPES[suffix.replace(/[^a-z0-9]/gi,"")] || SUFFIX_SHAPES[""];
  return fn(NOTES.indexOf(root));
}
export const OPEN_MIDI = [40, 45, 50, 55, 59, 64]; // E A D G B e
export function capoSuggestion(chords: string[]): string | null {
  const hard = chords.filter(c => /^(F|Bb|B|F#|C#|G#|D#|A#)/.test(c));
  if (!hard.length) return null;
  return "Banyak barre — coba transpose turun lalu capo, atau geser chord sampai bentuknya open (C, G, Am, Em, D).";
}
