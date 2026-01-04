<template>
  <div ref="canvasContainer" class="w-full h-full absolute top-0 left-0 -z-10 bg-cyber-bg transition-colors duration-[2000ms]"></div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { useNow } from '@vueuse/core';
import { TilesRenderer } from '3d-tiles-renderer';

const canvasContainer = ref<HTMLElement | null>(null);

// Three.js 核心变量
let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let animationId: number;
let controls: OrbitControls;

// 对象组
const cityGroup = new THREE.Group();
const roadGroup = new THREE.Group();
const carGroup = new THREE.Group();
const accidentGroup = new THREE.Group();
const streetLightGroup = new THREE.Group();

// 光照
let ambientLight: THREE.AmbientLight;
let sunLight: THREE.DirectionalLight;
let moonLight: THREE.DirectionalLight;

// 动态列表
const particles: { mesh: THREE.Points; velocities: Float32Array }[] = [];
const flashingLights: { light: THREE.PointLight; speed: number; offset: number; colorA: THREE.Color; colorB: THREE.Color }[] = [];

const now = useNow();

// 城市参数配置
const CONFIG = {
  gridSize: 12,      
  blockSize: 4,      
  roadWidth: 16,     
  citySize: 600      
};

// --- 纹理生成 ---
const createBuildingTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = '#111122';
  ctx.fillRect(0, 0, 32, 64);

  for (let y = 2; y < 62; y += 4) {
    for (let x = 2; x < 30; x += 4) {
      if (Math.random() > 0.4) {
        ctx.fillStyle = Math.random() > 0.8 ? '#ffffaa' : '#00f3ff';
        ctx.fillRect(x, y, 2, 3);
      } else {
        ctx.fillStyle = '#050510';
        ctx.fillRect(x, y, 2, 3);
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.NearestFilter;
  return texture;
};

const createRoadTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = '#222222';
  ctx.fillRect(0, 0, 256, 256);
  // 噪点
  for(let i=0; i<5000; i++) {
     ctx.fillStyle = Math.random() > 0.5 ? '#2a2a2a' : '#1a1a1a';
     ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  // 车道线
  ctx.fillStyle = '#eebb00'; 
  ctx.fillRect(126, 0, 4, 256); 
  ctx.fillStyle = '#aaaaaa';
  ctx.fillRect(10, 0, 4, 256);
  ctx.fillRect(242, 0, 4, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 16; 
  return texture;
};

// --- 初始化场景 ---
const initThree = () => {
  if (!canvasContainer.value) return;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050510);
  
  const width = canvasContainer.value.clientWidth;
  const height = canvasContainer.value.clientHeight;
  camera = new THREE.PerspectiveCamera(45, width / height, 1, 10000); 
  camera.position.set(200, 250, 200);
  camera.lookAt(0, 0, 0);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  canvasContainer.value.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.2;

  // 灯光
  ambientLight = new THREE.AmbientLight(0xffffff, 1.5); 
  scene.add(ambientLight);

  sunLight = new THREE.DirectionalLight(0xffffff, 1.5);
  sunLight.position.set(100, 300, 100);
  sunLight.castShadow = true;
  scene.add(sunLight);
  
  moonLight = new THREE.DirectionalLight(0x00f3ff, 1.0); 
  moonLight.position.set(-100, 200, 200);
  scene.add(moonLight);

  // --- 生成真实地面 ---
  const groundGeo = new THREE.PlaneGeometry(2000, 2000);
  const groundMat = new THREE.MeshBasicMaterial({ color: 0x111111 }); 
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.1; 
  scene.add(ground);

  // --- 恢复程序化城市生成 ---
  generateRoadGrid(); 
  generateCityBlock(); 
  generateAccidentEvent(); 

  scene.add(cityGroup);
  scene.add(roadGroup);
  scene.add(carGroup);
  scene.add(streetLightGroup);
  scene.add(accidentGroup);

  // [紧急修复] 暂时注释掉模型加载，防止因跨域或未重启导致黑屏
  // loadTileset('/api-3dtiles/Models/SiChuan/DeYang/%E7%BE%8E%E4%B8%B0%E5%8C%96%E8%82%A5_201113/tileset.json');

  updateDayNightCycle(); 
  animate();
};

const generateRoadGrid = () => {
  roadGroup.clear();
  streetLightGroup.clear();
  
  const roadTexture = createRoadTexture();
  roadTexture.repeat.set(1, 40); 
  
  const roadMat = new THREE.MeshBasicMaterial({ 
    map: roadTexture, 
    color: 0xaaaaaa
  });

  const range = CONFIG.citySize / 2;
  const step = CONFIG.blockSize * CONFIG.gridSize + CONFIG.roadWidth;

  for (let i = -range; i <= range; i += step) {
    const roadZ = new THREE.Mesh(new THREE.PlaneGeometry(CONFIG.roadWidth, CONFIG.citySize).rotateX(-Math.PI/2), roadMat);
    roadZ.position.set(i, 0.05, 0);
    roadGroup.add(roadZ);
    
    const roadX = new THREE.Mesh(new THREE.PlaneGeometry(CONFIG.citySize, CONFIG.roadWidth).rotateX(-Math.PI/2), roadMat);
    roadX.position.set(0, 0.06, i); 
    roadGroup.add(roadX);

    for(let j = -range; j <= range; j+= 60) {
      if(Math.random() > 0.5) createLamp(i - CONFIG.roadWidth/2 - 2, j, true); 
      if(Math.random() > 0.5) createLamp(j, i - CONFIG.roadWidth/2 - 2, false); 
    }
  }

  for(let i=0; i<100; i++) {
    const isX = Math.random() > 0.5;
    const roadIndex = Math.floor((Math.random() * (range*2) / step)) * step - range;
    
    const car = createCar();
    const direction = Math.random() > 0.5 ? 1 : -1;
    car.userData = { axis: isX ? 'x' : 'z', direction, speed: Math.random() * 0.8 + 0.8 };

    if (isX) {
      car.position.set((Math.random()-0.5)*CONFIG.citySize, 0.6, roadIndex + direction * 4); 
      car.rotation.y = direction > 0 ? Math.PI/2 : -Math.PI/2;
    } else {
      car.position.set(roadIndex + direction * 4, 0.6, (Math.random()-0.5)*CONFIG.citySize);
      car.rotation.y = direction > 0 ? 0 : Math.PI;
    }
    carGroup.add(car);
  }
};

const createLamp = (x: number, z: number, isZAxis: boolean) => {
    const postGeo = new THREE.CylinderGeometry(0.2, 0.2, 8);
    const postMat = new THREE.MeshBasicMaterial({ color: 0x333333 });
    const post = new THREE.Mesh(postGeo, postMat);
    post.position.set(x, 4, z);

    const headGeo = new THREE.BoxGeometry(2, 0.5, 1);
    const headMat = new THREE.MeshBasicMaterial({ color: 0xeeeeee });
    const head = new THREE.Mesh(headGeo, headMat);
    head.position.set(0, 4, 0); 
    if(isZAxis) head.rotation.y = Math.PI / 2;
    post.add(head);

    const spotLight = new THREE.SpotLight(0xffaa00, 0); 
    spotLight.position.set(0, 0, 0);
    spotLight.target.position.set(0, -10, 5); 
    spotLight.angle = Math.PI / 4;
    head.add(spotLight);
    head.add(spotLight.target);

    post.userData = { light: spotLight };
    streetLightGroup.add(post);
};

const generateCityBlock = () => {
  cityGroup.clear();

  const buildingTexture = createBuildingTexture();
  buildingTexture.needsUpdate = true;
  const material = new THREE.MeshBasicMaterial({ 
    map: buildingTexture,
    color: 0x88ccff, 
  });

  const baseGeometry = new THREE.BoxGeometry(1, 1, 1);
  baseGeometry.translate(0, 0.5, 0);

  const range = CONFIG.citySize / 2;
  const step = CONFIG.blockSize * CONFIG.gridSize + CONFIG.roadWidth;

  for (let x = -range; x < range; x += CONFIG.gridSize) {
    for (let z = -range; z < range; z += CONFIG.gridSize) {
      const relX = Math.abs(x % step);
      const relZ = Math.abs(z % step);
      if (relX < CONFIG.roadWidth || relZ < CONFIG.roadWidth) continue;

      if (Math.random() > 0.3) { 
        const dist = Math.sqrt(x*x + z*z);
        const maxH = Math.max(10, 100 - dist * 0.5); 
        const h = Math.random() * maxH + 5;
        const w = CONFIG.gridSize - 2; 
        const d = CONFIG.gridSize - 2;
        
        const building = new THREE.Mesh(baseGeometry, material);
        building.position.set(x + CONFIG.gridSize/2, 0, z + CONFIG.gridSize/2); 
        building.scale.set(w, h, d);
        building.matrixAutoUpdate = true;
        building.updateMatrix();

        cityGroup.add(building);
      }
    }
  }
};

const createCar = (color = 0xffcc00) => {
    const carGroup = new THREE.Group();
    const carGeo = new THREE.BoxGeometry(2, 0.8, 3.5);
    const carMat = new THREE.MeshPhongMaterial({ color: color }); 
    const body = new THREE.Mesh(carGeo, carMat);
    carGroup.add(body);
    
    const tailLightGeo = new THREE.BoxGeometry(1.8, 0.3, 0.1);
    const tailLightMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });
    const tailLight = new THREE.Mesh(tailLightGeo, tailLightMat);
    tailLight.position.set(0, 0, 1.76); 
    carGroup.add(tailLight);

    const headLightGeo = new THREE.BoxGeometry(1.8, 0.3, 0.1);
    const headLightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const headLight = new THREE.Mesh(headLightGeo, headLightMat);
    headLight.position.set(0, 0, -1.76);
    carGroup.add(headLight);
    return carGroup;
};

