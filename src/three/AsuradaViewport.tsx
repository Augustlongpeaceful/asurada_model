import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  Image as ImageIcon,
  Layers,
  Maximize2,
  RotateCcw,
  Ruler,
  Sliders,
} from 'lucide-react';
import {
  SCALE_PRESETS,
  type ComputedSpec,
  type OpticMode,
  type ParametricConfig,
  type PartId,
  type RenderFinish,
  type ScalePresetId,
} from '../data/asuradaSpec';
import { buildAsuradaModel, type AsuradaModelRig } from './asuradaGeometry';
import { exportAsuradaSTL } from '../utils/exportUtils';

type CameraPresetId = 'front' | 'iso' | 'rear' | 'side' | 'top' | 'driver';
type DockTabId = 'assembly' | 'motion' | 'params';

interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'front', label: '正视图', position: [0, 72, 305], target: [0, 64, 0] },
  { id: 'iso', label: '前 3/4', position: [-98, 114, 255], target: [0, 64, 0] },
  { id: 'rear', label: '后环视角', position: [56, 134, -228], target: [0, 68, 0] },
  { id: 'side', label: '侧视图', position: [305, 72, 0], target: [0, 64, 0] },
  { id: 'top', label: '俯视图', position: [0, 330, 16], target: [0, 58, 0] },
  { id: 'driver', label: '驾驶位', position: [-108, 124, 245], target: [0, 60, 0] },
];

interface AsuradaViewportProps {
  spec: ComputedSpec;
  config: ParametricConfig;
  onUpdateConfig: (partial: Partial<ParametricConfig>) => void;
  selectedPartId: PartId | null;
  onSelectPart: (id: PartId | null) => void;
}

const _camPosTarget = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();
const _rayPointer = new THREE.Vector2();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.3)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDashboardReferenceGrid(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Car_Dashboard_Reference';

  const dashGeo = new THREE.CylinderGeometry(360, 360, 560, 48, 1, true, -0.52, 1.04);
  dashGeo.rotateZ(Math.PI / 2);
  const dashMat = new THREE.MeshStandardMaterial({
    color: 0x111722,
    roughness: 0.85,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });
  const dashMesh = new THREE.Mesh(dashGeo, dashMat);
  dashMesh.position.set(0, -360.4, 24);
  dashMesh.receiveShadow = true;
  group.add(dashMesh);

  const grid = new THREE.GridHelper(320, 32, 0x26354d, 0x192334);
  grid.position.y = 0.08;
  const gridMats = Array.isArray(grid.material) ? grid.material : [grid.material];
  gridMats.forEach((m) => {
    m.transparent = true;
    m.opacity = 0.65;
  });
  group.add(grid);

  const glassGeo = new THREE.PlaneGeometry(360, 220);
  const glassMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.04,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const glass = new THREE.Mesh(glassGeo, glassMat);
  glass.position.set(0, 100, -140);
  glass.rotation.x = THREE.MathUtils.degToRad(52);
  group.add(glass);

  return group;
}

