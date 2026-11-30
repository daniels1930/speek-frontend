import type { GarageVehicle, VehicleType } from "./types";

// Lo que se escribe en el formulario de Add vehicle (y luego Edit vehicle). Todo texto para los inputs
export interface VehicleFormValues {
  type: VehicleType;
  name: string;
  brand: string;
  model: string;
  generation: string;
  year: string;
  color: string;
  motor: string;
  potence: string;
  transmission: string;
  traction: string;
  kilometraje: string;
  description: string;
  photo: string;
  gallery: string[];
}

// Cuerpo de POST /car (CreateCarDto en el backend)
export interface VehiclePayload {
  type: VehicleType;
  name: string;
  brand: string;
  model: string;
  generation?: string;
  year?: number;
  color?: string;
  motor?: string;
  potence?: string;
  transmission?: string;
  traction?: string;
  kilometraje?: number;
  description?: string;
  photo?: string;
}

export type VehicleFormErrors = Partial<
  Record<keyof VehicleFormValues, string>
>;

// Mismos límites que el DTO del backend
export const NAME_MAX = 80;
export const DESCRIPTION_MAX = 500;
export const GALLERY_MAX = 12;
export const MAX_YEAR = new Date().getFullYear() + 1;

// Fotos: lo mismo que acepta POST /uploads (Figma: "JPG or PNG · up to 10 MB")
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const IMAGE_MAX_BYTES = 10 * 1024 * 1024;

// Revisa la foto antes de subirla; devuelve el error o null si está bien
export function checkImage(file: File): string | null {
  if (!IMAGE_TYPES.includes(file.type))
    return "The image must be JPG, PNG or WebP";
  if (file.size > IMAGE_MAX_BYTES) return "The image cannot exceed 10 MB";
  return null;
}

// Opciones de las listas (Figma: "Manual, Automatic, DCT, CVT" y "FWD, RWD, AWD, 4x4")
export const TRANSMISSIONS = ["Manual", "Automatic", "DCT", "CVT"];
export const DRIVETRAINS = ["FWD", "RWD", "AWD", "4x4"];

// Marcas y modelos para sugerir mientras se escribe (se puede escribir cualquier otro)
export const BRANDS: Record<VehicleType, Record<string, string[]>> = {
  carro: {
    BMW: ["M2", "M3", "M4", "M5", "Z4"],
    Chevrolet: ["Camaro SS", "Corvette", "Onix"],
    Ferrari: ["296 GTB", "F8 Tributo", "Roma"],
    Ford: ["Mustang GT", "Focus RS", "Ranger"],
    Honda: ["Civic Type R", "Civic Si", "NSX"],
    Lamborghini: ["Huracán", "Revuelto", "Urus"],
    Mazda: ["MX-5 Miata", "RX-7", "Mazda 3"],
    "Mercedes-Benz": ["AMG GT", "C63 AMG", "G63 AMG"],
    Nissan: ["370Z", "GT-R", "Silvia S15"],
    Porsche: ["911 GT3", "718 Cayman", "Taycan"],
    Subaru: ["WRX STI", "BRZ"],
    Toyota: ["Supra", "GR86", "Corolla GR"],
    Volkswagen: ["Golf GTI", "Golf R"],
  },
  moto: {
    BMW: ["S 1000 RR", "R 1250 GS"],
    Ducati: ["Panigale V4", "SuperSport", "Monster"],
    Honda: ["CBR600RR", "CBR1000RR-R", "Africa Twin"],
    Kawasaki: ["Ninja ZX-6R", "Ninja 400", "Z900"],
    KTM: ["RC 390", "Duke 390", "1290 Super Duke R"],
    Suzuki: ["GSX-R750", "Hayabusa"],
    Yamaha: ["YZF-R1", "YZF-R6", "MT-09"],
  },
};

export const EMPTY_VEHICLE_FORM: VehicleFormValues = {
  type: "carro",
  name: "",
  brand: "",
  model: "",
  generation: "",
  year: "",
  color: "",
  motor: "",
  potence: "",
  transmission: "",
  traction: "",
  kilometraje: "",
  description: "",
  photo: "",
  gallery: [],
};

