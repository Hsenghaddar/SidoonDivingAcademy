import * as THREE from 'three'

const journey = [
  [0, 0, .5, 5], [2, -.5, -2, -4], [5, -.9, -5, -16], [8, .8, -8, -30],
  [12, 1.6, -12, -48], [16, -1.2, -16, -65], [20, -2.2, -20, -85],
  [24, .5, -24, -103], [28, 4, -28, -123], [32, 9, -32, -145],
  [36, 17, -36, -163], [40, 15, -40, -195],
]
const clamp = THREE.MathUtils.clamp
const smooth = THREE.MathUtils.smoothstep
const mix = THREE.MathUtils.lerp

function seededRandom(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function seabed(x, z) {
  const distance = Math.max(0, -z)
  const shelf = -21 - distance * .131
  const lateralRidge = Math.pow(Math.min(Math.abs(x) / 29, 1), 2) * (3 + 4 * Math.sin(z * .074) ** 2)
  return shelf + lateralRidge + Math.sin(x * .21 + z * .16) * .6
    + Math.sin(z * .103 - x * .087) * 1.15 + Math.sin(x * .82 - z * .55) * .25
}

function makeTerrain() {
  const geometry = new THREE.PlaneGeometry(128, 282, 82, 144)
  geometry.rotateX(-Math.PI / 2)
  geometry.translate(0, 0, -112)
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    position.setY(i, seabed(position.getX(i), position.getZ(i)))
  }
  geometry.computeVertexNormals()
  return geometry
}

const waterVertex = `
  varying vec3 world;
  void main() {
    world = (modelMatrix * vec4(position, 1.)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.);
  }
`
const waterFragment = `
  uniform float clockTime;
  uniform float cameraDepth;
  varying vec3 world;
  void main() {
    vec2 p = world.xz;
    float a = sin(p.x * .8 + p.y * .65 + clockTime * .72);
    float b = cos(p.x * .63 - p.y * 1.5 - clockTime * .87 + a);
    float c = sin(p.x * 2.2 + p.y * 1.7 - clockTime * .5);
    float distanceToViewer = distance(world, cameraPosition);
    float sheen = pow(max(0., (a * .25 + b * .44 + c * .31 + 1.) * .5), 3.);
    vec3 color = mix(vec3(.035,.29,.39), vec3(.63,.87,.91), sheen);
    float opacity = (1. - smoothstep(31., 100., distanceToViewer)) * (1. - smoothstep(1., 16., cameraDepth));
    gl_FragColor = vec4(color, opacity * smoothstep(-.3, 3., cameraDepth) * (.1 + sheen * .21));
  }
`

const rayVertex = `
  varying vec2 screenUV;
  void main() {
    screenUV = uv;
    gl_Position = vec4(position.xy, 0., 1.);
  }
`
const rayFragment = `
  uniform float clockTime;
  uniform float cameraDepth;
  varying vec2 screenUV;
  void main() {
    vec2 pt = screenUV - vec2(.76, 1.13);
    float radius = length(pt);
    float angle = atan(pt.x, -pt.y);
    float primary = sin(angle * 28. + sin(angle * 23. + clockTime * .16) * 2.3);
    float secondary = cos(angle * 77. - clockTime * .16 + sin(angle * 39.));
    float shafts = pow(.5 + .5 * (primary * .72 + secondary * .28), 5.);
    float falloff = (1. - smoothstep(.13, 1.1, radius)) * smoothstep(.2, .93, screenUV.y);
    float light = mix(.135, .009, smoothstep(2., 30., cameraDepth));
    gl_FragColor = vec4(.60, .88, 1., shafts * falloff * light);
  }
`