const generateAccidentEvent = () => {
  const x = 40; 
  const z = 4;  

  const car1 = createCar(0xff0000);
  car1.position.set(x, 0.5, z);
  car1.rotation.y = Math.PI / 4; 
  accidentGroup.add(car1);

  const car2 = createCar(0xcccccc);
  car2.position.set(x + 2.5, 0.5, z + 0.5);
  car2.rotation.y = -Math.PI / 6;
  accidentGroup.add(car2);

  const policeCar = createCar(0x111111); 
  policeCar.position.set(x - 5, 0.5, z + 2);
  policeCar.rotation.y = Math.PI / 2;
  
  const lightBar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.2, 0.5), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  lightBar.position.set(0, 0.6, 0);
  policeCar.add(lightBar);

  const policeLight = new THREE.PointLight(0xff0000, 2, 30);
  policeLight.position.set(0, 2, 0);
  policeCar.add(policeLight);
  
  flashingLights.push({
    light: policeLight,
    speed: 0.1,
    offset: 0,
    colorA: new THREE.Color(0xff0000), 
    colorB: new THREE.Color(0x0000ff)  
  });
  accidentGroup.add(policeCar);

  const particleCount = 200;
  const geom = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const velocities = new Float32Array(particleCount * 3); 

  for(let i=0; i<particleCount; i++) {
    positions[i*3] = x;     
    positions[i*3+1] = 0.5; 
    positions[i*3+2] = z;   
    
    velocities[i*3] = (Math.random() - 0.5) * 0.1;   
    velocities[i*3+1] = Math.random() * 0.1 + 0.05;  
    velocities[i*3+2] = (Math.random() - 0.5) * 0.1; 
  }
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  
  const particleMat = new THREE.PointsMaterial({
    color: 0x333333,
    size: 2,
    transparent: true,
    opacity: 0.6,
    sizeAttenuation: true
  });
  
  const smoke = new THREE.Points(geom, particleMat);
  accidentGroup.add(smoke);
  particles.push({ mesh: smoke, velocities });

  const coneGeo = new THREE.ConeGeometry(0.3, 1, 8);
  const coneMat = new THREE.MeshBasicMaterial({ color: 0xff5500 });
  for(let i=0; i<3; i++) {
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.set(x - 8 + i*2, 0.5, z - 1);
    accidentGroup.add(cone);
  }
};