export const AsuradaViewport: React.FC<AsuradaViewportProps> = ({
  spec,
  config,
  onUpdateConfig,
  selectedPartId,
  onSelectPart,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  const [dockExpanded, setDockExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState<DockTabId>('params');
  const [explodePct, setExplodePct] = useState(0);
  const [yawDeg, setYawDeg] = useState(0);
  const [pitchDeg, setPitchDeg] = useState(0);
  const [autoTurn, setAutoTurn] = useState(false);
  const [showDimensions, setShowDimensions] = useState(true);
  const [showDashRef, setShowDashRef] = useState(true);
  const [showRefImage, setShowRefImage] = useState(false);
  const [activeCam, setActiveCam] = useState<CameraPresetId>('front');

  const simRef = useRef({
    explodeTarget: 0,
    explodeCurrent: 0,
    yawTargetDeg: 0,
    yawCurrentDeg: 0,
    pitchTargetDeg: 0,
    pitchCurrentDeg: 0,
    autoTurn: false,
    opticMode: config.opticMode as OpticMode,
    finish: config.finish as RenderFinish,
    scaleFactor: config.scaleFactor,
    headScale: config.headScale,
    wingScale: config.wingScale,
    wingLengthScale: config.wingLengthScale,
    wingWidthScale: config.wingWidthScale,
    wingHeightScale: config.wingHeightScale,
    showDimensions: true,
    showDashRef: true,
    selectedPartId: selectedPartId as PartId | null,
    camAnimActive: false,
    camPosTarget: new THREE.Vector3(0, 72, 305),
    camLookTarget: new THREE.Vector3(0, 64, 0),
  });

  const rigRef = useRef<AsuradaModelRig | null>(null);
  const dashRefGroupRef = useRef<THREE.Group | null>(null);
  const onSelectPartRef = useRef(onSelectPart);
  onSelectPartRef.current = onSelectPart;

  useEffect(() => {
    simRef.current.explodeTarget = explodePct / 100;
    simRef.current.yawTargetDeg = yawDeg;
    simRef.current.pitchTargetDeg = pitchDeg;
    simRef.current.autoTurn = autoTurn;
    simRef.current.opticMode = config.opticMode;
    simRef.current.finish = config.finish;
    simRef.current.scaleFactor = config.scaleFactor;
    simRef.current.headScale = config.headScale;
    simRef.current.wingScale = config.wingScale;
    simRef.current.wingLengthScale = config.wingLengthScale;
    simRef.current.wingWidthScale = config.wingWidthScale;
    simRef.current.wingHeightScale = config.wingHeightScale;
    simRef.current.showDimensions = showDimensions;
    simRef.current.showDashRef = showDashRef;
    simRef.current.selectedPartId = selectedPartId;

    if (rigRef.current) {
      rigRef.current.applyProportions(
        config.headScale,
        config.wingScale,
        config.wingLengthScale,
        config.wingWidthScale,
        config.wingHeightScale,
      );
      rigRef.current.applyFinish(config.finish, selectedPartId);
      rigRef.current.updateDimensionOverlay(
        config.scaleFactor,
        showDimensions,
        config.headScale,
        config.wingScale,
        config.wingLengthScale,
        config.wingWidthScale,
        config.wingHeightScale,
      );
    }
    if (dashRefGroupRef.current) {
      dashRefGroupRef.current.visible = showDashRef;
    }
  }, [
    explodePct,
    yawDeg,
    pitchDeg,
    autoTurn,
    config.opticMode,
    config.finish,
    config.scaleFactor,
    config.headScale,
    config.wingScale,
    config.wingLengthScale,
    config.wingWidthScale,
    config.wingHeightScale,
    showDimensions,
    showDashRef,
    selectedPartId,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key.toLowerCase() === 'h') {
        setDockExpanded((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const triggerCameraPreset = (preset: CameraPreset) => {
    setActiveCam(preset.id);
    simRef.current.camPosTarget.set(...preset.position);
    simRef.current.camLookTarget.set(...preset.target);
    simRef.current.camAnimActive = true;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('当前浏览器未启用 WebGL，可切换至「三视图尺寸」与「外壳分件清单」查看图纸并导出 STL。');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0d1117);
    scene.fog = new THREE.FogExp2(0x0d1117, 0.0013);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 2, 2200);
    camera.position.set(0, 72, 305);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 64, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 125;
    controls.maxDistance = 560;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.update();

    const onControlStart = () => {
      simRef.current.camAnimActive = false;
    };
    controls.addEventListener('start', onControlStart);

    // 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xd8ecff, 0x1d2330, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ea, 2.3);
    keyLight.position.set(140, 250, 210);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 40;
    keyLight.shadow.camera.far = 650;
    const d = 145;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x90cdf4, 0.95);
    fillLight.position.set(-180, 110, 150);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.15);
    rimLight.position.set(0, 190, -210);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softboxTop = new THREE.RectAreaLight(0xffffff, 2.4, 190, 95);
      softboxTop.position.set(0, 225, 70);
      softboxTop.lookAt(0, 78, 0);
      scene.add(softboxTop);
    }

    const shadowTex = createContactShadowTexture();
    const contactPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(185, 185),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.58,
        depthWrite: false,
      }),
    );
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = 0.03;
    scene.add(contactPlane);

    const dashRefGroup = createDashboardReferenceGrid();
    dashRefGroup.visible = simRef.current.showDashRef;
    dashRefGroupRef.current = dashRefGroup;
    scene.add(dashRefGroup);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const rig = buildAsuradaModel(isSoftwareGl, maxAniso);
    rigRef.current = rig;
    rig.applyProportions(
      simRef.current.headScale,
      simRef.current.wingScale,
      simRef.current.wingLengthScale,
      simRef.current.wingWidthScale,
      simRef.current.wingHeightScale,
    );
    rig.applyFinish(simRef.current.finish, simRef.current.selectedPartId);
    rig.updateDimensionOverlay(
      simRef.current.scaleFactor,
      simRef.current.showDimensions,
      simRef.current.headScale,
      simRef.current.wingScale,
      simRef.current.wingLengthScale,
      simRef.current.wingWidthScale,
      simRef.current.wingHeightScale,
    );
    scene.add(rig.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    let pointerDownX = 0;
    let pointerDownY = 0;

    const onPointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
      if (moved > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      _rayPointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _rayPointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_rayPointer, camera);

      const hits = raycaster.intersectObjects(rig.root.children, true);
      const hitMesh = hits.find(
        (h) => (h.object instanceof THREE.Mesh || h.object instanceof THREE.InstancedMesh) && h.object.userData.partId,
      );
      if (hitMesh) {
        const hitId = hitMesh.object.userData.partId as PartId;
        onSelectPartRef.current(simRef.current.selectedPartId === hitId ? null : hitId);
      } else {
        onSelectPartRef.current(null);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('WebGL 上下文已暂停，正在等待恢复。');
    };
    const onContextRestored = () => setWebglError(null);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 320);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    let elapsedTotal = 0;

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 90);
      }
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.08);
      elapsedTotal += dt;

      const s = simRef.current;

      s.explodeCurrent = THREE.MathUtils.damp(s.explodeCurrent, s.explodeTarget, 7, dt);

      const targetYaw =
        s.autoTurn && s.explodeTarget < 0.05 ? Math.sin(elapsedTotal * 0.7) * 26 : s.yawTargetDeg;
      const targetPitch =
        s.autoTurn && s.explodeTarget < 0.05 ? Math.sin(elapsedTotal * 1.1) * 5 : s.pitchTargetDeg;

      s.yawCurrentDeg = THREE.MathUtils.damp(s.yawCurrentDeg, targetYaw, 6, dt);
      s.pitchCurrentDeg = THREE.MathUtils.damp(s.pitchCurrentDeg, targetPitch, 6, dt);

      rig.headPivot.rotation.y = THREE.MathUtils.degToRad(s.yawCurrentDeg);
      rig.headPivot.rotation.x = THREE.MathUtils.degToRad(s.pitchCurrentDeg);

      const eVal = s.explodeCurrent;
      (Object.keys(rig.parts) as PartId[]).forEach((pid) => {
        const partGrp = rig.parts[pid];
        const rest = rig.restPositions[pid];
        const off = rig.explodeOffsets[pid];
        partGrp.position.set(
          rest.x + off.x * eVal,
          rest.y + off.y * eVal,
          rest.z + off.z * eVal,
        );
      });

      rig.wingLeftFrame.position.set(-28 * eVal, 0, 8 * eVal);
      rig.wingRightFrame.position.set(28 * eVal, 0, 8 * eVal);
      rig.rearWingRing.position.set(0, 6 * eVal, -30 * eVal);
      rig.wingLeftLens.position.set(-40 * eVal, 0, 12 * eVal);
      rig.wingRightLens.position.set(40 * eVal, 0, 12 * eVal);

      if (s.camAnimActive) {
        _camPosTarget.copy(s.camPosTarget);
        _camLookTarget.copy(s.camLookTarget);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camPosTarget.x, 6, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camPosTarget.y, 6, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camPosTarget.z, 6, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _camLookTarget.x, 6, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _camLookTarget.y, 6, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _camLookTarget.z, 6, dt);
        if (
          camera.position.distanceTo(_camPosTarget) < 0.8 &&
          controls.target.distanceTo(_camLookTarget) < 0.5
        ) {
          s.camAnimActive = false;
        }
      }

      rig.updateOpticLights(elapsedTotal, s.opticMode);
      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      rig.dispose();
      envRT.dispose();
      shadowTex.dispose();
      contactPlane.geometry.dispose();
      (contactPlane.material as THREE.Material).dispose();
      dashRefGroup.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
      renderer.dispose();
      rigRef.current = null;
      dashRefGroupRef.current = null;
    };
  }, []);

  const selectedPart = selectedPartId
    ? spec.parts.find((p) => p.id === selectedPartId) ?? null
    : null;

  const handleResetView = () => {
    setExplodePct(0);
    setYawDeg(0);
    setPitchDeg(0);
    setAutoTurn(false);
    onSelectPart(null);
    triggerCameraPreset(CAMERA_PRESETS[0]);
  };

  return (
    <div className="relative w-full h-[calc(100dvh-56px)] overflow-hidden bg-[#0D1117] select-none">
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0D1117] p-8 text-center">
          <div className="max-w-md border border-white/10 bg-[#161C26] rounded-lg p-6">
            <h2 className="text-base font-semibold text-white mb-2">3D 视口暂不可用</h2>
            <p className="text-sm text-slate-400 leading-relaxed">{webglError}</p>
          </div>
        </div>
      )}

      {/* Minimal Top-Left Specification Line */}
      <div className="pointer-events-none absolute top-4 left-5 z-10 flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-mono-num">
          <span className="text-sky-400 font-medium">
            球头 {Math.round(config.headScale * 100)}% / 双翼 {Math.round(config.wingScale * 100)}%（长
            {Math.round(config.wingLengthScale * 100)}/宽{Math.round(config.wingWidthScale * 100)}/高
            {Math.round(config.wingHeightScale * 100)}% · {spec.dims.wingToHeadRatio.toFixed(2)}D）
          </span>
          <span aria-hidden="true">·</span>
          <span>
            翼展 {spec.dims.totalWingspan} × 全高 {spec.dims.totalHeight} × 球径 Ø
            {spec.dims.sphereDiameter} mm
          </span>
          <span aria-hidden="true">·</span>
          <span>底座 Ø{spec.dims.baseBottomDia} mm</span>
        </div>
        <p className="text-xs text-slate-500">
          左键拖拽旋转 · 滚轮缩放 · 点击外壳分件查看尺寸并导出 STL · 按 H 收起控制栏
        </p>
      </div>

      {/* Collapsible Bottom Control Dock — pinned flush to very bottom */}
      <div
        className={`fixed left-1/2 bottom-0 z-20 -translate-x-1/2 w-[min(960px,100vw)] transition-transform duration-200 ease-out ${
          dockExpanded ? 'translate-y-0' : 'translate-y-[calc(100%-28px)]'
        }`}
      >
        {/* Reference Comparison Strip */}
        {showRefImage && dockExpanded && (
          <div className="mb-2 flex flex-wrap sm:flex-nowrap items-center gap-4 rounded-lg border border-white/12 bg-[#141A23] p-3 shadow-xl">
            <div className="flex items-center gap-2 shrink-0">
              <img
                src="/assets/aistudio/WechatIMG299_05906718.jpg"
                alt="原著动画阿斯拉达高清正视参考帧"
                referrerPolicy="no-referrer"
                className="w-32 h-24 rounded object-cover object-center border border-sky-500/45"
              />
              <img
                src="/assets/aistudio/WechatIMG298_6fe33886.jpg"
                alt="原著动画阿斯拉达背面碟状环翼与三传感器参考帧"
                referrerPolicy="no-referrer"
                className="w-32 h-24 rounded object-cover object-left border border-sky-500/45"
              />
              <img
                src="/assets/aistudio/image_a183f8be.png"
                alt="官方 MegaHouse 1/1 Super Asurada 01 实物参考"
                referrerPolicy="no-referrer"
                className="hidden md:block w-20 h-24 rounded object-cover object-bottom border border-white/10"
              />
            </div>
            <div className="text-xs space-y-1">
              <div className="font-semibold text-white">
                原著动画前后对照（正面黑底眼腔 + 背面碟状环翼三眼）
              </div>
              <p className="text-slate-400 leading-relaxed">
                背面已按原图重构为上翘碟状环翼（含 4 颗环面凹槽螺栓孔）、后半球 3 颗亮黑圆传感器、下方圆罩大后眼及左右侧扣块；点击「视角与姿态 → 后环视角」即可同角度核对。
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowRefImage(false)}
              className="ml-auto rounded border border-white/10 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-white/5 shrink-0"
            >
              关闭
            </button>
          </div>
        )}

        {/* Selected Part Inspection Strip */}
        {selectedPart && dockExpanded && (
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-sky-500/35 bg-[#121925] px-4 py-2.5 shadow-lg">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              <span className="font-mono-num font-semibold text-sky-400">{selectedPart.id}</span>
              <span className="font-semibold text-white">{selectedPart.name}</span>
              <span className="text-slate-500" aria-hidden="true">·</span>
              <span className="font-mono-num text-slate-300">
                {selectedPart.dimsMm.w} × {selectedPart.dimsMm.d} × {selectedPart.dimsMm.h} mm
              </span>
              <span className="text-slate-500" aria-hidden="true">·</span>
              <span className="text-slate-400">
                约 {selectedPart.weightGrams}g / {selectedPart.layerHeightMm} / {selectedPart.colorHint}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  exportAsuradaSTL(
                    config.scaleFactor,
                    selectedPart.id,
                    config.headScale,
                    config.wingScale,
                    config.wingLengthScale,
                    config.wingWidthScale,
                    config.wingHeightScale,
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-md bg-sky-500 px-3 py-1.5 text-xs font-medium text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                导出单件 STL
              </button>
              <button
                type="button"
                onClick={() => onSelectPart(null)}
                className="rounded-md border border-white/10 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-white/5 transition-colors whitespace-nowrap"
              >
                取消选中
              </button>
            </div>
          </div>
        )}

        {/* Collapse Handle */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setDockExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-t-md border border-b-0 border-white/10 bg-[#141A23] px-3.5 py-1 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap"
          >
            {dockExpanded ? (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                收起控制栏 (H)
              </>
            ) : (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                展开控制栏 (H)
              </>
            )}
          </button>
        </div>

        {/* Unified Dock Container */}
        <div className="rounded-t-lg rounded-b-none border border-b-0 border-white/10 bg-[#141A23] shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 px-3 py-2">
            <div className="flex items-center gap-1 bg-[#0D1117] p-1 rounded-md">
              <button
                type="button"
                onClick={() => setActiveTab('assembly')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  activeTab === 'assembly'
                    ? 'bg-[#1F2937] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                外壳拆解与涂装
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('motion')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  activeTab === 'motion'
                    ? 'bg-[#1F2937] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                视角与姿态
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('params')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  activeTab === 'params'
                    ? 'bg-[#1F2937] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                手动比例调节
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowRefImage((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap ${
                  showRefImage
                    ? 'border-sky-500/40 bg-sky-500/15 text-sky-300'
                    : 'border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                原图对照
              </button>
              <button
                type="button"
                onClick={() => setShowDimensions((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap ${
                  showDimensions
                    ? 'border-sky-500/40 bg-sky-500/15 text-sky-300'
                    : 'border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                <Ruler className="w-3.5 h-3.5" />
                尺寸标尺
              </button>
              <button
                type="button"
                onClick={() => setShowDashRef((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap ${
                  showDashRef
                    ? 'border-sky-500/40 bg-sky-500/15 text-sky-300'
                    : 'border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5" />
                中控台
              </button>
              <button
                type="button"
                onClick={handleResetView}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                复位
              </button>
            </div>
          </div>

          <div className="px-4 py-3">
            {activeTab === 'assembly' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-4 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-medium">外壳分件爆炸拆解（6 组）</span>
                    <span className="font-mono-num text-sky-400">{explodePct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={explodePct}
                    onChange={(e) => setExplodePct(Number(e.target.value))}
                    className="cad-slider w-full"
                    aria-label="外壳爆炸拆解百分比"
                  />
                </div>

                <div className="md:col-span-5 flex flex-col gap-1.5">
                  <span className="text-xs text-slate-400">外壳涂装与打印视图</span>
                  <div className="flex items-center gap-1 bg-[#0D1117] p-1 rounded-md">
                    {(
                      [
                        { id: 'gunmetal', label: '官方枪灰' },
                        { id: 'anime-navy', label: '动漫蓝紫' },
                        { id: 'prototype', label: '打印白模' },
                        { id: 'xray', label: '空心透视' },
                      ] as Array<{ id: RenderFinish; label: string }>
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onUpdateConfig({ finish: m.id })}
                        className={`flex-1 px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                          config.finish === m.id
                            ? 'bg-sky-500 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-3 flex flex-col gap-1.5">
                  <span className="text-xs text-slate-400">灯罩预览效果</span>
                  <div className="flex items-center gap-1 bg-[#0D1117] p-1 rounded-md">
                    {(
                      [
                        { id: 'normal', label: '常规亮灯' },
                        { id: 'boost', label: '高亮' },
                        { id: 'off', label: '无灯' },
                      ] as Array<{ id: OpticMode; label: string }>
                    ).map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => onUpdateConfig({ opticMode: o.id })}
                        className={`flex-1 px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                          config.opticMode === o.id
                            ? o.id === 'boost'
                              ? 'bg-red-500 text-white'
                              : 'bg-sky-500 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'motion' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-5 grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300">球头手动转向</span>
                      <span className="font-mono-num text-slate-400">{yawDeg}°</span>
                    </div>
                    <input
                      type="range"
                      min={-45}
                      max={45}
                      value={yawDeg}
                      onChange={(e) => {
                        setAutoTurn(false);
                        setYawDeg(Number(e.target.value));
                      }}
                      className="cad-slider w-full"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300">俯仰倾角预览</span>
                      <span className="font-mono-num text-slate-400">{pitchDeg}°</span>
                    </div>
                    <input
                      type="range"
                      min={-15}
                      max={20}
                      value={pitchDeg}
                      onChange={(e) => {
                        setAutoTurn(false);
                        setPitchDeg(Number(e.target.value));
                      }}
                      className="cad-slider w-full"
                    />
                  </div>
                </div>

                <div className="md:col-span-7 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">标准工程视角</span>
                    <button
                      type="button"
                      onClick={() => setAutoTurn((v) => !v)}
                      className={`text-xs font-medium transition-colors ${
                        autoTurn ? 'text-sky-400' : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {autoTurn ? '缓慢摆头演示：开启' : '缓慢摆头演示：关闭'}
                    </button>
                  </div>
                  <div className="flex items-center gap-1 bg-[#0D1117] p-1 rounded-md overflow-x-auto">
                    {CAMERA_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => triggerCameraPreset(preset)}
                        className={`flex-1 px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                          activeCam === preset.id
                            ? 'bg-[#1F2937] text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'params' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-x-5 gap-y-2.5 items-center">
                  <div className="md:col-span-3 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-white font-medium">圆形头部比例</span>
                      <span className="font-mono-num text-sky-400">
                        {Math.round(config.headScale * 100)}% · Ø{spec.dims.sphereDiameter}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.85}
                      max={1.3}
                      step={0.02}
                      value={config.headScale}
                      onChange={(e) => onUpdateConfig({ headScale: Number(e.target.value) })}
                      className="cad-slider w-full"
                      aria-label="圆形头部比例调节"
                    />
                  </div>

                  <div className="md:col-span-3 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-white font-medium">双翼整体比例</span>
                      <span className="font-mono-num text-sky-400">
                        {Math.round(config.wingScale * 100)}% · {spec.dims.wingToHeadRatio.toFixed(2)}D
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.65}
                      max={1.15}
                      step={0.02}
                      value={config.wingScale}
                      onChange={(e) => onUpdateConfig({ wingScale: Number(e.target.value) })}
                      className="cad-slider w-full"
                      aria-label="双翼整体比例调节"
                    />
                  </div>

                  <div className="md:col-span-3 flex flex-col gap-1.5">
                    <span className="text-xs text-slate-400">快速比例预设</span>
                    <div className="flex items-center gap-1 bg-[#0D1117] p-1 rounded-md">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateConfig({
                            headScale: 1.05,
                            wingScale: 0.95,
                            wingLengthScale: 1.0,
                            wingWidthScale: 1.0,
                            wingHeightScale: 1.0,
                          })
                        }
                        className={`flex-1 px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                          Math.abs(config.headScale - 1.05) < 0.01 &&
                          Math.abs(config.wingScale - 0.95) < 0.01 &&
                          Math.abs(config.wingLengthScale - 1.0) < 0.01 &&
                          Math.abs(config.wingWidthScale - 1.0) < 0.01 &&
                          Math.abs(config.wingHeightScale - 1.0) < 0.01
                            ? 'bg-sky-500 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        105/95 推荐
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateConfig({
                            headScale: 1.0,
                            wingScale: 1.0,
                            wingLengthScale: 1.0,
                            wingWidthScale: 1.0,
                            wingHeightScale: 1.0,
                          })
                        }
                        className={`flex-1 px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                          Math.abs(config.headScale - 1.0) < 0.01 &&
                          Math.abs(config.wingScale - 1.0) < 0.01 &&
                          Math.abs(config.wingLengthScale - 1.0) < 0.01 &&
                          Math.abs(config.wingWidthScale - 1.0) < 0.01 &&
                          Math.abs(config.wingHeightScale - 1.0) < 0.01
                            ? 'bg-sky-500 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        原著 1:1
                      </button>
                    </div>
                  </div>

                  <div className="md:col-span-3 flex flex-col gap-1.5">
                    <span className="text-xs text-slate-400">整机车型缩放</span>
                    <div className="flex items-center gap-1 bg-[#0D1117] p-1 rounded-md">
                      {SCALE_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            onUpdateConfig({
                              scalePreset: preset.id as ScalePresetId,
                              scaleFactor: preset.factor,
                            })
                          }
                          className={`flex-1 px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                            config.scalePreset === preset.id
                              ? 'bg-[#1F2937] text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {Math.round(preset.factor * 100)}%
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Row 2: Independent Twin Wing Length / Width / Height Manual Sliders */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-x-5 gap-y-2.5 items-center border-t border-white/8 pt-2.5">
                  <div className="md:col-span-3 flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-200 font-medium">双翼长度（外延 X）</span>
                      <span className="font-mono-num text-sky-400">
                        {Math.round(config.wingLengthScale * 100)}% · {spec.dims.wingProtrusionEach}mm
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.65}
                      max={1.4}
                      step={0.02}
                      value={config.wingLengthScale}
                      onChange={(e) => onUpdateConfig({ wingLengthScale: Number(e.target.value) })}
                      className="cad-slider w-full"
                      aria-label="双翼长度手动调节"
                    />
                  </div>

                  <div className="md:col-span-3 flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-200 font-medium">双翼宽度（前后 Z）</span>
                      <span className="font-mono-num text-sky-400">
                        {Math.round(config.wingWidthScale * 100)}% · {spec.dims.wingDepth}mm
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.65}
                      max={1.4}
                      step={0.02}
                      value={config.wingWidthScale}
                      onChange={(e) => onUpdateConfig({ wingWidthScale: Number(e.target.value) })}
                      className="cad-slider w-full"
                      aria-label="双翼宽度手动调节"
                    />
                  </div>

                  <div className="md:col-span-3 flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-200 font-medium">双翼高度（纵高 Y）</span>
                      <span className="font-mono-num text-sky-400">
                        {Math.round(config.wingHeightScale * 100)}% · {spec.dims.wingRootHeight}mm
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.65}
                      max={1.4}
                      step={0.02}
                      value={config.wingHeightScale}
                      onChange={(e) => onUpdateConfig({ wingHeightScale: Number(e.target.value) })}
                      className="cad-slider w-full"
                      aria-label="双翼高度手动调节"
                    />
                  </div>

                  <div className="md:col-span-3 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateConfig({
                          wingLengthScale: 1.0,
                          wingWidthScale: 1.0,
                          wingHeightScale: 1.0,
                        })
                      }
                      className="w-full rounded-md border border-white/10 bg-[#0D1117] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-sky-500/40 hover:text-white transition-colors whitespace-nowrap"
                    >
                      重置双翼长宽高 (100%)
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
