import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  Loader2,
  Save,
  Upload,
} from 'lucide-react';
import type {
  BoardAnalysis,
  BoardAnnotation,
  BoardZone,
  SchematicDocument,
} from '../types/electrofix';
import { analyzeBoardImage } from '../services/aiService';
import { saveBoardAnalysis, uploadTechnicalFile } from '../services/firestoreService';

interface BoardAnalyzerModuleProps {
  userId?: string;
  schematics: SchematicDocument[];
  savedAnalyses: BoardAnalysis[];
  onAnalysisSaved: (item: BoardAnalysis) => void;
}

const LAB_SAMPLE_BOARDS = [
  {
    id: 'sample-mobile',
    label: 'Placa lógica móvil de referencia (Muestra laboratorio)',
    url: '/src/assets/images/sample_mobile_logic_board_1796812116990.jpg',
  },
  {
    id: 'sample-laptop',
    label: 'Etapa VRM y USB-C PD de portátil (Muestra laboratorio)',
    url: '/src/assets/images/sample_laptop_vrm_board_1796812118070.jpg',
  },
];

export function BoardAnalyzerModule({
  userId,
  schematics,
  savedAnalyses,
  onAnalysisSaved,
}: BoardAnalyzerModuleProps) {
  const [imagePreviewUrl, setImagePreviewUrl] = useState(LAB_SAMPLE_BOARDS[0].url);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [boardLabel, setBoardLabel] = useState(LAB_SAMPLE_BOARDS[0].label);

  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showOverlay, setShowOverlay] = useState(true);
  const [summary, setSummary] = useState('');
  const [zones, setZones] = useState<BoardZone[]>([]);
  const [annotations, setAnnotations] = useState<BoardAnnotation[]>([]);
  const [safetyWarnings, setSafetyWarnings] = useState<string[]>([]);
  const [activeAnnotationId, setActiveAnnotationId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [saveNotice, setSaveNotice] = useState('');

  function handleFileChange(file: File | null) {
    if (!file) return;
    setSelectedFile(file);
    const localUrl = URL.createObjectURL(file);
    setImagePreviewUrl(localUrl);
    setBoardLabel(file.name.replace(/\.[^.]+$/, ''));
    setSummary('');
    setAnnotations([]);
    setZones([]);
    setSafetyWarnings([]);
    setSaveNotice('');
  }

  function handleSelectSample(sample: (typeof LAB_SAMPLE_BOARDS)[number]) {
    setSelectedFile(null);
    setImagePreviewUrl(sample.url);
    setBoardLabel(sample.label);
    setSummary('');
    setAnnotations([]);
    setZones([]);
    setSafetyWarnings([]);
    setSaveNotice('');
  }

  async function urlToBase64(url: string): Promise<{ base64: string; mimeType: string }> {
    const res = await fetch(url);
    const blob = await res.blob();
    const mimeType = blob.type || 'image/jpeg';
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = String(reader.result || '');
        const base64 = result.split(',')[1] || '';
        resolve({ base64, mimeType });
      };
      reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
      reader.readAsDataURL(blob);
    });
  }

  async function handleAnalyze() {
    if (!imagePreviewUrl) return;
    setAnalyzing(true);
    setErrorMsg('');
    setSaveNotice('');
    try {
      const { base64, mimeType } = await urlToBase64(imagePreviewUrl);
      const related = schematics
        .filter((s) => boardLabel.toLowerCase().includes(s.brand.toLowerCase()))
        .slice(0, 3)
        .map((s) => `${s.docType}: ${s.exactModel}`);

      const result = await analyzeBoardImage({
        imageBase64: base64,
        mimeType,
        boardLabel,
        relatedSchematics: related,
      });

      setSummary(result.summary || '');
      setZones(result.zones || []);
      setAnnotations(result.annotations || []);
      setSafetyWarnings(result.safetyWarnings || []);
      setActiveAnnotationId(result.annotations?.[0]?.id || null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al analizar la placa.');
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleSave() {
    if (!userId) {
      setErrorMsg('Inicia sesión en Configuración para guardar análisis en Cloud Firestore.');
      return;
    }
    if (!summary) return;
    setSaving(true);
    setErrorMsg('');
    try {
      let persistedUrl = imagePreviewUrl.startsWith('/src/') ? imagePreviewUrl : '';
      let storagePath = '';
      if (selectedFile) {
        const uploaded = await uploadTechnicalFile(userId, 'boards', selectedFile);
        persistedUrl = uploaded.fileUrl;
        storagePath = uploaded.storagePath;
      }

      const saved = await saveBoardAnalysis(userId, {
        title: boardLabel || 'Análisis de placa',
        boardLabel,
        imageUrl: persistedUrl,
        storagePath,
        summary,
        annotations,
      });
      onAnalysisSaved(saved);
      setSaveNotice('Análisis y anotaciones guardados en Firestore.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo guardar el análisis.');
    } finally {
      setSaving(false);
    }
  }

  const categoryColor = (cat: BoardAnnotation['category']) => {
    switch (cat) {
      case 'damage':
        return 'bg-red-500 border-red-200 text-white';
      case 'connector':
        return 'bg-amber-500 border-amber-200 text-black';
      case 'zone':
        return 'bg-[#2563EB] border-blue-200 text-white';
      default:
        return 'bg-[#00B4D8] border-cyan-100 text-[#0B0E14]';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#E6EDF5]">Analizador Visual de Placas (PCB)</h2>
          <p className="text-sm text-[#9BA7B8] mt-1">
            Inspección asistida por Gemini Vision con anotaciones sobre imagen y distinción estricta entre hallazgos visibles y datos no verificables.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-[#181F2C] hover:bg-[#20293A] border border-[#253042] rounded-lg cursor-pointer text-[#E6EDF5]">
            <Upload className="w-4 h-4 text-[#00B4D8]" />
            <span>Cargar foto de placa</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={analyzing}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white rounded-lg transition-colors"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analizando placa...
              </>
            ) : (
              <>
                <Cpu className="w-4 h-4" />
                Analizar con IA
              </>
            )}
          </button>
        </div>
      </div>

      {/* Lab Samples Bar */}
      <div className="bg-[#121721] border border-[#253042] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#9BA7B8]">Muestras de laboratorio:</span>
          {LAB_SAMPLE_BOARDS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => handleSelectSample(s)}
              className={`px-3 py-1.5 text-xs rounded-lg border transition-colors ${
                imagePreviewUrl === s.url
                  ? 'bg-[#181F2C] border-[#00B4D8] text-[#E6EDF5]'
                  : 'border-[#253042] text-[#9BA7B8] hover:text-[#E6EDF5]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={boardLabel}
          onChange={(e) => setBoardLabel(e.target.value)}
          placeholder="Etiqueta o modelo de placa..."
          className="px-3 py-1.5 text-xs bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5] md:w-72"
        />
      </div>

      {/* Main Viewport + Findings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Annotated Image Canvas */}
        <div className="lg:col-span-7 bg-[#121721] border border-[#253042] rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[#253042] flex items-center justify-between text-xs">
            <span className="font-medium text-[#E6EDF5] truncate">{boardLabel}</span>
            <div className="flex items-center gap-2">
              {annotations.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowOverlay((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#181F2C] border border-[#253042] rounded-md text-[#E6EDF5]"
                >
                  {showOverlay ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {showOverlay ? 'Ocultar pines' : 'Mostrar pines'}
                </button>
              )}
              {summary && (
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-md disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  {saving ? 'Guardando...' : 'Guardar'}
                </button>
              )}
            </div>
          </div>

          <div className="relative bg-[#0B0E14]">
            <img
              src={imagePreviewUrl}
              alt={boardLabel}
              referrerPolicy="no-referrer"
              className="w-full h-auto block select-none"
            />

            {showOverlay &&
              annotations.map((ann, idx) => {
                const isActive = activeAnnotationId === ann.id;
                return (
                  <button
                    key={ann.id || idx}
                    type="button"
                    onClick={() => setActiveAnnotationId(ann.id)}
                    style={{
                      left: `${Math.min(96, Math.max(4, ann.x))}%`,
                      top: `${Math.min(96, Math.max(4, ann.y))}%`,
                    }}
                    title={ann.label}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-2 font-mono text-[11px] font-bold flex items-center justify-center shadow-lg transition-transform ${categoryColor(
                      ann.category
                    )} ${isActive ? 'scale-125 ring-2 ring-white' : 'hover:scale-110'}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
          </div>

          {errorMsg && <p className="p-3 text-xs text-red-400 border-t border-[#253042]">{errorMsg}</p>}
          {saveNotice && (
            <p className="p-3 text-xs text-emerald-400 border-t border-[#253042] inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              {saveNotice}
            </p>
          )}
        </div>

        {/* Inspection Report Panel */}
        <div className="lg:col-span-5 space-y-4">
          {summary ? (
            <div className="bg-[#121721] border border-[#253042] rounded-xl p-5 space-y-5">
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-[#E6EDF5]">Resumen de inspección visual</h3>
                <p className="text-xs text-[#9BA7B8] leading-relaxed whitespace-pre-wrap">{summary}</p>
              </div>

              {zones.length > 0 && (
                <div className="space-y-2 border-t border-[#253042] pt-4">
                  <h4 className="text-xs font-semibold text-[#E6EDF5]">Zonas diferenciadas</h4>
                  <div className="space-y-2">
                    {zones.map((z, i) => (
                      <div key={i} className="p-2.5 bg-[#0B0E14] border border-[#253042] rounded-lg text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-[#00B4D8]">{z.name}</span>
                          <span className="text-[11px] text-[#64748B]">{z.confidence}</span>
                        </div>
                        <p className="text-[#9BA7B8] mt-1">{z.role}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {annotations.length > 0 && (
                <div className="space-y-2 border-t border-[#253042] pt-4">
                  <h4 className="text-xs font-semibold text-[#E6EDF5]">
                    Componentes, conectores y hallazgos ({annotations.length})
                  </h4>
                  <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                    {annotations.map((ann, idx) => (
                      <button
                        key={ann.id || idx}
                        type="button"
                        onClick={() => setActiveAnnotationId(ann.id)}
                        className={`w-full text-left p-2.5 rounded-lg border text-xs transition-colors ${
                          activeAnnotationId === ann.id
                            ? 'bg-[#181F2C] border-[#00B4D8]'
                            : 'bg-[#0B0E14] border-[#253042]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#E6EDF5]">
                            {idx + 1}. {ann.label}
                          </span>
                          <span className="text-[11px] text-[#9BA7B8]">
                            {ann.confidence === 'confirmed'
                              ? 'Visible confirmado'
                              : ann.confidence === 'probable'
                              ? 'Probable'
                              : 'No verificable'}
                          </span>
                        </div>
                        <p className="text-[#9BA7B8] mt-1">{ann.note}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {safetyWarnings.length > 0 && (
                <div className="p-3 bg-[#0B0E14] border border-amber-500/30 rounded-lg space-y-1 text-xs">
                  <div className="flex items-center gap-1.5 text-amber-400 font-medium">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>Precauciones y límites de verificación</span>
                  </div>
                  <ul className="list-disc list-inside text-[#9BA7B8] space-y-0.5">
                    {safetyWarnings.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-[#121721] border border-[#253042] rounded-xl p-6 space-y-3">
              <h3 className="text-sm font-semibold text-[#E6EDF5]">Listo para analizar fotografía</h3>
              <p className="text-xs text-[#9BA7B8] leading-relaxed">
                Carga una fotografía nítida de una placa electrónica o usa una muestra de laboratorio y pulsa «Analizar
                con IA». La herramienta nunca asumirá conexiones ocultas en capas internas no visibles.
              </p>
            </div>
          )}

          {/* Saved Analyses */}
          {savedAnalyses.length > 0 && (
            <div className="bg-[#121721] border border-[#253042] rounded-xl p-5 space-y-2.5">
              <h4 className="text-xs font-semibold text-[#E6EDF5]">
                Inspecciones guardadas ({savedAnalyses.length})
              </h4>
              <div className="space-y-1.5 max-h-[200px] overflow-y-auto">
                {savedAnalyses.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setBoardLabel(item.boardLabel || item.title);
                      if (item.imageUrl) setImagePreviewUrl(item.imageUrl);
                      setSummary(item.summary);
                      setAnnotations(item.annotations || []);
                      setZones([]);
                    }}
                    className="w-full text-left p-2.5 bg-[#0B0E14] hover:bg-[#181F2C] border border-[#253042] rounded-lg text-xs"
                  >
                    <p className="font-medium text-[#E6EDF5] truncate">{item.title}</p>
                    <p className="text-[#64748B] truncate">{item.annotations?.length || 0} anotaciones</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
