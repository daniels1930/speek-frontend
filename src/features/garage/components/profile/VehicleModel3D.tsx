"use client";

import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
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
  MeshStandardMaterial,
  Vector3,
  type Group,
  type Material,
} from "three";
import { clone as cloneWithSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { VehicleType } from "../../types";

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
  }
> = {
  // Corvette: la pintura es un color liso → se cambia directo
  carro: {
    url: "/models/car.glb",
    paint: "Material_283",
    paintIsTexture: false,
    angle: -0.6,
    length: 5,
    focusY: 0.5,
  },
  // Kawasaki H2R: la pintura es una imagen gris oscuro con calcomanías → se cambia solo el gris
  moto: {
    url: "/models/moto.glb",
    paint: "mat_livery_0_306_001_COLOR_0",
    paintIsTexture: true,
    // La moto viene mirando al otro lado: media vuelta (π) y el mismo giro leve hacia la cámara
    angle: Math.PI + 0.35,
    length: 3.2,
    focusY: 0.8,
  },
};

interface VehicleModel3DProps {
  type: VehicleType;
  /** Color CSS del vehículo; null deja el color original del modelo */
  paint: string | null;
}

interface VehicleModel3DViewProps extends VehicleModel3DProps {
  /** Zona donde se sigue el cursor (todo el banner, no solo el canvas) */
  trackRef: RefObject<HTMLElement | null>;
}

// Figma: Car render del banner del Build, pero en 3D: se inclina un poco siguiendo el cursor
export default function VehicleModel3D({
  type,
  paint,
  trackRef,
}: VehicleModel3DViewProps) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 1.1, 6], fov: 30 }}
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
        <Tilt baseAngle={MODELS[type].angle} trackRef={trackRef}>
          <Center top>
            <VehicleModel type={type} paint={paint} />
          </Center>
        </Tilt>
        <ContactShadows
          position={[0, 0, 0]}
          opacity={0.6}
          scale={12}
          blur={2.4}
          far={3}
        />
      </Suspense>
    </Canvas>
  );
}

// Gira el modelo hacia el cursor mientras está sobre el banner; si no, se balancea despacio
function Tilt({
  baseAngle,
  trackRef,
  children,
}: {
  baseAngle: number;
  trackRef: RefObject<HTMLElement | null>;
  children: React.ReactNode;
}) {
  const group = useRef<Group>(null);
  // Cursor en el banner de -1 a 1 (null = afuera)
  const cursor = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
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
  }, [trackRef]);

  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    const ease = 1 - Math.exp(-delta * 3);
    const target = cursor.current;
    // Con el cursor: gira hasta ~30° hacia él. Sin cursor: vaivén lento
    const turn = target
      ? target.x * 0.55
      : Math.sin(clock.elapsedTime * 0.5) * 0.25;
    const tilt = target ? target.y * 0.08 : 0;
    group.current.rotation.y = MathUtils.lerp(
      group.current.rotation.y,
      baseAngle + turn,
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

function VehicleModel({ type, paint }: VehicleModel3DProps) {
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
  // Los dos modelos vienen a escalas distintas: se llevan al mismo largo
  const scale = useMemo(() => {
    clone.updateMatrixWorld(true);
    // precise: mide la forma real (con los huesos aplicados), no la caja guardada en el archivo
    const size = new Box3().setFromObject(clone, true).getSize(new Vector3());
    return model.length / Math.max(size.x, size.z, 0.001);
  }, [clone, model.length]);

  useEffect(() => {
    if (!paint) return;
    const color = new Color(paint);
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
      // Pintura brillante pero no espejo: así se nota el color y no solo los reflejos
      own.metalness = 0.4;
      own.roughness = 0.35;
      own.metalnessMap = null;
      own.roughnessMap = null;
      object.material = own;
      painted.push(own);
    });

    return () => painted.forEach((material) => material.dispose());
  }, [clone, model, paint]);

  return <primitive object={clone} scale={scale} />;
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
