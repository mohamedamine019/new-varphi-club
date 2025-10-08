// 3D Background Animation using Three.js

// Check if Three.js is loaded
if (window.THREE) {
  const canvas = document.getElementById("bg-canvas")

  // Scene setup
  const scene = new window.THREE.Scene()
  const camera = new window.THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
  const renderer = new window.THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true,
  })

  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

  camera.position.z = 5

  // Create geometric shapes
  const shapes = []
  const geometries = [
    new window.THREE.BoxGeometry(0.5, 0.5, 0.5),
    new window.THREE.TetrahedronGeometry(0.4),
    new window.THREE.OctahedronGeometry(0.4),
    new window.THREE.IcosahedronGeometry(0.4),
    new window.THREE.TorusGeometry(0.3, 0.1, 16, 100),
  ]

  // Material with transparency
  const material = new window.THREE.MeshBasicMaterial({
    color: 0x00a3ff,
    wireframe: true,
    transparent: true,
    opacity: 0.3,
  })

  // Create multiple shapes
  for (let i = 0; i < 15; i++) {
    const geometry = geometries[Math.floor(Math.random() * geometries.length)]
    const mesh = new window.THREE.Mesh(geometry, material.clone())

    // Random position
    mesh.position.x = (Math.random() - 0.5) * 10
    mesh.position.y = (Math.random() - 0.5) * 10
    mesh.position.z = (Math.random() - 0.5) * 10

    // Random rotation speed
    mesh.userData = {
      rotationSpeed: {
        x: (Math.random() - 0.5) * 0.02,
        y: (Math.random() - 0.5) * 0.02,
        z: (Math.random() - 0.5) * 0.02,
      },
      floatSpeed: Math.random() * 0.5 + 0.5,
      floatOffset: Math.random() * Math.PI * 2,
    }

    shapes.push(mesh)
    scene.add(mesh)
  }

  // Mouse movement effect
  let mouseX = 0
  let mouseY = 0

  document.addEventListener("mousemove", (event) => {
    mouseX = (event.clientX / window.innerWidth) * 2 - 1
    mouseY = -(event.clientY / window.innerHeight) * 2 + 1
  })

  // Scroll effect
  let scrollY = 0
  window.addEventListener("scroll", () => {
    scrollY = window.pageYOffset
  })

  // Animation loop
  let time = 0
  function animate() {
    window.requestAnimationFrame(animate)
    time += 0.01

    shapes.forEach((shape, index) => {
      // Rotation
      shape.rotation.x += shape.userData.rotationSpeed.x
      shape.rotation.y += shape.userData.rotationSpeed.y
      shape.rotation.z += shape.userData.rotationSpeed.z

      // Floating motion
      const floatY = Math.sin(time * shape.userData.floatSpeed + shape.userData.floatOffset) * 0.5
      shape.position.y += floatY * 0.01

      // Mouse parallax
      shape.position.x += (mouseX * 0.5 - shape.position.x) * 0.01
      shape.position.y += (mouseY * 0.5 - shape.position.y) * 0.01

      // Scroll parallax
      shape.position.y += scrollY * 0.0001
    })

    // Camera movement
    camera.position.x += (mouseX * 0.5 - camera.position.x) * 0.05
    camera.position.y += (mouseY * 0.5 - camera.position.y) * 0.05
    camera.lookAt(scene.position)

    renderer.render(scene, camera)
  }

  animate()

  // Handle window resize
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(window.innerWidth, window.innerHeight)
  })

  // Reduce complexity on mobile devices
  if (window.innerWidth < 768) {
    shapes.forEach((shape, index) => {
      if (index > 7) {
        scene.remove(shape)
      }
    })
  }

  // Pause animation when tab is not visible (performance)
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      renderer.setAnimationLoop(null)
    } else {
      renderer.setAnimationLoop(animate)
    }
  })
}
