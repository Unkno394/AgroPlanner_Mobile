export interface FieldData {
  id?: string;
  name: string;
  area: number;
  crop: string;
  isActive: boolean;
  soilType: string;
  soilData?: SoilData;
  segmentLengths: { segment: string; length: number }[];
  notes: string;
  cropRotationHistory: string;
  plannedOperations: PlannedOperation[];
  fertilizers: Fertilizer[];
  irrigationSystem: IrrigationSystem;
  coordinates?: { lat: number; lng: number };
  polygon?: LLPoint[];
  region?: string;
}

export interface SoilData {
  ph: number;
  organicCarbon: number;
  clay: number;
  sand: number;
  silt: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
}

export interface PlannedOperation {
  type: string;
  date: string;
  status: 'planned' | 'completed' | 'cancelled';
}

export interface Fertilizer {
  type: string;
  name: string;
  applicationDate: string;
  amount: number;
  unit: string;
}

export interface IrrigationSystem {
  hasSystem: boolean;
  type: string;
  description: string;
}
