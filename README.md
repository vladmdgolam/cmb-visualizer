# cmb-visualizer

[![cmb-visualizer preview](preview.png)](https://cmb-visualizer.vercel.app/)

WebGPU + TSL port of a Blender Geometry Nodes graph that visualizes a HEALPix sphere temperature field (CMB-style).

The Blender side is built on the workflow described in [Cosmology with Geometry Nodes](https://www.blender.org/user-stories/cosmology-with-geometry-nodes/) on blender.org — a HEALPix sphere with a per-face `temp` attribute, mapped through a Color Ramp.

Live: <https://cmb-visualizer.vercel.app/>

The original `Visualizer_CMB` GN graph reads a per-face `temp` attribute, maps it to `[0,1]` against the attribute's min/max, and feeds a Color Ramp. Here the same pipeline runs in a Three.js `MeshBasicNodeMaterial` on WebGPU:

- `temp` is a per-vertex float attribute (after triangulating the original quads non-indexed).
- min/max come from `meta.json` (precomputed at bake time, exposed as TSL uniforms).
- the Blender Color Ramp stops are baked into a 256-px DataTexture used as an LUT.
- the colorNode is `texture(lut, vec2(fac, 0.5)).rgb`.

## Data

`public/cmb/{positions.bin, temp.bin, meta.json}` baked from Blender — see `Visualizer_CMB` node group on `healpix_sphere`.

## Stack

Next.js 16, React 19, R3F 9, Three.js 0.182 (WebGPU), TSL, Leva.

## Dev

```bash
pnpm dev
```
