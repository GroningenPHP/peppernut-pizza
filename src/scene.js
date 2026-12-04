import * as THREE from 'three';

export class SceneManager {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#e9e2d4');
    this.scene.fog = new THREE.Fog('#e9e2d4', 26, 46);

    this.camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 80);
    this.baseCam = new THREE.Vector3(5.5, 7.0, 9.6);
    this.lookTarget = new THREE.Vector3(0, 0.9, 0.7);
    this.camera.position.copy(this.baseCam);
    this.camera.lookAt(this.lookTarget);

    this.buildLights();

    this.raycaster = new THREE.Raycaster();
    this.pointerNdc = new THREE.Vector2();
    this.mouse = { x: 0, y: 0 };
    this.pickRoots = [];
    this.onPick = null;
    this.onHover = null;
    this.hovered = null;

    window.addEventListener('resize', () => this.resize());
    window.addEventListener('pointermove', (e) => this.onPointerMove(e));
    window.addEventListener('pointerdown', (e) => this.onPointerDown(e));
  }

  buildLights() {
    const hemi = new THREE.HemisphereLight(0xfff8ec, 0xc9d3c4, 0.85);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffffff, 1.9);
    sun.position.set(7, 13, 9);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -13;
    sun.shadow.camera.right = 13;
    sun.shadow.camera.top = 13;
    sun.shadow.camera.bottom = -13;
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 40;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.02;
    this.scene.add(sun);
    this.scene.add(sun.target);
    sun.target.position.set(0, 0, 1);

    const counterLamp = new THREE.PointLight(0xffe3b8, 14, 14, 2);
    counterLamp.position.set(0, 2.75, 1.0);
    this.scene.add(counterLamp);

    const sconceL = new THREE.PointLight(0xffd9a0, 6, 9, 2);
    sconceL.position.set(-5.5, 2.5, -1.9);
    this.scene.add(sconceL);

    const sconceR = new THREE.PointLight(0xffd9a0, 6, 9, 2);
    sconceR.position.set(6.5, 2.5, -1.9);
    this.scene.add(sconceR);

    this.ovenLight = new THREE.PointLight(0xff8a3c, 0, 6, 2);
    this.ovenLight.position.set(4.0, 1.35, 0.6);
    this.scene.add(this.ovenLight);
  }

  setOvenGlow(amount) {
    this.ovenLight.intensity = amount * 10;
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  setPointer(e) {
    this.pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointerNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
    this.mouse.x = this.pointerNdc.x;
    this.mouse.y = this.pointerNdc.y;
  }

  findInteractRoot(obj) {
    let node = obj;
    while (node) {
      if (node.userData && node.userData.interact) return node;
      node = node.parent;
    }
    return null;
  }

  raycastInteract() {
    if (!this.pickRoots.length) return null;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.pickRoots, true);
    for (const hit of hits) {
      const root = this.findInteractRoot(hit.object);
      if (root) return root;
    }
    return null;
  }

  onPointerMove(e) {
    this.setPointer(e);
    const root = this.raycastInteract();
    if (root !== this.hovered) {
      if (this.hovered) this.setHover(this.hovered, false);
      this.hovered = root;
      if (root) this.setHover(root, true);
      document.body.style.cursor = root ? 'pointer' : 'default';
      if (this.onHover) this.onHover(root);
    }
  }

  setHover(root, on) {
    root.traverse((child) => {
      if (!child.isMesh || !child.material) return;
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const m of mats) {
        if (m.emissive) {
          if (on) {
            if (m.userData.baseEmissive === undefined) {
              m.userData.baseEmissive = m.emissive.getHex();
              m.userData.baseEmissiveIntensity = m.emissiveIntensity;
            }
            m.emissive.setHex(0x3a3128);
            m.emissiveIntensity = 0.55;
          } else if (m.userData.baseEmissive !== undefined) {
            m.emissive.setHex(m.userData.baseEmissive);
            m.emissiveIntensity = m.userData.baseEmissiveIntensity;
          }
        }
      }
    });
  }

  onPointerDown(e) {
    if (e.target && e.target.closest && e.target.closest('.screen')) return;
    this.setPointer(e);
    const root = this.raycastInteract();
    if (root && this.onPick) this.onPick(root.userData.interact, root);
  }

  project(v3) {
    const p = v3.clone().project(this.camera);
    return {
      x: (p.x * 0.5 + 0.5) * window.innerWidth,
      y: (-p.y * 0.5 + 0.5) * window.innerHeight,
      visible: p.z < 1 && p.x > -1.15 && p.x < 1.15 && p.y > -1.2 && p.y < 1.2,
    };
  }

  update(dt) {
    const tx = this.baseCam.x + this.mouse.x * 0.55;
    const ty = this.baseCam.y + this.mouse.y * 0.35;
    const damp = 1 - Math.exp(-dt * 4);
    this.camera.position.x += (tx - this.camera.position.x) * damp;
    this.camera.position.y += (ty - this.camera.position.y) * damp;
    this.camera.position.z += (this.baseCam.z - this.camera.position.z) * damp;
    this.camera.lookAt(this.lookTarget);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}
