import { WORDS } from './glyphs'
import type { Point } from './math'

// Pulls the letters of a word together until their outlines just cross, in ems.
const TIGHTEN = 0.03

// Every letter of the three words. `x` is its place in the word and `pivot` the point it spins around, in ems.
export const LETTERS = WORDS.flatMap(({ glyphs, width }, word) =>
  glyphs.map((glyph, i) => {
    const next = glyphs[i + 1]?.x ?? width
    const pivot: Point = glyph.dot ? [glyph.dot[0] / 1000, glyph.dot[1] / 1000] : [(next - glyph.x) / 2000, -0.3]
    return { word, x: glyph.x / 1000 - i * TIGHTEN, outline: new Path2D(glyph.d), pivot, dot: Boolean(glyph.dot) }
  }),
)

// The five letters a dot rises from.
export const DOTTED = LETTERS.filter((letter) => letter.dot)
