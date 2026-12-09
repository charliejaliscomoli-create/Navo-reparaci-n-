import { useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, FileText, Loader2, Stethoscope } from 'lucide-react';
import type {
  DeviceRecord,
  DiagnosticCase,
  SchematicDocument,
} from '../types/electrofix';
import { generateDiagnosticReport } from '../services/aiService';
import { saveDiagnosticCase, updateDiagnosticStatus } from '../services/firestoreService';

const FAULT_CATEGORIES = [
  'No enciende',
  'Problemas de carga',
  'Problemas de pantalla',
  'Problemas de audio',
  'Problemas de conectividad',
  'Problemas de cámaras',
  'Problemas de sensores',
  'Sobrecalentamiento',
  'Fallas de software',
  'Reinicios',
  'Problemas de almacenamiento',
  'Fallas de placa',
] as const;

const DEVICE_TYPES = ['Smartphone', 'Tablet', 'Portátil / Laptop', 'PC Escritorio', 'Consola', 'Smart TV / Monitor', 'Fuente / Placa electrónica'] as const;

interface DiagnosticsModuleProps {
  userId?: string;
  devices: DeviceRecord[];
  schematics: SchematicDocument[];
  savedCases: DiagnosticCase[];
  onCaseSaved: (item: DiagnosticCase) => void;
  onCaseStatusUpdated: (id: string, status: 'open' | 'resolved' | 'archived') => void;
}

