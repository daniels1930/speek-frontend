"use client";

import dynamic from "next/dynamic";

// El visor 3D (three.js) solo se descarga en el navegador y cuando una página lo usa
const VehicleModel3DLazy = dynamic(() => import("./VehicleModel3D"), {
  ssr: false,
  loading: () => (
    <span className="loading loading-spinner loading-md absolute top-1/2 left-1/2 -translate-1/2" />
  ),
});

export default VehicleModel3DLazy;
