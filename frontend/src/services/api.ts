import type {
  DamageAnalysisResponse,
  HealthResponse,
  ModelsResponse,
} from "../types";

const API_BASE = import.meta.env.VITE_API_URL || "/api/v1";

export async function analyzeDamage(
  file: File,
  vlmMode?: string
): Promise<DamageAnalysisResponse> {
  const formData = new FormData();
  formData.append("image", file);

  const params = vlmMode ? `?vlm_mode=${vlmMode}` : "";

  const response = await fetch(`${API_BASE}/damage/analyze${params}`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Error desconocido" }));
    throw new Error(error.message || `Error ${response.status}`);
  }

  return response.json();
}

export async function getModels(): Promise<ModelsResponse> {
  const response = await fetch(`${API_BASE}/damage/models`);
  if (!response.ok) throw new Error("Error al obtener modelos");
  return response.json();
}

export async function getHealth(): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE}/health`);
  if (!response.ok) throw new Error("Error al verificar estado");
  return response.json();
}