export function DiagnosticsModule({
  userId,
  devices,
  schematics,
  savedCases,
  onCaseSaved,
  onCaseStatusUpdated,
}: DiagnosticsModuleProps) {
  const [deviceType, setDeviceType] = useState<string>(DEVICE_TYPES[0]);
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [variant, setVariant] = useState('');
  const [faultCategory, setFaultCategory] = useState<string>(FAULT_CATEGORIES[0]);
  const [symptom, setSymptom] = useState('');
  const [history, setHistory] = useState('');

  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [currentReport, setCurrentReport] = useState('');
  const [activeSavedId, setActiveSavedId] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState('');

  const matchedDevice = useMemo(() => {
    const b = brand.trim().toLowerCase();
    const m = model.trim().toLowerCase();
    if (!b && !m) return null;
    return devices.find(
      (d) =>
        (!b || d.brand.toLowerCase().includes(b)) &&
        (!m || d.commercialModel.toLowerCase().includes(m) || d.modelNumbers.some((v) => v.toLowerCase().includes(m)))
    );
  }, [devices, brand, model]);

  const relatedDocs = useMemo(() => {
    const b = brand.trim().toLowerCase();
    const m = model.trim().toLowerCase();
    return schematics.filter((s) => {
      if (b && s.brand.toLowerCase().includes(b)) return true;
      if (m && s.exactModel.toLowerCase().includes(m)) return true;
      if (faultCategory === 'Problemas de carga' && s.vectorDiagramId === 'usbc_pd') return true;
      if ((faultCategory === 'No enciende' || faultCategory === 'Fallas de placa') && (s.vectorDiagramId === 'pmic_tree' || s.vectorDiagramId === 'vrm_buck')) return true;
      return false;
    });
  }, [schematics, brand, model, faultCategory]);

  function applyCatalogDevice(devId: string) {
    const dev = devices.find((d) => d.id === devId);
    if (!dev) return;
    setBrand(dev.brand);
    setModel(dev.commercialModel);
    setVariant(dev.modelNumbers[0] || '');
    setDeviceType(dev.category === 'mobile' ? 'Smartphone' : dev.category === 'computer' ? 'Portátil / Laptop' : dev.subcategory);
  }

  async function handleGenerate(e: FormEvent) {
    e.preventDefault();
    setGenerating(true);
    setErrorMsg('');
    setSavedNotice('');
    setActiveSavedId(null);

    try {
      const deviceSpecs = matchedDevice
        ? `${matchedDevice.processor}, RAM: ${matchedDevice.memory}, Almacenamiento: ${matchedDevice.storage}, Placa: ${matchedDevice.boardFeatures}`
        : undefined;

      const { reportMarkdown } = await generateDiagnosticReport({
        brand: brand.trim(),
        model: model.trim(),
        variant: variant.trim(),
        deviceType,
        faultCategory,
        symptom: symptom.trim(),
        history: history.trim(),
        relatedDocs: relatedDocs.map((d) => `${d.docType}: ${d.brand} ${d.exactModel}`),
        deviceSpecs,
      });

      setCurrentReport(reportMarkdown);

      if (userId) {
        setSaving(true);
        const saved = await saveDiagnosticCase(userId, {
          brand: brand.trim(),
          model: model.trim(),
          variant: variant.trim(),
          deviceType,
          faultCategory,
          symptom: symptom.trim(),
          history: history.trim(),
          reportMarkdown,
          relatedDocIds: relatedDocs.slice(0, 10).map((d) => d.id),
          status: 'open',
        });
        onCaseSaved(saved);
        setActiveSavedId(saved.id);
        setSavedNotice('Informe generado y guardado en tu historial de Firestore.');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error generando el informe.');
    } finally {
      setGenerating(false);
      setSaving(false);
    }
  }

  async function handleStatusChange(id: string, status: 'open' | 'resolved' | 'archived') {
    await updateDiagnosticStatus(id, status);
    onCaseStatusUpdated(id, status);
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#E6EDF5]">Módulo de Diagnóstico de Fallas</h2>
        <p className="text-sm text-[#9BA7B8] mt-1">
          Genera informes orientativos por marca, modelo, categoría de falla y antecedentes, vinculados a documentación real.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Intake Form */}
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-5 bg-[#121721] border border-[#253042] rounded-xl p-5 space-y-4 text-xs"
        >
          <div className="space-y-1">
            <span className="text-[#9BA7B8] block">Autocompletar desde catálogo (opcional)</span>
            <select
              onChange={(e) => applyCatalogDevice(e.target.value)}
              defaultValue=""
              className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
            >
              <option value="">Seleccionar equipo registrado...</option>
              {devices.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.brand} {d.commercialModel} ({d.modelNumbers[0] || d.subcategory})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 block">
              <span className="text-[#9BA7B8]">Tipo de dispositivo *</span>
              <select
                value={deviceType}
                onChange={(e) => setDeviceType(e.target.value)}
                className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
              >
                {DEVICE_TYPES.map((dt) => (
                  <option key={dt} value={dt}>
                    {dt}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 block">
              <span className="text-[#9BA7B8]">Marca *</span>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                required
                placeholder="Ej. Samsung / Apple / Lenovo"
                className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 block">
              <span className="text-[#9BA7B8]">Modelo comercial *</span>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                required
                placeholder="Ej. Galaxy S23 / MacBook Air M2"
                className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
              />
            </label>

            <label className="space-y-1 block">
              <span className="text-[#9BA7B8]">Variante / Revisión</span>
              <input
                type="text"
                value={variant}
                onChange={(e) => setVariant(e.target.value)}
                placeholder="Ej. SM-S911B / A2681"
                className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
              />
            </label>
          </div>

          <label className="space-y-1 block">
            <span className="text-[#9BA7B8]">Categoría de falla *</span>
            <select
              value={faultCategory}
              onChange={(e) => setFaultCategory(e.target.value)}
              className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
            >
              {FAULT_CATEGORIES.map((fc) => (
                <option key={fc} value={fc}>
                  {fc}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 block">
            <span className="text-[#9BA7B8]">Síntoma detallado *</span>
            <textarea
              rows={3}
              value={symptom}
              onChange={(e) => setSymptom(e.target.value)}
              required
              placeholder="Ej. Consumo fijo en 0.45A tras presionar encendido, sin imagen ni vibración..."
              className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-[#9BA7B8]">Antecedentes del problema</span>
            <textarea
              rows={2}
              value={history}
              onChange={(e) => setHistory(e.target.value)}
              placeholder="Ej. Caída reciente, humedad, cambio previo de cargador o actualización fallida..."
              className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
            />
          </label>

          {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}
          {savedNotice && (
            <p className="text-xs text-emerald-400 inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              {savedNotice}
            </p>
          )}

          <button
            type="submit"
            disabled={generating || saving}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white rounded-lg transition-colors"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generando informe técnico...
              </>
            ) : (
              <>
                <Stethoscope className="w-4 h-4" />
                Generar informe de diagnóstico
              </>
            )}
          </button>
        </form>

        {/* Report & Saved Cases */}
        <div className="lg:col-span-7 space-y-5">
          {currentReport ? (
            <div className="bg-[#121721] border border-[#253042] rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#253042] pb-3">
                <div>
                  <p className="text-xs text-[#00B4D8]">{faultCategory} · {deviceType}</p>
                  <h3 className="text-base font-bold text-[#E6EDF5]">
                    {brand} {model} {variant ? `(${variant})` : ''}
                  </h3>
                </div>
                {activeSavedId && (
                  <span className="text-xs text-emerald-400">Guardado en Firestore</span>
                )}
              </div>

              <div className="text-xs sm:text-sm text-[#E6EDF5] leading-relaxed whitespace-pre-wrap">
                {currentReport}
              </div>

              {relatedDocs.length > 0 && (
                <div className="pt-4 border-t border-[#253042] space-y-2">
                  <p className="text-xs font-semibold text-[#9BA7B8]">Documentación relacionada disponible</p>
                  <div className="space-y-1.5">
                    {relatedDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center gap-2 text-xs text-[#00B4D8] bg-[#0B0E14] border border-[#253042] rounded-lg px-3 py-2"
                      >
                        <FileText className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {doc.docType}: {doc.brand} {doc.exactModel}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-[#121721] border border-[#253042] rounded-xl p-10 text-center space-y-2">
              <Stethoscope className="w-8 h-8 text-[#00B4D8] mx-auto" />
              <h3 className="text-base font-semibold text-[#E6EDF5]">
                Completa los datos para generar el informe
              </h3>
              <p className="text-xs text-[#9BA7B8] max-w-md mx-auto">
                El sistema evaluará síntomas, antecedentes y documentación disponible para proponer hipótesis ordenadas y
                secuencia de verificación segura.
              </p>
            </div>
          )}

          {/* Saved Cases History */}
          <div className="bg-[#121721] border border-[#253042] rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#E6EDF5]">
              Historial de casos diagnósticos ({savedCases.length})
            </h3>
            {savedCases.length === 0 ? (
              <p className="text-xs text-[#64748B]">
                {userId
                  ? 'Aún no tienes diagnósticos guardados.'
                  : 'Inicia sesión en Configuración para persistir tus informes de diagnóstico.'}
              </p>
            ) : (
              <div className="space-y-2">
                {savedCases.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 bg-[#0B0E14] border border-[#253042] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setBrand(c.brand);
                        setModel(c.model);
                        setVariant(c.variant || '');
                        setDeviceType(c.deviceType);
                        setFaultCategory(c.faultCategory);
                        setSymptom(c.symptom);
                        setHistory(c.history || '');
                        setCurrentReport(c.reportMarkdown);
                        setActiveSavedId(c.id);
                      }}
                      className="text-left min-w-0 flex-1"
                    >
                      <p className="text-xs font-semibold text-[#E6EDF5] truncate">
                        {c.brand} {c.model} · {c.faultCategory}
                      </p>
                      <p className="text-xs text-[#9BA7B8] truncate">{c.symptom}</p>
                    </button>

                    <select
                      value={c.status}
                      disabled={c.status === 'archived'}
                      onChange={(e) =>
                        handleStatusChange(c.id, e.target.value as 'open' | 'resolved' | 'archived')
                      }
                      className="px-2.5 py-1 text-xs bg-[#121721] border border-[#253042] rounded-md text-[#E6EDF5]"
                    >
                      <option value="open">Abierto</option>
                      <option value="resolved">Resuelto</option>
                      <option value="archived">Archivado</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
