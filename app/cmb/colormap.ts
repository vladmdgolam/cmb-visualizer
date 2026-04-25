import * as THREE from 'three'

// Stops baked from the Blender Color Ramp on Visualizer_CMB → Color Ramp.
// Interpolation: LINEAR, mode: RGB.
const RAMP: Array<{ pos: number; color: [number, number, number] }> = [
  { pos: 0.03636, color: [0.0, 0.0036, 0.1652] },
  { pos: 0.08182, color: [0.0, 0.0, 1.0] },
  { pos: 0.5, color: [0.0, 1.0, 0.0] },
  { pos: 0.91818, color: [1.0, 0.0, 0.0015] },
  { pos: 0.95455, color: [0.3255, 0.0, 0.00067] },
]

export function buildRampLUT(width = 256): THREE.DataTexture {
  const data = new Uint8Array(width * 4)
  for (let i = 0; i < width; i++) {
    const f = i / (width - 1)
    let c: [number, number, number]
    if (f <= RAMP[0].pos) {
      c = RAMP[0].color
    } else if (f >= RAMP[RAMP.length - 1].pos) {
      c = RAMP[RAMP.length - 1].color
    } else {
      let lo = 0
      while (lo < RAMP.length - 1 && RAMP[lo + 1].pos < f) lo++
      const a = RAMP[lo]
      const b = RAMP[lo + 1]
      const t = (f - a.pos) / (b.pos - a.pos)
      c = [
        a.color[0] + (b.color[0] - a.color[0]) * t,
        a.color[1] + (b.color[1] - a.color[1]) * t,
        a.color[2] + (b.color[2] - a.color[2]) * t,
      ]
    }
    data[i * 4 + 0] = Math.round(c[0] * 255)
    data[i * 4 + 1] = Math.round(c[1] * 255)
    data[i * 4 + 2] = Math.round(c[2] * 255)
    data[i * 4 + 3] = 255
  }
  const tex = new THREE.DataTexture(data, width, 1, THREE.RGBAFormat)
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.wrapS = THREE.ClampToEdgeWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}
