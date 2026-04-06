export interface BoundingBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  confidence: number;
}

export interface VehicleInfo {
  vehicle_type: string;
  main_color: string;
  view_angle: string;
}

export interface DamageRegion {
  damage_type: string;
  vehicle_zone: string;
  description: string;
  severity: number; // 1-5
  severity_label: string;
  bounding_box: BoundingBox;
  approximate_size: string | null;
  affects_structure: boolean;
  repair_recommendation: string;
  detected_by: string; // "yolo" | "vlm" | "ambos"
  vlm_confidence: number | null;
}

export interface DamageAnalysisResponse {
  success: boolean;
  vehicle: VehicleInfo;
  damages: DamageRegion[];
  additional_damages: string[];
  summary: string;
  urgency_level: string;
  recommendation: string;
  total_damages: number;
  vlm_mode: string;
  processing_time_ms: number;
  detection_time_ms: number;
  description_time_ms: number;
  image_dimensions: [number, number];
}

export interface HealthResponse {
  status: string;
  gpu_available: boolean;
  gpu_name: string | null;
  models_loaded: boolean;
  vlm_mode: string;
}

export interface ModelsResponse {
  vlm_modes: string[];
  current_mode: string;
  yolo_model: string;
}
