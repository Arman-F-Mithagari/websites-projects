    // --- Global Configuration & System State ---
    const PARTICLE_COUNT = 20000;
    let scene, camera, renderer, particleSystem, particleGeometry;
    
    let currentPositions = new Float32Array(PARTICLE_COUNT * 3);
    let targetPositions = new Float32Array(PARTICLE_COUNT * 3);
    let colors = new Float32Array(PARTICLE_COUNT * 3);
    let targetColors = new Float32Array(PARTICLE_COUNT * 3);

    let currentShape = 'galaxy';
    let expansionFactor = 1.0;
    let targetZoom = 75;
    let currentZoom = 75;
    let isTwoHandsDetected = false;

    // --- 1. Three.js Engine Setup ---
    function initThree() {
      const container = document.getElementById('canvas-container');

      scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x020205, 0.0015);

      camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
      camera.position.z = currentZoom;

      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      container.appendChild(renderer.domElement);

      particleGeometry = new THREE.BufferGeometry();
      
      generateShape(currentShape);
      
      // Initialize position and color buffers
      for (let i = 0; i < PARTICLE_COUNT * 3; i++) {
        currentPositions[i] = targetPositions[i];
        colors[i] = targetColors[i];
      }

      particleGeometry.setAttribute('position', new THREE.BufferAttribute(currentPositions, 3));
      particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      // Additive Blending Material for glowing WebGL particles
      const particleMaterial = new THREE.PointsMaterial({
        size: 0.75,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });

      particleSystem = new THREE.Points(particleGeometry, particleMaterial);
      scene.add(particleSystem);

      window.addEventListener('resize', onWindowResize);
    }

    // --- 2. Parametric Template Generators ---
    function generateShape(shapeType) {
      const colorObj = new THREE.Color();

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const i3 = i * 3;
        let x = 0, y = 0, z = 0;

        switch (shapeType) {
          case 'galaxy': {
            const arms = 4;
            const armOffset = (i % arms) * ((2 * Math.PI) / arms);
            const radius = Math.pow(Math.random(), 2) * 35;
            const spinAngle = radius * 0.3;
            const totalAngle = armOffset + spinAngle;

            x = Math.cos(totalAngle) * radius + (Math.random() - 0.5) * 2;
            y = (Math.random() - 0.5) * (35 - radius) * 0.15;
            z = Math.sin(totalAngle) * radius + (Math.random() - 0.5) * 2;

            colorObj.setHSL(0.55 + (radius / 35) * 0.3, 0.85, 0.6);
            break;
          }
          case 'torus': {
            const u = Math.random() * Math.PI * 2;
            const v = Math.random() * Math.PI * 2;
            const p = 2, q = 3;
            const r = 18 + 6 * Math.cos(q * u);
            x = r * Math.cos(p * u) + (Math.random() - 0.5) * 1.5;
            y = r * Math.sin(p * u) + (Math.random() - 0.5) * 1.5;
            z = 6 * Math.sin(q * u) + (Math.random() - 0.5) * 1.5;

            colorObj.setHSL((u / (Math.PI * 2)), 0.9, 0.6);
            break;
          }
          case 'heart': {
            const t = Math.PI * (2 * Math.random() - 1);
            const u = Math.PI * (Math.random() - 0.5);
            x = 16 * Math.pow(Math.sin(t), 3);
            y = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);
            z = u * 8;
            x *= 1.1; y *= 1.1; z *= 1.1;
            colorObj.setHSL(0.95 + Math.random() * 0.08, 0.9, 0.6);
            break;
          }
          case 'saturn': {
            if (i < PARTICLE_COUNT * 0.3) {
              const u = Math.random(), v = Math.random();
              const theta = u * 2.0 * Math.PI, phi = Math.acos(2.0 * v - 1.0);
              const r = 9 * Math.cbrt(Math.random());
              x = r * Math.sin(phi) * Math.cos(theta);
              y = r * Math.sin(phi) * Math.sin(theta);
              z = r * Math.cos(phi);
              colorObj.setHSL(0.08 + Math.random() * 0.05, 0.8, 0.6);
            } else {
              const rad = 14 + Math.random() * 20;
              const theta = Math.random() * Math.PI * 2;
              x = rad * Math.cos(theta);
              z = rad * Math.sin(theta);
              y = (Math.random() - 0.5) * 1.2;
              colorObj.setHSL(0.5 + (rad / 34) * 0.3, 0.8, 0.65);
            }
            break;
          }
          case 'flower': {
            const phi = Math.random() * Math.PI * 2;
            const theta = Math.random() * Math.PI;
            const r = 22 * Math.sin(6 * phi) * Math.sin(theta);
            x = r * Math.sin(theta) * Math.cos(phi);
            y = r * Math.sin(theta) * Math.sin(phi);
            z = r * Math.cos(theta);
            colorObj.setHSL(0.82 + Math.random() * 0.12, 0.9, 0.6);
            break;
          }
          case 'fireworks': {
            const u = Math.random(), v = Math.random();
            const theta = u * 2.0 * Math.PI, phi = Math.acos(2.0 * v - 1.0);
            const speed = 5 + Math.random() * 32;
            x = speed * Math.sin(phi) * Math.cos(theta);
            y = speed * Math.sin(phi) * Math.sin(theta);
            z = speed * Math.cos(phi);
            colorObj.setHSL(Math.random(), 0.9, 0.6);
            break;
          }
        }

        targetPositions[i3] = x;
        targetPositions[i3 + 1] = y;
        targetPositions[i3 + 2] = z;

        targetColors[i3] = colorObj.r;
        targetColors[i3 + 1] = colorObj.g;
        targetColors[i3 + 2] = colorObj.b;
      }
    }

    // --- 3. Animation Render Loop ---
    function animate() {
      requestAnimationFrame(animate);

      const pos = particleGeometry.attributes.position.array;
      const col = particleGeometry.attributes.color.array;

      // Smooth position & color target interpolation
      for (let i = 0; i < PARTICLE_COUNT * 3; i++) {
        const target = targetPositions[i] * expansionFactor;
        pos[i] += (target - pos[i]) * 0.04;
        col[i] += (targetColors[i] - col[i]) * 0.04;
      }

      // Camera Zoom Lerp
      currentZoom += (targetZoom - currentZoom) * 0.08;
      camera.position.z = currentZoom;
      document.getElementById('zoom-metric').innerText = `Zoom Distance: ${currentZoom.toFixed(1)}`;

      // Rotation Logic: Pause and lock vertical when two hands are present
      if (!isTwoHandsDetected) {
        particleSystem.rotation.y += 0.003;
        particleSystem.rotation.x += 0.001;
      } else {
        particleSystem.rotation.x = THREE.MathUtils.lerp(particleSystem.rotation.x, 0, 0.1);
        particleSystem.rotation.y = THREE.MathUtils.lerp(particleSystem.rotation.y, 0, 0.1);
        particleSystem.rotation.z = THREE.MathUtils.lerp(particleSystem.rotation.z, 0, 0.1);
      }

      particleGeometry.attributes.position.needsUpdate = true;
      particleGeometry.attributes.color.needsUpdate = true;

      renderer.render(scene, camera);
    }

    function onWindowResize() {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }

    // --- 4. MediaPipe Hand Tracking Implementation ---
    function initMediaPipe() {
      const videoElement = document.getElementById('webcam');
      const statusElement = document.getElementById('gesture-status');

      const hands = new Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
      });

      hands.setOptions({
        maxNumHands: 2, // Track up to 2 hands simultaneously
        modelComplexity: 1,
        minDetectionConfidence: 0.65,
        minTrackingConfidence: 0.65
      });

      hands.onResults((results) => {
        const handCount = results.multiHandLandmarks ? results.multiHandLandmarks.length : 0;

        if (handCount === 2) {
          // --- TWO HANDS DETECTED: LOCK VERTICAL & STILL ---
          isTwoHandsDetected = true;
          statusElement.innerText = "Two Hands: Locked Vertical";
          expansionFactor = THREE.MathUtils.lerp(expansionFactor, 1.0, 0.1);

        } else if (handCount === 1) {
          // --- SINGLE HAND DETECTED: ACTIVE CONTROL ---
          isTwoHandsDetected = false;
          const lm = results.multiHandLandmarks[0];

          // 1. Zoom Control via hand proximity (distance relative to camera)
          const wrist = lm[0];
          const middleMCP = lm[9];
          const handSize = Math.hypot(middleMCP.x - wrist.x, middleMCP.y - wrist.y);
          
          targetZoom = THREE.MathUtils.mapLinear(handSize, 0.15, 0.45, 120, 30);
          targetZoom = THREE.MathUtils.clamp(targetZoom, 25, 140);

          // 2. Open Palm vs Fist (Expansion / Contraction)
          const middleTip = lm[12];
          const palmDist = Math.hypot(middleTip.x - wrist.x, middleTip.y - wrist.y);

          // 3. Pinching Detection (Thumb Tip #4 & Index Tip #8)
          const thumbTip = lm[4];
          const indexTip = lm[8];
          const pinchDist = Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y);

          if (pinchDist < 0.04) {
            statusElement.innerText = "Pinching (Color Cycle)";
            for (let i = 0; i < PARTICLE_COUNT; i++) {
              const i3 = i * 3;
              const c = new THREE.Color(targetColors[i3], targetColors[i3+1], targetColors[i3+2]);
              c.offsetHSL(0.015, 0, 0);
              targetColors[i3] = c.r;
              targetColors[i3+1] = c.g;
              targetColors[i3+2] = c.b;
            }
          } else if (palmDist > 0.38) {
            statusElement.innerText = "Open Palm (Expanding)";
            expansionFactor = THREE.MathUtils.lerp(expansionFactor, 1.7, 0.1);
          } else if (palmDist < 0.22) {
            statusElement.innerText = "Fist (Compressing)";
            expansionFactor = THREE.MathUtils.lerp(expansionFactor, 0.25, 0.1);
          } else {
            statusElement.innerText = "One Hand Active";
            expansionFactor = THREE.MathUtils.lerp(expansionFactor, 1.0, 0.1);
          }

          // Single-hand tilt control
          particleSystem.rotation.z = THREE.MathUtils.lerp(particleSystem.rotation.z, (lm[9].x - 0.5) * 1.5, 0.1);

        } else {
          // --- NO HANDS DETECTED ---
          isTwoHandsDetected = false;
          statusElement.innerText = "No Hand Detected";
          expansionFactor = THREE.MathUtils.lerp(expansionFactor, 1.0, 0.05);
          targetZoom = THREE.MathUtils.lerp(targetZoom, 75, 0.05);
        }
      });

      const cameraUtils = new Camera(videoElement, {
        onFrame: async () => {
          await hands.send({ image: videoElement });
        },
        width: 320,
        height: 240
      });

      cameraUtils.start();
    }

    // --- 5. UI Event Bindings ---
    document.getElementById('shape-select').addEventListener('change', (e) => {
      currentShape = e.target.value;
      generateShape(currentShape);
    });

    // Boot system
    initThree();
    animate();
    initMediaPipe();