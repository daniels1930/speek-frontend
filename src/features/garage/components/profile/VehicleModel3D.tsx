"use client";

import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Center,
  ContactShadows,
  Environment,
  Lightformer,
  useGLTF,
} from "@react-three/drei";
import {
  Box3,
  Color,
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Vector3,
  type Group,
  type Material,
} from "three";
import { clone as cloneWithSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";
import { FINISH_MATERIAL, type Finish } from "../../paint";
import type { VehicleType } from "../../types";

type Vec3 = [number, number, number];

// Dónde va cada punto (hotspot) sobre el modelo.
// pos: fracción de la caja del modelo en x, y, z (0 = mínimo, 1 = máximo)
// normal: hacia dónde mira esa cara (inclinada hacia el lado que se ve); si apunta lejos de la cámara, el punto se oculta
type Anchor = { pos: Vec3; normal: Vec3 };

// Un modelo por tipo. Cada uno sabe cuál de sus materiales es la pintura
// angle: hacia dónde mira (los dos con el frente a la izquierda, como en el Figma)
// length: largo en la escena, ajustado para que los dos ocupen lo mismo en pantalla (la moto es más alta)
// focusY: altura a la que apunta la cámara para que quede centrado
const MODELS: Record<
  VehicleType,
  {
    url: string;
    paint: string;
    paintIsTexture: boolean;
    angle: number;
    length: number;
    focusY: number;
    anchors: Record<string, Anchor>;
  }
> = {
  // Corvette: la pintura es un color liso. El frente apunta a +z y el lado que se ve es +x
  carro: {
    url: "/models/car.glb",
    paint: "Material_283",
    paintIsTexture: false,
    angle: -0.6,
    length: 5,
    focusY: 0.5,
    // Medidas reales del modelo: discos de freno en z 0.15 / 0.79, escape en z 0, alerón arriba atrás
    anchors: {
      wheels: { pos: [0.97, 0.27, 0.79], normal: [1, 0, 0] },
      tires: { pos: [0.97, 0.24, 0.15], normal: [1, 0, 0] },
      suspension: { pos: [0.95, 0.52, 0.17], normal: [1, 0, 0] },
      exhaust: { pos: [0.5, 0.27, 0], normal: [0.4, 0, -1] },
      engine: { pos: [0.5, 0.82, 0.3], normal: [0.7, 1, 0] },
      performance: { pos: [0.95, 0.6, 0.33], normal: [1, 0.2, 0] },
      exterior: { pos: [0.5, 0.72, 0.04], normal: [0.6, 1, -1] },
      interior: { pos: [0.8, 0.75, 0.55], normal: [1, 1, 0] },
      electronics: { pos: [0.85, 0.5, 0.97], normal: [0.6, 0, 1] },
      other: { pos: [0.95, 0.5, 0.62], normal: [1, 0, 0] },
    },
  },
  // Kawasaki H2R: la pintura es una imagen gris oscuro con calcomanías → se cambia solo el gris.
  // El frente apunta a +x y el lado que se ve (el del escape) es +z
  moto: {
    url: "/models/moto.glb",
    paint: "mat_livery_0_306_001_COLOR_0",
    paintIsTexture: true,
    // La moto viene mirando al otro lado: media vuelta (π) y el mismo giro leve hacia la cámara
    angle: Math.PI + 0.35,
    length: 3.2,
    focusY: 0.8,
    // Medidas reales del modelo: rueda trasera en x 0.17, delantera en x 0.86, escape en el lado +z
    anchors: {
      wheels: { pos: [0.86, 0.27, 0.82], normal: [0, 0, 1] },
      tires: { pos: [0.17, 0.29, 0.86], normal: [0, 0, 1] },
      suspension: { pos: [0.38, 0.48, 0.62], normal: [0, 0, 1] },
      exhaust: { pos: [0.32, 0.31, 0.9], normal: [0, 0, 1] },
      engine: { pos: [0.53, 0.36, 0.76], normal: [0, 0, 1] },
      performance: { pos: [0.62, 0.55, 0.76], normal: [0, 0, 1] },
      exterior: { pos: [0.72, 0.66, 0.85], normal: [0, 0, 1] },
      interior: { pos: [0.33, 0.72, 0.5], normal: [0, 1, 0.6] },
      electronics: { pos: [0.95, 0.76, 0.5], normal: [1, 0, 0.6] },
      other: { pos: [0.5, 0.6, 0.85], normal: [0, 0, 1] },
    },
  },
};

const DEFAULT_CAMERA = new Vector3(0, 1.1, 6);

/** Punto sobre una pieza con mejoras (id = categoría, ej. "Suspension") */
export interface Hotspot {
  id: string;
  label: string;
  /** Con mejoras: punto rojo que late. Sin mejoras: punto tenue (igual se puede tocar) */
  hasMods: boolean;
}

interface VehicleModel3DProps {
  type: VehicleType;
  /** Color CSS del vehículo; null deja el color original del modelo */
  paint: string | null;
  /** Acabado de la pintura (Gloss, Matte, Metallic, Satin) */
  finish?: Finish;
  /** Zona donde se sigue el cursor (todo el banner, no solo el canvas) */
  trackRef: RefObject<HTMLElement | null>;
  /** Giro extra en radianes (el visor del Build lo cambia al arrastrar o con las flechas) */
  spinRef?: RefObject<number>;
  /** true mientras el usuario arrastra el modelo (el giro automático se pausa) */
  draggingRef?: RefObject<boolean>;
  /** "tilt" (perfil): sigue el cursor y se balancea. "showroom" (Build): gira solo y despacio, como en un concesionario */
  mode?: "tilt" | "showroom";
  hotspots?: Hotspot[];
  selected?: string | null;
  onSelect?: (id: string | null) => void;
}

// Figma: Car render del banner y Build showroom, pero en 3D
export default function VehicleModel3D({
  type,
  paint,
  finish = "Gloss",
  trackRef,
  spinRef,
  draggingRef,
  mode = "tilt",
  hotspots = [],
  selected = null,
  onSelect,
}: VehicleModel3DProps) {
  // Posición en el mundo de cada punto (la actualizan los puntos y la usa la cámara)
  const positions = useRef(new Map<string, Vector3>());
  // Botones de los puntos (HTML normal encima del Canvas); el visor los mueve a su pieza en cada cuadro
  const buttons = useRef(new Map<string, HTMLButtonElement>());

  // Fuera de la pantalla (más abajo en la página u oculto) no se dibuja: ahorra batería y CPU
  const wrapper = useRef<HTMLDivElement>(null);
  const [isOnScreen, setIsOnScreen] = useState(true);
  useEffect(() => {
    const element = wrapper.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setIsOnScreen(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={wrapper} className="relative size-full">
      <Canvas
        frameloop={isOnScreen ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: DEFAULT_CAMERA.toArray(), fov: 30 }}
        gl={{ antialias: true, alpha: true }}
        // La cámara mira al centro del vehículo (que está apoyado en el piso)
        onCreated={({ camera }) => camera.lookAt(0, MODELS[type].focusY, 0)}
        aria-label="3D model of the vehicle"
        role="img"
      >
        <ambientLight intensity={0.4} />
        <directionalLight position={[4, 6, 4]} intensity={1.6} />
        {/* Reflejos de estudio armados aquí mismo (no descarga ningún archivo HDR) */}
        <Environment resolution={256}>
          <Lightformer intensity={3} position={[0, 5, -2]} scale={[10, 2, 1]} />
          <Lightformer
            intensity={2}
            position={[-5, 1, 1]}
            rotation-y={Math.PI / 2}
            scale={[8, 2, 1]}
          />
          <Lightformer
            intensity={2}
            position={[5, 1, 1]}
            rotation-y={-Math.PI / 2}
            scale={[8, 2, 1]}
          />
          <Lightformer
            intensity={4}
            color="#e8001c"
            position={[2, 0.5, -4]}
            scale={[6, 1, 1]}
          />
        </Environment>

        <Suspense fallback={null}>
          <Turntable
            baseAngle={MODELS[type].angle}
            trackRef={trackRef}
            spinRef={spinRef}
            draggingRef={draggingRef}
            paused={selected !== null}
            mode={mode}
          >
            <Center top>
              <VehicleModel
                type={type}
                paint={paint}
                finish={finish}
                hotspots={hotspots}
                selected={selected}
                positions={positions}
                buttons={buttons}
              />
            </Center>
          </Turntable>
          <ContactShadows
            position={[0, 0, 0]}
            opacity={0.6}
            scale={12}
            blur={2.4}
            far={3}
          />
          {mode === "showroom" && (
            <CameraRig
              focusY={MODELS[type].focusY}
              selected={selected}
              positions={positions}
            />
          )}
        </Suspense>
      </Canvas>
      {/* Capa de los puntos: cada botón se ubica sobre su pieza (lo hace HotspotMarker) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {hotspots.map((hotspot) => {
          const isActive = hotspot.id === selected;
          return (
            <button
              key={hotspot.id}
              ref={(element) => {
                if (element) buttons.current.set(hotspot.id, element);
                else buttons.current.delete(hotspot.id);
              }}
              type="button"
              aria-label={`${hotspot.label} mods`}
              aria-pressed={isActive}
              // Que tocar el punto no empiece a girar el modelo
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => onSelect?.(isActive ? null : hotspot.id)}
              style={{ opacity: 0 }}
              className="group/hotspot absolute top-0 left-0 flex size-11 items-center justify-center transition-opacity duration-200"
            >
              {!isActive && hotspot.hasMods && (
                <span
                  aria-hidden
                  className="absolute size-6 animate-ping rounded-full bg-primary/50 [animation-duration:1.6s]"
                />
              )}
              <span
                aria-hidden
                className={`relative flex items-center justify-center rounded-full border-2 bg-base-100/60 transition-all group-hover/hotspot:scale-110 ${
                  hotspot.hasMods || isActive
                    ? "border-primary"
                    : "border-base-content/60"
                } ${isActive ? "size-8 bg-primary/30" : "size-6"}`}
              >
                <span
                  className={`size-2.5 rounded-full ${hotspot.hasMods || isActive ? "bg-primary" : "bg-base-content/60"}`}
                />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Gira el modelo. Perfil: hacia el cursor sobre el banner o con un vaivén lento.
// Build: da vueltas despacio (una cada ~50 s); se pausa al arrastrarlo o con una pieza abierta
function Turntable({
  baseAngle,
  trackRef,
  spinRef,
  draggingRef,
  paused,
  mode,
  children,
}: {
  baseAngle: number;
  trackRef: RefObject<HTMLElement | null>;
  spinRef?: RefObject<number>;
  draggingRef?: RefObject<boolean>;
  paused: boolean;
  mode: "tilt" | "showroom";
  children: React.ReactNode;
}) {
  const group = useRef<Group>(null);
  // Cursor en el banner de -1 a 1 (null = afuera)
  const cursor = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (mode !== "tilt") return;
    function onMove(event: PointerEvent) {
      const area = trackRef.current?.getBoundingClientRect();
      if (!area) return;
      const x = (event.clientX - area.left) / area.width;
      const y = (event.clientY - area.top) / area.height;
      cursor.current =
        x >= 0 && x <= 1 && y >= 0 && y <= 1
          ? { x: x * 2 - 1, y: y * 2 - 1 }
          : null;
    }
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [trackRef, mode]);

  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    // Build: vuelta lenta y continua mientras nadie lo toca
    if (mode === "showroom" && spinRef && !paused && !draggingRef?.current) {
      spinRef.current += delta * 0.12;
    }
    const ease = 1 - Math.exp(-delta * (mode === "showroom" ? 6 : 3));
    const target = mode === "tilt" ? cursor.current : null;
    // Perfil: con el cursor gira hasta ~30° hacia él; sin cursor, vaivén lento
    const turn =
      mode === "tilt"
        ? target
          ? target.x * 0.55
          : Math.sin(clock.elapsedTime * 0.5) * 0.25
        : 0;
    const tilt = target ? target.y * 0.08 : 0;
    group.current.rotation.y = MathUtils.lerp(
      group.current.rotation.y,
      baseAngle + (spinRef?.current ?? 0) + turn,
      ease,
    );
    group.current.rotation.x = MathUtils.lerp(
      group.current.rotation.x,
      tilt,
      ease,
    );
  });

  return <group ref={group}>{children}</group>;
}

// Build: al elegir una pieza la cámara vuela hacia ella; al cerrarla vuelve a la vista general
function CameraRig({
  focusY,
  selected,
  positions,
}: {
  focusY: number;
  selected: string | null;
  positions: RefObject<Map<string, Vector3>>;
}) {
  const camera = useThree((state) => state.camera);
  const look = useRef(new Vector3(0, focusY, 0));
  const goalPosition = useRef(new Vector3());
  const goalLook = useRef(new Vector3());

  useFrame(({ size }, delta) => {
    const ease = 1 - Math.exp(-delta * 2.5);
    // En pantallas angostas (celular) la cámara se aleja para que el vehículo quepa completo
    const aspect = size.width / Math.max(size.height, 1);
    const distance = aspect < 1.6 ? 1.6 / aspect : 1;
    const part = selected ? positions.current.get(selected) : undefined;

    if (part) {
      // Se acerca desde el lado de la pieza (o de frente si está en el centro), un poco desde arriba
      const away = new Vector3(part.x, 0, part.z);
      if (away.lengthSq() < 0.04) away.set(0, 0, 1);
      away.normalize();
      goalPosition.current
        .copy(part)
        .addScaledVector(away, 2.6)
        .add(new Vector3(0, 0.7, 0));
      goalLook.current.copy(part);
    } else {
      goalPosition.current.copy(DEFAULT_CAMERA).multiplyScalar(distance);
      goalLook.current.set(0, focusY, 0);
    }

    camera.position.lerp(goalPosition.current, ease);
    look.current.lerp(goalLook.current, ease);
    camera.lookAt(look.current);
  });

  return null;
}

function VehicleModel({
  type,
  paint,
  finish,
  hotspots,
  selected,
  positions,
  buttons,
}: {
  type: VehicleType;
  paint: string | null;
  finish: Finish;
  hotspots: Hotspot[];
  selected: string | null;
  positions: RefObject<Map<string, Vector3>>;
  buttons: RefObject<Map<string, HTMLButtonElement>>;
}) {
  const model = MODELS[type];
  const { scene } = useGLTF(model.url);
  // Copia propia de la escena: así cambiar la pintura no afecta otro perfil abierto
  const clone = useMemo(() => {
    // SkeletonUtils copia también el esqueleto: la moto es un modelo con huesos y, con una copia
    // normal, sus piezas seguían amarradas al original y no giraban ni cambiaban de tamaño
    const copy = cloneWithSkeleton(scene);
    // La moto trae colores por vértice en negro (sobras del modelo original) que oscurecen
    // todo y no dejan ver la pintura: se ignoran
    copy.traverse((object) => {
      if (object instanceof Mesh)
        (object.material as Material).vertexColors = false;
    });
    return copy;
  }, [scene]);

  // Caja real del modelo (con los huesos aplicados): da la escala y la posición de los puntos
  const box = useMemo(() => {
    clone.updateMatrixWorld(true);
    return new Box3().setFromObject(clone, true);
  }, [clone]);
  // Los dos modelos vienen a escalas distintas: se llevan al mismo largo
  const scale = useMemo(() => {
    const size = box.getSize(new Vector3());
    return model.length / Math.max(size.x, size.z, 0.001);
  }, [box, model.length]);

  useEffect(() => {
    if (!paint) return;
    const color = new Color(paint);
    const look = FINISH_MATERIAL[finish];
    const painted: Material[] = [];

    clone.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      const material = object.material as Material;
      if (
        material.name !== model.paint ||
        !(material instanceof MeshStandardMaterial)
      )
        return;

      // Cada carro con su propio material de pintura
      const own = material.clone();
      if (model.paintIsTexture) repaintTexture(own, color);
      else own.color.copy(color);
      // El acabado decide qué tan brillante y metálica se ve la pintura
      own.metalness = look.metalness;
      own.roughness = look.roughness;
      own.metalnessMap = null;
      own.roughnessMap = null;
      if (own instanceof MeshPhysicalMaterial) own.clearcoat = look.clearcoat;
      object.material = own;
      painted.push(own);
    });

    return () => painted.forEach((material) => material.dispose());
  }, [clone, model, paint, finish]);

  return (
    <group scale={scale}>
      <primitive object={clone} />
      {hotspots.map((hotspot) => {
        const anchor =
          model.anchors[hotspot.id.toLowerCase()] ?? model.anchors.other;
        return (
          <HotspotMarker
            key={hotspot.id}
            hotspot={hotspot}
            anchor={anchor}
            box={box}
            isActive={hotspot.id === selected}
            positions={positions}
            buttons={buttons}
          />
        );
      })}
    </group>
  );
}

// Figma: Hotspot. Calcula dónde queda la pieza en la pantalla y mueve su botón ahí;
// lo oculta cuando la pieza queda del otro lado del vehículo
function HotspotMarker({
  hotspot,
  anchor,
  box,
  isActive,
  positions,
  buttons,
}: {
  hotspot: Hotspot;
  anchor: Anchor;
  box: Box3;
  isActive: boolean;
  positions: RefObject<Map<string, Vector3>>;
  buttons: RefObject<Map<string, HTMLButtonElement>>;
}) {
  const group = useRef<Group>(null);
  const local = useMemo(() => {
    const size = box.getSize(new Vector3());
    return new Vector3(
      box.min.x + anchor.pos[0] * size.x,
      box.min.y + anchor.pos[1] * size.y,
      box.min.z + anchor.pos[2] * size.z,
    );
  }, [anchor, box]);
  const normal = useMemo(
    () => new Vector3(...anchor.normal).normalize(),
    [anchor],
  );
  const world = useRef(new Vector3());
  const worldNormal = useRef(new Vector3());
  const toCamera = useRef(new Vector3());
  const screen = useRef(new Vector3());

  useFrame(({ camera, size }) => {
    const button = buttons.current.get(hotspot.id);
    if (!group.current || !button) return;
    group.current.getWorldPosition(world.current);
    positions.current.set(hotspot.id, world.current.clone());

    // ¿La cara de la pieza mira a la cámara?
    worldNormal.current
      .copy(normal)
      .transformDirection(group.current.matrixWorld);
    toCamera.current.copy(camera.position).sub(world.current).normalize();
    const visible = isActive || worldNormal.current.dot(toCamera.current) > 0.2;

    // Posición en pantalla (en píxeles del canvas)
    screen.current.copy(world.current).project(camera);
    const x = ((screen.current.x + 1) / 2) * size.width;
    const y = ((1 - screen.current.y) / 2) * size.height;
    button.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    button.style.opacity = visible ? "1" : "0";
    button.style.pointerEvents = visible ? "auto" : "none";
  });

  return <group ref={group} position={local} />;
}

// En la textura de la moto se reemplaza solo el gris de fondo por la pintura; los logos quedan
function repaintTexture(material: MeshStandardMaterial, color: Color) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uPaint = { value: color };
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", "uniform vec3 uPaint;\nvoid main() {")
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        // Gris oscuro y sin color = pintura de fondo; los logos (claros o de color) se quedan
        float lum = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
        float chroma = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)) - min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b));
        float paintMask = (1.0 - smoothstep(0.03, 0.09, lum)) * (1.0 - smoothstep(0.02, 0.06, chroma));
        diffuseColor.rgb = mix(diffuseColor.rgb, uPaint, paintMask);`,
      );
  };
  // Cambia el programa del shader para cada color
  material.customProgramCacheKey = () => `livery-${color.getHexString()}`;
  material.needsUpdate = true;
}

useGLTF.preload(MODELS.carro.url);