const updateParticles = () => {
  particles.forEach(p => {
    const pos = p.mesh.geometry.attributes.position.array as Float32Array;
    const vels = p.velocities;
    
    for(let i=0; i < pos.length / 3; i++) {
      pos[i*3] += vels[i*3];
      pos[i*3+1] += vels[i*3+1];
      pos[i*3+2] += vels[i*3+2];
      if(pos[i*3+1] > 10) {
        pos[i*3] = 40; 
        pos[i*3+1] = 0.5;
        pos[i*3+2] = 4; 
      }
    }
    p.mesh.geometry.attributes.position.needsUpdate = true;
  });
};

const updateFlashingLights = () => {
  const time = Date.now() * 0.005;
  flashingLights.forEach(item => {
    if (Math.floor(time) % 2 === 0) {
      item.light.color.copy(item.colorA);
      item.light.intensity = 3;
    } else {
      item.light.color.copy(item.colorB);
      item.light.intensity = 3;
    }
  });
};

const updateCars = () => {
  carGroup.children.forEach((car: any) => {
    const { axis, direction, speed } = car.userData;
    if (axis === 'x') {
      car.position.x += speed * direction;
      if (Math.abs(car.position.x) > 300) car.position.x = -car.position.x;
    } else {
      car.position.z += speed * direction;
      if (Math.abs(car.position.z) > 300) car.position.z = -car.position.z;
    }
  });
};

