// Probes the GPU via a hidden WebGL context and the
// WEBGL_debug_renderer_info extension to read the unmasked
// vendor/renderer strings the browser normally hides.

export function profileGpu() {
  const canvas = document.createElement('canvas')
  const gl =
    canvas.getContext('webgl2') ||
    canvas.getContext('webgl') ||
    canvas.getContext('experimental-webgl')

  if (!gl) {
    return { supported: false, reason: 'WebGL context unavailable' }
  }

  const dbg = gl.getExtension('WEBGL_debug_renderer_info')
  const vendor = dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : null
  const renderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : null

  const result = {
    supported: true,
    api: gl instanceof WebGL2RenderingContext ? 'WebGL 2.0' : 'WebGL 1.0',
    vendor: vendor || gl.getParameter(gl.VENDOR),
    renderer: renderer || gl.getParameter(gl.RENDERER),
    masked: !dbg,
    glslVersion: gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
    maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE),
    maxViewport: gl.getParameter(gl.MAX_VIEWPORT_DIMS),
    maxRenderbuffer: gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
    extensions: (gl.getSupportedExtensions() || []).length,
  }

  // Best-effort cleanup of the throwaway context.
  const lose = gl.getExtension('WEBGL_lose_context')
  if (lose) lose.loseContext()

  return result
}

// Rough family classification from the renderer string — purely cosmetic.
export function classifyGpu(renderer = '') {
  const r = renderer.toLowerCase()
  if (r.includes('apple') || r.includes('m1') || r.includes('m2') || r.includes('m3'))
    return 'Apple M-Series'
  if (r.includes('rtx') || r.includes('geforce')) return 'NVIDIA GeForce'
  if (r.includes('radeon') || r.includes('amd')) return 'AMD Radeon'
  if (r.includes('intel') || r.includes('iris') || r.includes('uhd')) return 'Intel Graphics'
  if (r.includes('adreno')) return 'Qualcomm Adreno'
  if (r.includes('mali')) return 'ARM Mali'
  return 'Generic GPU'
}