// Un vehículo guardado → valores del formulario (para Edit vehicle)
export function vehicleToForm(
  vehicle: GarageVehicle,
  gallery: string[] = [],
): VehicleFormValues {
  return {
    type: vehicle.type,
    name: vehicle.name ?? "",
    brand: vehicle.brand,
    model: vehicle.model,
    generation: vehicle.generation ?? "",
    year: vehicle.year?.toString() ?? "",
    color: vehicle.color ?? "",
    motor: vehicle.motor ?? "",
    potence: vehicle.potence ?? "",
    transmission: vehicle.transmission ?? "",
    traction: vehicle.traction ?? "",
    kilometraje: vehicle.kilometraje?.toString() ?? "",
    description: vehicle.description ?? "",
    photo: vehicle.photo ?? "",
    gallery,
  };
}

function isUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

// Las mismas reglas del CreateCarDto, con sus mismos mensajes
export function validateVehicleForm(
  values: VehicleFormValues,
): VehicleFormErrors {
  const errors: VehicleFormErrors = {};
  const name = values.name.trim();

  if (!name) errors.name = "The vehicle name is required";
  else if (name.length > NAME_MAX)
    errors.name = `The vehicle name cannot exceed ${NAME_MAX} characters`;

  if (!values.brand.trim()) errors.brand = "The brand is required";
  if (!values.model.trim()) errors.model = "The model is required";

  if (values.year) {
    const year = Number(values.year);
    if (!Number.isInteger(year) || year < 1886)
      errors.year = "The year is not valid";
    else if (year > MAX_YEAR)
      errors.year = "The year cannot be later than next year";
  }

  if (values.kilometraje) {
    const km = Number(values.kilometraje);
    if (!Number.isInteger(km))
      errors.kilometraje = "The mileage must be an integer";
    else if (km < 0) errors.kilometraje = "The mileage cannot be negative";
  }

  if (values.description.length > DESCRIPTION_MAX) {
    errors.description = `The description cannot exceed ${DESCRIPTION_MAX} characters`;
  }

  if (values.photo && !isUrl(values.photo))
    errors.photo = "The main photo is not valid";

  return errors;
}

// Valores del formulario → cuerpo para el backend (los opcionales vacíos no se mandan)
export function formToPayload(values: VehicleFormValues): VehiclePayload {
  const text = (value: string) => value.trim() || undefined;
  const number = (value: string) => (value.trim() ? Number(value) : undefined);

  return {
    type: values.type,
    name: values.name.trim(),
    brand: values.brand.trim(),
    model: values.model.trim(),
    generation: text(values.generation),
    year: number(values.year),
    color: text(values.color),
    motor: text(values.motor),
    potence: text(values.potence),
    transmission: text(values.transmission),
    // La tracción solo aplica a carros (el backend rechaza una moto con tracción)
    traction: values.type === "moto" ? undefined : text(values.traction),
    kilometraje: number(values.kilometraje),
    description: text(values.description),
    photo: text(values.photo),
  };
}

// Para Edit vehicle: lo que se dejó vacío se manda como null para que el backend lo borre
// (con undefined el PATCH lo dejaría como estaba)
export type VehicleUpdatePayload = {
  [K in keyof VehiclePayload]-?: VehiclePayload[K] | null;
};

export function formToUpdatePayload(
  values: VehicleFormValues,
): VehicleUpdatePayload {
  const payload = formToPayload(values);
  return {
    type: payload.type,
    name: payload.name,
    brand: payload.brand,
    model: payload.model,
    generation: payload.generation ?? null,
    year: payload.year ?? null,
    color: payload.color ?? null,
    motor: payload.motor ?? null,
    potence: payload.potence ?? null,
    transmission: payload.transmission ?? null,
    traction: payload.traction ?? null,
    kilometraje: payload.kilometraje ?? null,
    description: payload.description ?? null,
    photo: payload.photo ?? null,
  };
}