const updateDayNightCycle = () => {
  const hour = now.value.getHours();
  const isDay = hour >= 6 && hour < 18;

  if (isDay) {
    ambientLight.intensity = 2.0; 
    sunLight.intensity = 1.5;
    moonLight.intensity = 0.5;
    if(canvasContainer.value) canvasContainer.value.style.background = '#87CEEB';
    scene.background = new THREE.Color(0x87CEEB);
    
    streetLightGroup.children.forEach((post: any) => {
      if(post.userData.light) post.userData.light.intensity = 0;
    });
  } else {
    ambientLight.intensity = 1.0; 
    sunLight.intensity = 0;
    moonLight.intensity = 1.5;    
    if(canvasContainer.value) canvasContainer.value.style.background = '#050510';
    scene.background = new THREE.Color(0x050510);
    
    streetLightGroup.children.forEach((post: any) => {
      if(post.userData.light) post.userData.light.intensity = 3; 
    });
  }
};

watch(now, () => {
  if (scene) updateDayNightCycle();
});

let tilesRendererInstance: TilesRenderer | null = null;

const animate = () => {
  animationId = requestAnimationFrame(animate);
  if (controls) controls.update();
  updateCars();
  updateParticles(); 
  updateFlashingLights(); 
  
  if (tilesRendererInstance) {
    tilesRendererInstance.update();
  }

  renderer.render(scene, camera);
};

const loadTileset = (url: string) => {
  const tilesRenderer = new TilesRenderer(url);
  tilesRenderer.setCamera(camera);
  tilesRenderer.setResolutionFromRenderer(camera, renderer);
  
  tilesRenderer.onLoadTileSet = (tileset) => {
    cityGroup.visible = false;
    roadGroup.visible = false;
    carGroup.visible = false;
    streetLightGroup.visible = false;
    accidentGroup.visible = false;
    
    if (tileset.root.boundingVolume) {
        const box = tileset.root.boundingVolume.box;
        if (box) {
            const center = new THREE.Vector3(box[0], box[1], box[2]);
            tilesRenderer.group.position.copy(center).multiplyScalar(-1);
            tilesRenderer.group.rotation.x = -Math.PI / 2;
        }
    }
  };
  
  scene.add(tilesRenderer.group);
  tilesRendererInstance = tilesRenderer;
};

onMounted(() => {
  initThree();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  cancelAnimationFrame(animationId);
  window.removeEventListener('resize', handleResize);
  if (renderer) renderer.dispose();
});

const handleResize = () => {
  if (!canvasContainer.value) return;
  const width = canvasContainer.value.clientWidth;
  const height = canvasContainer.value.clientHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
};
</script>

<style scoped>
</style>
