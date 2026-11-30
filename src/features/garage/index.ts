export { default as GarageEmpty } from "./components/GarageEmpty";
export { default as GarageTabs } from "./components/GarageTabs";
export { default as GarageVehicleCard } from "./components/GarageVehicleCard";
export { default as MainVehicleCard } from "./components/MainVehicleCard";
export { default as VehiclePhoto } from "./components/VehiclePhoto";
export { MainBadge, VehicleTypeBadge } from "./components/VehicleTypeBadge";
export { useMyGarage } from "./hooks/useMyGarage";
export { garageService } from "./services/garage.service";
export type { GarageVehicle, VehicleStats } from "./types";
export { vehicleLine, vehicleName, vehicleSpecs } from "./utils";
export { default as VehicleForm } from "./components/VehicleForm";
export {
  EMPTY_VEHICLE_FORM,
  formToPayload,
  formToUpdatePayload,
  vehicleToForm,
  type VehicleFormValues,
  type VehiclePayload,
} from "./vehicle-form";
export { default as VehicleProfileView, type BuildTabContext } from "./components/profile/VehicleProfileView";
export { useVehicleProfile } from "./hooks/useVehicleProfile";
export { vehicleService } from "./services/vehicle.service";
export type { VehicleProfile } from "./types";
export { default as EditVehicleView } from "./components/EditVehicleView";
export { default as VehicleModel3D } from "./components/profile/VehicleModel3DLazy";
export { BLEED, CONTAINER, DISPLAY, H1, LABEL } from "./components/profile/layout";
export { PAINTS, colorToCss, formatMoney, formatMonth, vehicleDetails } from "./utils";
export { ALL_PAINTS, FINISHES, PAINT_GROUPS, formatPaint, parsePaint, type Finish } from "./paint";
