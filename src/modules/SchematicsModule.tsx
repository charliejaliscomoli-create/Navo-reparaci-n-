import { useMemo, useState, type FormEvent } from 'react';
import {
  FileCode2,
  FileText,
  Image as ImageIcon,
  Maximize2,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
  ExternalLink,
} from 'lucide-react';
import {
  SCHEMATIC_DOC_TYPES,
  type SchematicDocType,
  type SchematicDocument,
  type VerificationStatus,
} from '../types/electrofix';
import { VerificationLabel } from '../components/VerificationLabel';
import { VectorSchematicCanvas } from '../components/VectorSchematicCanvas';
import {
  createSchematicRecord,
  deleteSchematicRecord,
  uploadTechnicalFile,
} from '../services/firestoreService';

interface SchematicsModuleProps {
  schematics: SchematicDocument[];
  userId?: string;
  onSchematicCreated: (doc: SchematicDocument) => void;
  onSchematicDeleted: (id: string) => void;
}

export function SchematicsModule({
  schematics,
  userId,
  onSchematicCreated,
  onSchematicDeleted,
}: SchematicsModuleProps) {
  const [selectedType, setSelectedType] = useState<'all' | SchematicDocType>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewerSearch, setViewerSearch] = useState('');
  const [activeDoc, setActiveDoc] = useState<SchematicDocument | null>(schematics[0] || null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Upload / register modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [brand, setBrand] = useState('');
  const [exactModel, setExactModel] = useState('');
  const [boardRevision, setBoardRevision] = useState('');
  const [docType, setDocType] = useState<SchematicDocType>('Esquema electrónico');
  const [origin, setOrigin] = useState('');
  const [docDate, setDocDate] = useState('');
  const [version, setVersion] = useState('1.0');
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>('partial');
  const [sourceReference, setSourceReference] = useState('');
  const [licenseNotice, setLicenseNotice] = useState('Uso técnico autorizado / documentación del propietario');
  const [notes, setNotes] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [externalUrl, setExternalUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const filteredDocs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return schematics.filter((doc) => {
      if (selectedType !== 'all' && doc.docType !== selectedType) return false;
      if (!q) return true;
      return (
        doc.brand.toLowerCase().includes(q) ||
        doc.exactModel.toLowerCase().includes(q) ||
        (doc.boardRevision || '').toLowerCase().includes(q) ||
        doc.docType.toLowerCase().includes(q) ||
        (doc.notes || '').toLowerCase().includes(q)
      );
    });
  }, [schematics, selectedType, searchTerm]);

  function selectDocument(doc: SchematicDocument) {
    setActiveDoc(doc);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }

  async function handleAddSubmit(e: FormEvent) {
    e.preventDefault();
    if (!userId) {
      setErrorMsg('Inicia sesión en Configuración para subir o registrar documentación.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      let fileType: 'pdf' | 'image' | 'vector' = 'pdf';
      let fileUrl = externalUrl.trim();
      let storagePath = '';

      if (selectedFile) {
        const isPdf = selectedFile.type === 'application/pdf' || selectedFile.name.toLowerCase().endsWith('.pdf');
        fileType = isPdf ? 'pdf' : 'image';
        const uploaded = await uploadTechnicalFile(userId, 'schematics', selectedFile);
        fileUrl = uploaded.fileUrl;
        storagePath = uploaded.storagePath;
      } else if (fileUrl) {
        fileType = fileUrl.toLowerCase().includes('.pdf') ? 'pdf' : 'image';
      } else {
        setErrorMsg('Selecciona un archivo PDF/imagen para subir a Firebase Storage o proporciona una URL documental verificada.');
        setSubmitting(false);
        return;
      }

      const created = await createSchematicRecord(userId, {
        brand: brand.trim(),
        exactModel: exactModel.trim(),
        boardRevision: boardRevision.trim(),
        docType,
        origin: origin.trim(),
        docDate: docDate.trim() || new Date().toISOString().slice(0, 10),
        version: version.trim(),
        verificationStatus,
        sourceReference: sourceReference.trim(),
        licenseNotice: licenseNotice.trim(),
        fileType,
        fileUrl,
        storagePath,
        notes: notes.trim(),
        isPublic: false,
      });

      onSchematicCreated(created);
      selectDocument(created);
      setShowAddModal(false);
      setBrand('');
      setExactModel('');
      setBoardRevision('');
      setOrigin('');
      setSourceReference('');
      setNotes('');
      setSelectedFile(null);
      setExternalUrl('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al registrar el documento técnico.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(doc: SchematicDocument) {
    if (doc.isBuiltIn || !userId || doc.ownerId !== userId) return;
    await deleteSchematicRecord(doc.id);
    onSchematicDeleted(doc.id);
    if (activeDoc?.id === doc.id) {
      const next = schematics.find((s) => s.id !== doc.id) || null;
      setActiveDoc(next);
    }
  }

  const activeIndex = activeDoc ? filteredDocs.findIndex((d) => d.id === activeDoc.id) : -1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#E6EDF5]">Biblioteca de Esquemas Electrónicos</h2>
          <p className="text-sm text-[#9BA7B8] mt-1">
            Documentación técnica clasificada con control estricto de modelo exacto, revisión de placa, procedencia y licencia.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg transition-colors whitespace-nowrap self-start"
        >
          <Plus className="w-4 h-4" />
          Subir esquema / manual
        </button>
      </div>

      {/* Filters */}
      <div className="bg-[#121721] border border-[#253042] rounded-xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por marca, modelo exacto, revisión de placa o palabras clave..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5] placeholder:text-[#64748B] focus:outline-none focus:border-[#00B4D8]"
            />
          </div>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as 'all' | SchematicDocType)}
            className="px-3 py-2 text-xs bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5] focus:outline-none focus:border-[#00B4D8]"
          >
            <option value="all">Todas las clasificaciones (11)</option>
            {SCHEMATIC_DOC_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Document Index */}
        <div className="lg:col-span-4 space-y-2.5">
          {filteredDocs.length === 0 ? (
            <div className="bg-[#121721] border border-[#253042] rounded-xl p-6 text-center text-xs text-[#9BA7B8]">
              No hay documentos para el filtro actual.
            </div>
          ) : (
            filteredDocs.map((doc) => {
              const isSelected = activeDoc?.id === doc.id;
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => selectDocument(doc)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors ${
                    isSelected
                      ? 'bg-[#181F2C] border-[#00B4D8]'
                      : 'bg-[#121721] border-[#253042] hover:bg-[#181F2C]/70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-medium text-[#00B4D8]">{doc.docType}</span>
                    <VerificationLabel status={doc.verificationStatus} />
                  </div>
                  <h3 className="text-sm font-semibold text-[#E6EDF5] mt-1">{doc.exactModel}</h3>
                  <p className="text-xs text-[#9BA7B8] mt-1">
                    {doc.brand} · {doc.boardRevision || 'Revisión no especificada'}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Viewer & Metadata */}
        <div className="lg:col-span-8">
          {activeDoc ? (
            <div className="bg-[#121721] border border-[#253042] rounded-xl overflow-hidden">
              {/* Viewer Toolbar */}
              <div className="p-4 border-b border-[#253042] flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-[#00B4D8]">
                    {activeDoc.fileType === 'pdf' ? (
                      <FileText className="w-3.5 h-3.5" />
                    ) : activeDoc.fileType === 'image' ? (
                      <ImageIcon className="w-3.5 h-3.5" />
                    ) : (
                      <FileCode2 className="w-3.5 h-3.5" />
                    )}
                    <span>{activeDoc.docType}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{activeDoc.version || 'v1.0'}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#E6EDF5] truncate mt-0.5">{activeDoc.exactModel}</h3>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={viewerSearch}
                      onChange={(e) => setViewerSearch(e.target.value)}
                      placeholder="Resaltar señal/bloque..."
                      className="pl-7 pr-2.5 py-1.5 text-xs bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5] w-44 focus:outline-none focus:border-[#00B4D8]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
                    title="Alejar"
                    className="p-1.5 bg-[#181F2C] hover:bg-[#20293A] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-mono tabular-nums text-[#9BA7B8] px-1.5">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
                    title="Acercar"
                    className="p-1.5 bg-[#181F2C] hover:bg-[#20293A] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setZoom(1);
                      setPan({ x: 0, y: 0 });
                    }}
                    title="Restablecer vista"
                    className="p-1.5 bg-[#181F2C] hover:bg-[#20293A] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  {!activeDoc.isBuiltIn && userId && activeDoc.ownerId === userId && (
                    <button
                      type="button"
                      onClick={() => handleDelete(activeDoc)}
                      title="Eliminar documento"
                      className="p-1.5 text-red-400 hover:bg-red-500/10 border border-[#253042] rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Interactive Canvas / PDF / Image Viewport */}
              <div
                className="bg-[#0B0E14] min-h-[360px] max-h-[520px] overflow-hidden relative flex items-center justify-center cursor-grab active:cursor-grabbing"
                onMouseDown={(e) => {
                  if (activeDoc.fileType === 'pdf') return;
                  setIsDragging(true);
                  setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
                }}
                onMouseMove={(e) => {
                  if (!isDragging) return;
                  setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
                }}
                onMouseUp={() => setIsDragging(false)}
                onMouseLeave={() => setIsDragging(false)}
              >
                {activeDoc.fileType === 'vector' && activeDoc.vectorDiagramId && (
                  <div
                    style={{
                      transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                      transition: isDragging ? 'none' : 'transform 150ms ease-out',
                    }}
                    className="w-full p-4"
                  >
                    <VectorSchematicCanvas
                      diagramId={activeDoc.vectorDiagramId}
                      searchQuery={viewerSearch}
                    />
                  </div>
                )}

                {activeDoc.fileType === 'image' && activeDoc.fileUrl && (
                  <div
                    style={{
                      transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                      transition: isDragging ? 'none' : 'transform 150ms ease-out',
                    }}
                    className="p-4 max-w-full"
                  >
                    <img
                      src={activeDoc.fileUrl}
                      alt={`${activeDoc.brand} ${activeDoc.exactModel}`}
                      referrerPolicy="no-referrer"
                      className="max-h-[460px] w-auto rounded-lg object-contain select-none pointer-events-none"
                    />
                  </div>
                )}

                {activeDoc.fileType === 'pdf' && activeDoc.fileUrl && (
                  <div className="w-full h-[480px] flex flex-col">
                    <iframe
                      title={activeDoc.exactModel}
                      src={activeDoc.fileUrl}
                      className="w-full flex-1 border-0 bg-[#121721]"
                    />
                    <div className="p-2 bg-[#121721] border-t border-[#253042] flex items-center justify-between text-xs px-4">
                      <span className="text-[#9BA7B8]">Visor PDF integrado</span>
                      <a
                        href={activeDoc.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#00B4D8] hover:underline"
                      >
                        Abrir PDF en pestaña nueva
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                )}

                {/* Navigation footer overlay */}
                {filteredDocs.length > 1 && (
                  <div className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-[#121721]/90 border border-[#253042] rounded-lg px-2.5 py-1 text-xs">
                    <button
                      type="button"
                      disabled={activeIndex <= 0}
                      onClick={() => activeIndex > 0 && selectDocument(filteredDocs[activeIndex - 1])}
                      className="text-[#E6EDF5] disabled:opacity-30 px-1"
                    >
                      Anterior
                    </button>
                    <span className="text-[#64748B] font-mono tabular-nums">
                      {activeIndex + 1}/{filteredDocs.length}
                    </span>
                    <button
                      type="button"
                      disabled={activeIndex < 0 || activeIndex >= filteredDocs.length - 1}
                      onClick={() =>
                        activeIndex < filteredDocs.length - 1 &&
                        selectDocument(filteredDocs[activeIndex + 1])
                      }
                      className="text-[#E6EDF5] disabled:opacity-30 px-1"
                    >
                      Siguiente
                    </button>
                  </div>
                )}
              </div>

              {/* Rigorous Provenance & License Metadata */}
              <div className="p-5 border-t border-[#253042] space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <p className="text-[#64748B]">Marca</p>
                    <p className="text-[#E6EDF5] font-medium mt-0.5">{activeDoc.brand}</p>
                  </div>
                  <div>
                    <p className="text-[#64748B]">Revisión de placa</p>
                    <p className="text-[#E6EDF5] font-mono mt-0.5">
                      {activeDoc.boardRevision || 'No aplicable / Pendiente'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#64748B]">Fecha y versión</p>
                    <p className="text-[#E6EDF5] font-mono tabular-nums mt-0.5">
                      {activeDoc.docDate || 'N/D'} · {activeDoc.version || '1.0'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#64748B]">Estado de verificación</p>
                    <div className="mt-0.5">
                      <VerificationLabel status={activeDoc.verificationStatus} />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-[#64748B]">Procedencia y referencia de origen</p>
                    <p className="text-[#9BA7B8] mt-0.5">
                      {activeDoc.origin} · {activeDoc.sourceReference}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#64748B]">Derechos de autor y licencia</p>
                    <p className="text-[#9BA7B8] mt-0.5">{activeDoc.licenseNotice}</p>
                  </div>
                </div>

                {activeDoc.notes && (
                  <div className="bg-[#0B0E14] border border-[#253042] rounded-lg p-3">
                    <p className="text-[#64748B] mb-1">Notas técnicas del documento</p>
                    <p className="text-[#E6EDF5] leading-relaxed">
                      {viewerSearch.trim() && activeDoc.notes.toLowerCase().includes(viewerSearch.trim().toLowerCase())
                        ? `Coincidencia encontrada para "${viewerSearch}": ${activeDoc.notes}`
                        : activeDoc.notes}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-[#121721] border border-[#253042] rounded-xl p-12 text-center space-y-2">
              <Maximize2 className="w-8 h-8 text-[#00B4D8] mx-auto" />
              <p className="text-sm font-medium text-[#E6EDF5]">Selecciona un documento técnico</p>
            </div>
          )}
        </div>
      </div>

      {/* Upload / Register Schematic Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#121721] border border-[#253042] rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#253042] pb-3">
              <h3 className="text-lg font-bold text-[#E6EDF5]">Subir documento o esquema técnico</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 text-[#9BA7B8] hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Marca *</span>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    required
                    placeholder="Ej. Lenovo / Samsung"
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Modelo exacto *</span>
                  <input
                    type="text"
                    value={exactModel}
                    onChange={(e) => setExactModel(e.target.value)}
                    required
                    placeholder="Ej. ThinkPad T14 Gen 3 (21AH)"
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Revisión de placa (si aplica)</span>
                  <input
                    type="text"
                    value={boardRevision}
                    onChange={(e) => setBoardRevision(e.target.value)}
                    placeholder="Ej. NM-E211 Rev 1.0"
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Clasificación del documento *</span>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value as SchematicDocType)}
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  >
                    {SCHEMATIC_DOC_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Fecha</span>
                  <input
                    type="text"
                    value={docDate}
                    onChange={(e) => setDocDate(e.target.value)}
                    placeholder="2024-05"
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Versión</span>
                  <input
                    type="text"
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  />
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
                  <span className="text-[#9BA7B8]">Procedencia *</span>
                  <input
                    type="text"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    required
                    placeholder="Ej. Portal oficial de soporte / Laboratorio propio"
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Referencia de origen *</span>
                  <input
                    type="text"
                    value={sourceReference}
                    onChange={(e) => setSourceReference(e.target.value)}
                    required
                    placeholder="URL o código de manual oficial"
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  />
                </label>
              </div>

              <label className="space-y-1 block">
                <span className="text-[#9BA7B8]">Licencia y derechos de autor *</span>
                <input
                  type="text"
                  value={licenseNotice}
                  onChange={(e) => setLicenseNotice(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                />
              </label>

              <div className="bg-[#0B0E14] border border-[#253042] rounded-lg p-3 space-y-2">
                <span className="text-[#9BA7B8] block">Archivo PDF o Imagen (Firebase Storage)</span>
                <label className="inline-flex items-center gap-2 px-3 py-2 bg-[#181F2C] hover:bg-[#20293A] border border-[#253042] rounded-lg cursor-pointer text-[#E6EDF5]">
                  <Upload className="w-4 h-4 text-[#00B4D8]" />
                  <span>{selectedFile ? selectedFile.name : 'Seleccionar PDF o imagen'}</span>
                  <input
                    type="file"
                    accept="application/pdf,image/*"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
                <div className="pt-1">
                  <span className="text-[#64748B] block mb-1">O URL directa a documento oficial</span>
                  <input
                    type="url"
                    value={externalUrl}
                    onChange={(e) => setExternalUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 bg-[#121721] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  />
                </div>
              </div>

              <label className="space-y-1 block">
                <span className="text-[#9BA7B8]">Notas técnicas</span>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                />
              </label>

              {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs text-[#9BA7B8] border border-[#253042] rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-xs font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg disabled:opacity-50"
                >
                  {submitting ? 'Subiendo y registrando...' : 'Guardar documento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
