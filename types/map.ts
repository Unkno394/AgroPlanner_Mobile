export interface LLPoint {
  latitude: number;
  longitude: number;
  name?: string;
  id?: string;
}

export interface FieldShape {
  id: string;
  points: LLPoint[];
  area: number;
  region?: string;
  createdAt: string;
}

export interface DrawingState {
  drawingMode: boolean;
  currentPoints: LLPoint[];
  isComplete: boolean;
}

export interface MapRegion {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}
// types/map.ts - Добавляем новые типы
export interface Region {
  id: string;
  name: string;
  bounds?: {
    minLat: number;
    maxLat: number;
    minLng: number;
    maxLng: number;
  };
}

export interface MapHandle {
  isPointInRussia: (lat: number, lng: number) => boolean;
  findRegionForPoint: (lat: number, lng: number) => Region | null;
  flyToCoordinates: (lat: number, lng: number, zoom?: number) => void;
  searchCity: (cityName: string) => Promise<{ lat: number; lng: number; name: string } | null>;
}