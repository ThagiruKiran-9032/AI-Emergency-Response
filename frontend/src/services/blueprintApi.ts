import {
  BlueprintUploadResponse, BlueprintAnalysisResponse, StructuredBuildingModel
} from '../types/blueprint';

const API_BASE = '/api/blueprint';

export async function uploadBlueprintFile(file: File): Promise<BlueprintUploadResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Blueprint upload failed: ${response.statusText}`);
  }
  return response.json();
}

export async function analyzeBlueprintCV(): Promise<BlueprintAnalysisResponse> {
  const response = await fetch(`${API_BASE}/analyze`, {
    method: 'POST',
  });

  if (!response.ok) {
    throw new Error(`AI Blueprint analysis failed: ${response.statusText}`);
  }
  return response.json();
}

export async function generateSimulationFromBlueprint(model: StructuredBuildingModel): Promise<any> {
  const response = await fetch(`${API_BASE}/generate-simulation`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ updated_building_model: model }),
  });

  if (!response.ok) {
    throw new Error(`Simulation generation failed: ${response.statusText}`);
  }
  return response.json();
}
