'use client'

import { useEffect, useMemo, useState } from 'react'
import * as THREE from 'three/webgpu'
import { attribute, uniform, texture, vec2, float } from 'three/tsl'

import { buildRampLUT } from './colormap'

type Meta = {
  vertexCount: number
  tempMin: number
  tempMax: number
  tempMean: number
}

type CMBData = {
  positions: Float32Array
  temp: Float32Array
  meta: Meta
}

async function loadCMB(): Promise<CMBData> {
  const [posRes, tempRes, metaRes] = await Promise.all([
    fetch('/cmb/positions.bin'),
    fetch('/cmb/temp.bin'),
    fetch('/cmb/meta.json'),
  ])
  const [posBuf, tempBuf, meta] = await Promise.all([
    posRes.arrayBuffer(),
    tempRes.arrayBuffer(),
    metaRes.json(),
  ])
  return {
    positions: new Float32Array(posBuf),
    temp: new Float32Array(tempBuf),
    meta: meta as Meta,
  }
}

export function CMBSphere({
  rangeScale = 1,
}: {
  rangeScale?: number
}) {
  const [data, setData] = useState<CMBData | null>(null)

  useEffect(() => {
    let alive = true
    loadCMB().then((d) => {
      if (alive) setData(d)
    })
    return () => {
      alive = false
    }
  }, [])

  const lut = useMemo(() => buildRampLUT(256), [])

  const { geometry, material, uniforms } = useMemo(() => {
    if (!data) return { geometry: null, material: null, uniforms: null }

    const geom = new THREE.BufferGeometry()
    geom.setAttribute('position', new THREE.BufferAttribute(data.positions, 3))
    geom.setAttribute('temp', new THREE.BufferAttribute(data.temp, 1))
    geom.computeVertexNormals()

    const tempMin = uniform(data.meta.tempMin)
    const tempMax = uniform(data.meta.tempMax)

    const t = attribute('temp', 'float')
    const range = tempMax.sub(tempMin)
    const fac = t.sub(tempMin).div(range).clamp(0, 1)
    const colorNode = texture(lut, vec2(fac, float(0.5))).rgb

    const mat = new THREE.MeshBasicNodeMaterial()
    mat.colorNode = colorNode
    mat.side = THREE.DoubleSide

    return {
      geometry: geom,
      material: mat,
      uniforms: { tempMin, tempMax, originalMin: data.meta.tempMin, originalMax: data.meta.tempMax },
    }
  }, [data, lut])

  useEffect(() => {
    if (!uniforms) return
    const half = ((uniforms.originalMax - uniforms.originalMin) / 2) * rangeScale
    const mid = (uniforms.originalMax + uniforms.originalMin) / 2
    uniforms.tempMin.value = mid - half
    uniforms.tempMax.value = mid + half
  }, [uniforms, rangeScale])

  if (!geometry || !material) return null

  return <mesh geometry={geometry} material={material} />
}
