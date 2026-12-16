// Rebuild the controlled loader from the same Eavilo artwork as the looping image.
// Its path classes encode the start (tenths) and end (whole percent) of each piece.
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { format } from 'prettier'

const svg = await readFile(new URL('../src/assets/loader.svg', import.meta.url), 'utf8')
const clips = [...svg.matchAll(/<clipPath [^>]+><path d="([^"]+)"/g)]
const paths = (group) => [...group.matchAll(/<path [^>]*d="([^"]+)"/g)].map(([, d]) => d).join('')
const wire = paths(svg.match(/<g stroke="#FFFFFF" stroke-width="1.25"[^>]*>(.*?)<\/g>/s)[1])
const solid = paths(svg.match(/<g class="[^"]+fixed">(.*?)<\/g>/s)[1])
const pieces = (group) =>
  [...group.matchAll(/<path class="[^"]+c(\d+)i(\d+)" d="([^"]+)"/g)].map(([, a, b, d]) => [
    Number(a) / 10 || 0.8,
    Number(b),
    d,
  ])
const faces = [
  ...svg.matchAll(/<g fill="#FFFFFF" clip-path="[^"]+">\s*<g [^>]+>(.*?)<\/g>(.*?)<\/g>/gs),
].map(([, frame, fill], index) => ({ clip: clips[index][1], frame: pieces(frame), fill: pieces(fill) }))
assert.equal(faces.length, 4)
assert.equal(
  faces.reduce((n, f) => n + f.frame.length + f.fill.length, 0),
  422,
)
assert.ok(wire && solid)

const source = `// Generated from src/assets/loader.svg by node tools/truss.mjs. See BRANDING.md.
export type Piece = [start: number, end: number, path: string]
type Face = { clip: string; frame: Piece[]; fill: Piece[] }
export const outline: string = ${JSON.stringify(wire)}
export const complete: string = ${JSON.stringify(solid)}
export const faces: Face[] = ${JSON.stringify(faces)}
`
await writeFile(
  new URL('../src/components/truss.ts', import.meta.url),
  await format(source, { parser: 'typescript', semi: false, singleQuote: true, printWidth: 105 }),
)
// The browser may ignore prefers-reduced-motion inside an external SVG.
// Keep a still of the final frame with exactly the same viewBox.
const viewBox = svg.match(/viewBox="([^"]+)"/)[1]
await writeFile(
  new URL('../src/assets/loader-still.svg', import.meta.url),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">\n<path fill="#FFFFFF" d="${solid}"/>\n</svg>\n`,
)
