import { useMemo, useState, type FormEvent } from 'react';
import { BookOpen, Plus, Search, X } from 'lucide-react';
import type { KnowledgeArticle, VerificationStatus } from '../types/electrofix';
import { VerificationLabel } from '../components/VerificationLabel';
import { createKnowledgeArticle } from '../services/firestoreService';

interface KnowledgeModuleProps {
  articles: KnowledgeArticle[];
  userId?: string;
  onArticleCreated: (article: KnowledgeArticle) => void;
}

const KB_CATEGORIES = [
  'Diagnóstico de placas',
  'Alimentación eléctrica',
  'Seguridad técnica',
  'Componentes electrónicos',
  'Fallas conocidas',
  'Historial de actualizaciones',
] as const;

export function KnowledgeModule({ articles, userId, onArticleCreated }: KnowledgeModuleProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedArticle, setSelectedArticle] = useState<KnowledgeArticle | null>(articles[0] || null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(KB_CATEGORIES[0]);
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [sources, setSources] = useState('');
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>('partial');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return articles.filter((a) => {
      if (categoryFilter !== 'all' && a.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        (a.brand || '').toLowerCase().includes(q) ||
        (a.model || '').toLowerCase().includes(q)
      );
    });
  }, [articles, searchTerm, categoryFilter]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!userId) {
      setErrorMsg('Inicia sesión en Configuración para publicar en la base de conocimientos.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      const created = await createKnowledgeArticle(userId, {
        title: title.trim(),
        category,
        brand: brand.trim(),
        model: model.trim(),
        summary: summary.trim(),
        content: content.trim(),
        verificationStatus,
        sources: sources
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        isPublic: true,
      });
      onArticleCreated(created);
      setSelectedArticle(created);
      setShowCreateModal(false);
      setTitle('');
      setSummary('');
      setContent('');
      setSources('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al guardar artículo.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#E6EDF5]">Base de Conocimientos Técnicos</h2>
          <p className="text-sm text-[#9BA7B8] mt-1">
            Artículos estructurados, fallas documentadas y protocolos de ingeniería con fuentes y nivel de verificación.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg transition-colors whitespace-nowrap self-start"
        >
          <Plus className="w-4 h-4" />
          Nuevo artículo técnico
        </button>
      </div>

      {/* Filters */}
      <div className="bg-[#121721] border border-[#253042] rounded-xl p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar artículos, fallas conocidas, metodologías..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5] focus:outline-none focus:border-[#00B4D8]"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5] focus:outline-none focus:border-[#00B4D8]"
        >
          <option value="all">Todas las categorías</option>
          {KB_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-2.5">
          {filtered.map((art) => (
            <button
              key={art.id}
              type="button"
              onClick={() => setSelectedArticle(art)}
              className={`w-full text-left p-4 rounded-xl border transition-colors ${
                selectedArticle?.id === art.id
                  ? 'bg-[#181F2C] border-[#00B4D8]'
                  : 'bg-[#121721] border-[#253042] hover:bg-[#181F2C]/70'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#00B4D8]">{art.category}</span>
                <VerificationLabel status={art.verificationStatus} />
              </div>
              <h3 className="text-sm font-semibold text-[#E6EDF5] mt-1">{art.title}</h3>
              <p className="text-xs text-[#9BA7B8] mt-1 line-clamp-2">{art.summary}</p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-7">
          {selectedArticle ? (
            <article className="bg-[#121721] border border-[#253042] rounded-xl p-6 space-y-5">
              <div className="border-b border-[#253042] pb-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#00B4D8]">
                    {selectedArticle.category}
                    {selectedArticle.brand ? ` · ${selectedArticle.brand}` : ''}
                    {selectedArticle.model ? ` · ${selectedArticle.model}` : ''}
                  </span>
                  <VerificationLabel status={selectedArticle.verificationStatus} />
                </div>
                <h3 className="text-xl font-bold text-[#E6EDF5]">{selectedArticle.title}</h3>
                <p className="text-sm text-[#9BA7B8]">{selectedArticle.summary}</p>
              </div>

              <div className="text-sm text-[#E6EDF5] leading-relaxed whitespace-pre-wrap">
                {selectedArticle.content}
              </div>

              <div className="pt-4 border-t border-[#253042] text-xs space-y-1">
                <p className="text-[#64748B]">Fuentes y respaldo técnico</p>
                <p className="text-[#9BA7B8]">
                  {selectedArticle.sources.length > 0
                    ? selectedArticle.sources.join(' · ')
                    : 'Pendiente de cita documental'}
                </p>
              </div>
            </article>
          ) : (
            <div className="bg-[#121721] border border-[#253042] rounded-xl p-10 text-center space-y-2">
              <BookOpen className="w-8 h-8 text-[#00B4D8] mx-auto" />
              <p className="text-sm text-[#9BA7B8]">Selecciona un artículo técnico para consultarlo.</p>
            </div>
          )}
        </div>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#121721] border border-[#253042] rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#253042] pb-3">
              <h3 className="text-lg font-bold text-[#E6EDF5]">Publicar artículo técnico</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 text-[#9BA7B8] hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3.5 text-xs">
              <label className="space-y-1 block">
                <span className="text-[#9BA7B8]">Título *</span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Categoría</span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  >
                    {KB_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Verificación</span>
                  <select
                    value={verificationStatus}
                    onChange={(e) => setVerificationStatus(e.target.value as VerificationStatus)}
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  >
                    <option value="verified">Verificado</option>
                    <option value="partial">Parcial</option>
                    <option value="pending_verification">Pendiente</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Marca aplicable</span>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Modelo aplicable</span>
                  <input
                    type="text"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  />
                </label>
              </div>

              <label className="space-y-1 block">
                <span className="text-[#9BA7B8]">Resumen *</span>
                <input
                  type="text"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-[#9BA7B8]">Contenido técnico estructurado *</span>
                <textarea
                  rows={5}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-[#9BA7B8]">Fuentes (separadas por coma)</span>
                <input
                  type="text"
                  value={sources}
                  onChange={(e) => setSources(e.target.value)}
                  placeholder="Ej. Datasheet fabricante, Nota técnica"
                  className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                />
              </label>

              {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-[#253042] rounded-lg text-[#9BA7B8]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg disabled:opacity-50"
                >
                  {submitting ? 'Publicando...' : 'Publicar en Firestore'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
