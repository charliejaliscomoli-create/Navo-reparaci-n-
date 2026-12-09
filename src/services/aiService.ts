import type { BoardAnnotation, BoardZone } from '../types/electrofix';

export async function sendAssistantMessage(params: {
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  deviceContext?: string;
  schematicRefs?: string[];
  safetyMode?: boolean;
}): Promise<{ reply: string; confidence: 'high' | 'medium' | 'low' }> {
  const res = await fetch('/api/assistant/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'No se pudo obtener respuesta del asistente técnico.');
  }
  return data;
}

export async function generateDiagnosticReport(params: {
  brand: string;
  model: string;
  variant?: string;
  deviceType: string;
  faultCategory: string;
  symptom: string;
  history?: string;
  relatedDocs?: string[];
  deviceSpecs?: string;
}): Promise<{ reportMarkdown: string }> {
  const res = await fetch('/api/diagnostics/report', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'No se pudo generar el informe de diagnóstico.');
  }
  return data;
}

export async function analyzeBoardImage(params: {
  imageBase64: string;
  mimeType: string;
  boardLabel?: string;
  relatedSchematics?: string[];
}): Promise<{
  summary: string;
  zones: BoardZone[];
  annotations: BoardAnnotation[];
  safetyWarnings: string[];
}> {
  const res = await fetch('/api/board/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'No se pudo analizar la placa electrónica.');
  }
  return data;
}