const particleVertex = `
  uniform float scale;
  attribute float radius;
  varying float eyeDistance;
  void main() {
    vec4 eye = modelViewMatrix * vec4(position, 1.);
    eyeDistance = max(1., -eye.z);
    gl_PointSize = clamp(radius * scale / eyeDistance, 1., 34.);
    gl_Position = projectionMatrix * eye;
  }
`
const particleFragment = `
  uniform bool bubbles;
  varying float eyeDistance;
  void main() {
    vec2 p = gl_PointCoord - .5;
    float d = length(p);
    float alpha;
    if (bubbles) {
      float rim = smoothstep(.30,.43,d) * (1. - smoothstep(.43,.5,d));
      float sparkle = 1. - smoothstep(.016,.15,length(p - vec2(-.19,-.21)));
      alpha = rim * .62 + sparkle * .85;
    } else {
      alpha = (1. - smoothstep(.02,.48,d)) * .32;
    }
    alpha *= (1. - smoothstep(18., 68., eyeDistance)) * smoothstep(1.2, 4., eyeDistance);
    gl_FragColor = vec4(.74,.89,1.,alpha);
  }
`

function cloud(count, bubbles, seed) {
  const random = seededRandom(seed)
  const positions = new Float32Array(count * 3)
  const radius = new Float32Array(count)
  const base = Array.from({ length: count }, () => [
    (random() - .5) * 82, random() * 145, random() * 261 - 246, .28 + random() * .78,
  ])
  for (let i = 0; i < count; i++) radius[i] = bubbles ? .06 + random() * .13 : .028 + random() * .043

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage))
  geometry.setAttribute('radius', new THREE.BufferAttribute(radius, 1))
  const material = new THREE.ShaderMaterial({
    uniforms: { scale: { value: 550 }, bubbles: { value: bubbles } },
    vertexShader: particleVertex, fragmentShader: particleFragment, transparent: true, depthWrite: false,
  })
  const points = new THREE.Points(geometry, material)
  points.frustumCulled = false

  return {
    points,
    update(time) {
      for (let i = 0; i < count; i++) {
        const [x, y, z, speed] = base[i]
        const rise = y + time * speed * (bubbles ? 1.5 : .19)
        const offset = 3 * i
        positions[offset] = x + Math.sin(time * speed + i) * (bubbles ? .38 : .16)
        positions[offset + 1] = (rise % 55) - 55
        positions[offset + 2] = z + Math.sin(time * .18 + i) * .45
      }
      geometry.attributes.position.needsUpdate = true
    },
  }
}

