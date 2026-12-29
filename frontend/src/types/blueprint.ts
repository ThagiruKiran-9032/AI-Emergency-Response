export interface Point2D {
  x: number;
  y: number;
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DetectedRoom {
  id: string;
  name: string;
  type: string;
  floor: number;
  area_sqm: number;
  bounds: BoundingBox;
  center: Point2D;
  confidence: number;
  confidence_level: 'HIGH' | 'MEDIUM' | 'LOW';
  capacity: number | null;
  capacity_source: string;
}

export interface DetectedCorridor {
  id: string;
  floor: number;
  width_m: number;
  bounds: BoundingBox;
  confidence: number;
}

export interface DetectedDoor {
  id: string;
  connects: string[];
  width_m: number;
  location: Point2D;
  confidence: number;
}

export interface DetectedStair {
  id: string;
  connects_floors: number[];
  location: Point2D;
  confidence: number;
}

export interface DetectedExit {
  id: string;
  floor: number;
  location: Point2D;
  is_emergency_exit: boolean;
  confidence: number;
}

export interface ExtractionSummary {
  total_floors: number;
  rooms_detected: number;
  corridors_detected: number;
  doors_detected: number;
  stairs_detected: number;
  exits_detected: number;
  overall_confidence_pct: number;
  low_confidence_warnings: string[];
}

export interface StructuredBuildingModel {
  building_name: string;
  floors_count: number;
  width_px: number;
  height_px: number;
  scale_m_per_px: number;
  rooms: DetectedRoom[];
  corridors: DetectedCorridor[];
  doors: DetectedDoor[];
  stairs: DetectedStair[];
  exits: DetectedExit[];
  summary: ExtractionSummary;
}

export interface BlueprintUploadResponse {
  filename: string;
  file_type: string;
  image_url: string;
  width_px: number;
  height_px: number;
  message: string;
}

export interface BlueprintAnalysisResponse {
  building_model: StructuredBuildingModel;
  processed_overlay_url: string;
  progress_steps: { step: string; title: string; status: string }[];
}