export function createDiveScene(canvas, asset) {
  const compact = matchMedia('(pointer: coarse), (max-width: 700px)').matches
  const context = canvas.getContext('webgl2', { antialias: false, alpha: false })
  if (!context) throw new Error('WebGL 2 unavailable')

  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: false, powerPreference: 'default' })
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(58, 1, .16, 245)
  const route = new THREE.CatmullRomCurve3(journey.map(([, x, y, z]) => new THREE.Vector3(x, y, z)))
  const loader = new THREE.TextureLoader()
  const textures = new Map()
  const textureJobs = new Map()
  const geometryResources = new Set()
  const materialResources = new Set()
  let disposed = false
  function texture(name) {
    if (textureJobs.has(name)) return textureJobs.get(name)
    const result = loader.loadAsync(asset(name)).then((image) => {
      if (disposed) {
        image.dispose()
        return null
      }
      image.colorSpace = THREE.SRGBColorSpace
      image.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
      textures.set(name, image)
      return image
    })
    textureJobs.set(name, result)
    return result
  }

  function mesh(geometry, material) {
    geometryResources.add(geometry)
    materialResources.add(material)
    const item = new THREE.Mesh(geometry, material)
    scene.add(item)
    return item
  }

  const shades = [new THREE.Color('#39a3b6'), new THREE.Color('#0a6681'), new THREE.Color('#12425a'), new THREE.Color('#082638')]
  scene.background = new THREE.Color()
  scene.fog = new THREE.FogExp2('#246a85', .019)

  const sunlight = new THREE.DirectionalLight('#b3deef', 2.5)
  sunlight.position.set(-20, 40, 5)
  scene.add(new THREE.HemisphereLight('#b6e7ec', '#253342', 1.35), sunlight)

  const terrain = mesh(makeTerrain(), new THREE.MeshStandardMaterial({ color: '#9aafa9', roughness: .98, transparent: true }))
  terrain.visible = false
  terrain.renderOrder = -1
  // World-space caustics stay fixed to the limestone as the viewer moves.
  terrain.material.onBeforeCompile = (shader) => {
    shader.uniforms.diveTime = waterUniforms.clockTime
    shader.uniforms.diveDepth = waterUniforms.cameraDepth
    shader.vertexShader = 'varying vec3 vSeafloor;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nvSeafloor = (modelMatrix * vec4(position, 1.)).xyz;',
    )
    shader.fragmentShader = 'uniform float diveTime; uniform float diveDepth; varying vec3 vSeafloor;\n' + shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `float a = sin(vSeafloor.x * 1.27 + vSeafloor.z * .74 + sin(vSeafloor.z * 1.5 - diveTime * .37));
       float b = sin(vSeafloor.z * 1.35 - vSeafloor.x * .75 + sin(vSeafloor.x * .7 + diveTime * .25));
       float caustic = pow(max(0., 1. - abs(a + b)), 12.) * (1. - smoothstep(7., 36., diveDepth));
       gl_FragColor.rgb += vec3(.031,.056,.060) * caustic;
       gl_FragColor.a *= (1. - smoothstep(25., 80., distance(vSeafloor, cameraPosition)));
       #include <dithering_fragment>`,
    )
  }

  const waterUniforms = { clockTime: { value: 0 }, cameraDepth: { value: 0 } }
  const water = mesh(new THREE.PlaneGeometry(290, 280), new THREE.ShaderMaterial({
    uniforms: waterUniforms, vertexShader: waterVertex, fragmentShader: waterFragment,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
  }))
  water.rotation.x = -Math.PI / 2
  water.position.set(0, 0, -92)
  water.renderOrder = 2

  const light = mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: waterUniforms, vertexShader: rayVertex, fragmentShader: rayFragment,
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  }))
  light.renderOrder = 4
  light.frustumCulled = false

  const backdropGeometry = new THREE.PlaneGeometry()
  function backdrop() {
    const plane = mesh(backdropGeometry, new THREE.MeshBasicMaterial({
      fog: false, depthWrite: false, transparent: true, opacity: 0,
    }))
    plane.renderOrder = -2
    plane.visible = false
    return plane
  }
  const surface = backdrop()
  const distance = backdrop()
  distance.renderOrder = -3
  let wreck
  const ready = texture('surface.jpg').then((map) => {
    if (!map) return
    surface.material.map = map
    surface.material.needsUpdate = true
    surface.visible = true
  })

  const random = seededRandom(9071)
  const cardGeometry = new THREE.PlaneGeometry()
  const fish = []
  const scenery = []
  const fishSchools = [
    { z: -24, y: -7, x: 5, count: 15, kind: 'sardines' },
    { z: -41, y: -10, x: -5, count: 19, kind: 'seabream' },
    { z: -64, y: -15, x: 8, count: 18, kind: 'sardines' },
    { z: -83, y: -18, x: -9, count: 14, kind: 'seabream' },
    { z: -111, y: -26, x: 12, count: 8, kind: 'grouper' },
    { z: -143, y: -29, x: -7, count: 16, kind: 'sardines' },
    { z: -186, y: -39, x: 6, count: 12, kind: 'seabream' },
    { z: -214, y: -42, x: 7, count: 16, kind: 'sardines' },
  ]

  function populateFish(kind, map) {
    const material = new THREE.MeshBasicMaterial({
      map, transparent: true, alphaTest: .14, depthWrite: false, side: THREE.DoubleSide, color: '#cae5ed',
    })
    const aspect = map.image.width / map.image.height
    for (const school of fishSchools.filter((group) => group.kind === kind)) {
      const phase = random() * 6.28
      const speed = (school.x < 0 ? -1 : 1) * (.34 + random() * .15)
      for (let i = 0; i < school.count * (compact ? .56 : 1); i++) {
        const item = mesh(cardGeometry, material)
        const length = (.43 + random() * .55) * (kind === 'grouper' ? 1.48 : 1)
        item.scale.set(length, length / aspect, 1)
        fish.push({ item, length, x: school.x + (random() - .5) * 15, y: school.y + (random() - .5) * 4,
          z: school.z + (random() - .5) * 12, speed, phase: phase + random() * .7, roll: random() * 6.28 })
      }
    }
  }

  function populateRocks(name, map) {
    const aspect = map.image.width / map.image.height
    const material = new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, alphaTest: .22,
      color: '#99bbc3', depthWrite: false, transparent: true })
    scenery.push(material)
    const vegetation = name === 'seagrass'
    const ledge = name === 'ledge'
    const count = vegetation ? 38 : ledge ? 12 : 19
    for (let i = 0; i < count; i++) {
      const z = -39 - (i + random()) * 206 / count
      const side = i % 2 ? 1 : -1
      const corridor = z > -145 ? 0 : 16
      const x = corridor + side * (7 + random() * (vegetation ? 24 : 34))
      const span = vegetation ? 1.3 + random() * 2.8 : 4.5 + random() * (ledge ? 14 : 11)
      const height = span / aspect
      const item = mesh(cardGeometry, material)
      item.scale.set((i % 2 ? -1 : 1) * span, height, 1)
      item.position.set(x, seabed(x, z) + height * .31, z)
      item.rotation.y = (random() - .5) * 1.28
      item.rotation.z = (random() - .5) * .32
    }
  }

  const suspended = cloud(compact ? 190 : 425, false, 32)
  const bubbles = cloud(compact ? 70 : 130, true, 82)
  for (const layer of [suspended, bubbles]) {
    scene.add(layer.points)
    geometryResources.add(layer.points.geometry)
    materialResources.add(layer.points.material)
  }

  const depthAssets = [
    [2, 'sardines.webp', (map) => populateFish('sardines', map)],
    [4, 'seabream.webp', (map) => populateFish('seabream', map)],
    [4, 'limestone.jpg', (map) => {
      map.wrapS = map.wrapT = THREE.RepeatWrapping
      map.repeat.set(19, 42)
      terrain.material.map = map
      terrain.material.needsUpdate = true
      terrain.visible = true
    }],
    [5, 'outcrop.webp', (map) => populateRocks('outcrop', map)],
    [5, 'seagrass.webp', (map) => populateRocks('seagrass', map)],
    [5, 'deep-water.jpg', (map) => {
      distance.material.map = map
      distance.material.needsUpdate = true
      distance.visible = true
    }],
    [8, 'ledge.webp', (map) => populateRocks('ledge', map)],
    [9, 'grouper.webp', (map) => populateFish('grouper', map)],
    [16, 'wreck.webp', (map) => {
      const material = new THREE.MeshBasicMaterial({ map, alphaTest: .12, side: THREE.DoubleSide, transparent: true, opacity: 0 })
      wreck = mesh(cardGeometry, material)
      const span = 50
      const height = span * map.image.height / map.image.width
      wreck.position.set(-10, seabed(-10, -171) + height * .42, -171)
      wreck.scale.set(span, height, 1)
      wreck.rotation.y = -.20
    }],
  ]
  const failedAssets = new Set()
  let nextAsset = 0
  function prefetch(depth) {
    while (nextAsset < depthAssets.length && depthAssets[nextAsset][0] <= depth) {
      const [, name, place] = depthAssets[nextAsset++]
      texture(name).then((map) => { if (map) place(map) }).catch(() => failedAssets.add(name))
    }
  }

  const gaze = new THREE.Vector3()
  const forward = new THREE.Vector3()
  function projectBackdrop(plane, depth, heightScale, verticalShift) {
    if (!plane.visible) return
    camera.getWorldDirection(forward)
    plane.position.copy(camera.position).addScaledVector(forward, depth)
    plane.position.y += verticalShift
    plane.quaternion.copy(camera.quaternion)
    const height = 2 * depth * Math.tan(THREE.MathUtils.degToRad(camera.fov * .5)) * heightScale
    const aspect = plane.material.map.image.width / plane.material.map.image.height
    const scale = Math.max(height, height * camera.aspect / aspect)
    plane.scale.set(scale * aspect, scale, 1)
  }

  function resize() {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    if (!width || !height) return
    camera.aspect = width / height
    camera.fov = camera.aspect < .85 ? 68 : 58
    camera.updateProjectionMatrix()
    const ratio = Math.min(window.devicePixelRatio, compact ? 1 : 1.35, 1700 / width)
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    for (const layer of [suspended, bubbles]) layer.points.material.uniforms.scale.value = height * ratio
  }

  function render(depth, time) {
    const i = clamp(journey.findLastIndex(([at]) => at <= depth), 0, journey.length - 2)
    const fraction = (depth - journey[i][0]) / (journey[i + 1][0] - journey[i][0])
    const t = (i + fraction) / (journey.length - 1)
    route.getPoint(t, camera.position)
    gaze.set(
      camera.position.x * .76 - 8 * smooth(depth, 27, 37),
      camera.position.y - mix(.65, 6.3, smooth(depth, 3, 18)) + 1.5 * smooth(depth, 29, 40),
      camera.position.z - 23,
    )
    camera.lookAt(gaze)

    scene.background.copy(shades[0]).lerp(shades[1], smooth(depth, 1, 12))
      .lerp(shades[2], smooth(depth, 12, 27)).lerp(shades[3], smooth(depth, 24, 40))
    scene.fog.color.copy(scene.background)
    scene.fog.density = mix(.014, .017, smooth(depth, 6, 40))
    sunlight.intensity = mix(2.0, .53, smooth(depth, 7, 40))
    waterUniforms.clockTime.value = time
    waterUniforms.cameraDepth.value = depth
    surface.material.opacity = 1 - smooth(depth, 1.1, 7)
    distance.material.opacity = (.8 - .15 * smooth(depth, 20, 33)) * smooth(depth, 3, 9) + .18 * smooth(depth, 35, 40)
    distance.material.color.setScalar(mix(.85, .48, smooth(depth, 9, 40)))
    terrain.material.opacity = smooth(depth, 4, 10) * (1 - .16 * smooth(depth, 33, 40))
    terrain.material.depthWrite = terrain.material.opacity > .9
    for (const material of scenery) material.opacity = smooth(depth, 6, 11)
    if (wreck) {
      wreck.material.opacity = smooth(depth, 24, 31)
      wreck.material.depthWrite = wreck.material.opacity > .85
    }
    projectBackdrop(surface, 120, 1.25, 1)
    projectBackdrop(distance, 116, 1.2, -9 + 5 * smooth(depth, 33, 40))
    prefetch(depth + 4)
    for (const { item, length, x, y, z, speed, phase, roll } of fish) {
      item.visible = depth > 3 && z < camera.position.z + 3
      const orbit = time * speed + phase
      item.position.set(x + Math.sin(orbit) * 4, y + Math.sin(time * .65 + roll) * .26,
        z + Math.cos(orbit) * 2.2)
      item.scale.x = length * Math.tanh(4 * Math.cos(orbit) * Math.sign(speed))
      item.rotation.y = Math.sin(orbit) * .3 + Math.sin(time * 3.6 + roll) * .15
      item.rotation.z = Math.sin(time * 1.3 + roll) * .09
    }
    suspended.update(time)
    bubbles.update(time)
    renderer.render(scene, camera)
    if (failedAssets.size) canvas.dataset.unavailableAssets = [...failedAssets].join(', ')
  }

  resize()
  return {
    ready, render, resize,
    dispose() {
      if (disposed) return
      disposed = true
      for (const value of textures.values()) value.dispose()
      for (const value of geometryResources) value.dispose()
      for (const value of materialResources) value.dispose()
      renderer.dispose()
    },
  }
}
