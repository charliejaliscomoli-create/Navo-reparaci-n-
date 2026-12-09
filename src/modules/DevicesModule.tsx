import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Cpu,
  Plus,
  Search,
  Trash2,
  X,
  ArrowRight,
  Laptop,
  Smartphone,
  CircuitBoard,
} from 'lucide-react';
import type { DeviceCategory, DeviceRecord, VerificationStatus } from '../types/electrofix';
import {
  COMPUTER_BRANDS,
  ELECTRONICS_SUBCATEGORIES,
  MOBILE_BRANDS,
} from '../data/catalogData';
import { VerificationLabel } from '../components/VerificationLabel';
import { createDeviceRecord, deleteDeviceRecord } from '../services/firestoreService';

interface DevicesModuleProps {
  devices: DeviceRecord[];
  userId?: string;
  onDeviceCreated: (device: DeviceRecord) => void;
  onDeviceDeleted: (id: string) => void;
  onConsultAssistant: (deviceLabel: string) => void;
}

export function DevicesModule({
  devices,
  userId,
  onDeviceCreated,
  onDeviceDeleted,
  onConsultAssistant,
}: DevicesModuleProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | DeviceCategory>('all');
  const [brandFilter, setBrandFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDevice, setSelectedDevice] = useState<DeviceRecord | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form states
  const [newCategory, setNewCategory] = useState<DeviceCategory>('mobile');
  const [newSubcategory, setNewSubcategory] = useState<string>(MOBILE_BRANDS[0]);
  const [newBrand, setNewBrand] = useState<string>(MOBILE_BRANDS[0]);
  const [newModel, setNewModel] = useState('');
  const [newModelNumbers, setNewModelNumbers] = useState('');
  const [newYear, setNewYear] = useState('');
  const [newOs, setNewOs] = useState('');
  const [newProcessor, setNewProcessor] = useState('');
  const [newMemory, setNewMemory] = useState('');
  const [newStorage, setNewStorage] = useState('');
  const [newDisplay, setNewDisplay] = useState('');
  const [newBattery, setNewBattery] = useState('');
  const [newComponents, setNewComponents] = useState('');
  const [newBoardFeatures, setNewBoardFeatures] = useState('');
  const [newVersionHistory, setNewVersionHistory] = useState('');
  const [newDocs, setNewDocs] = useState('');
  const [newPendingFields, setNewPendingFields] = useState('');
  const [newVerification, setNewVerification] = useState<VerificationStatus>('partial');
  const [newSourceRef, setNewSourceRef] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const taxonomyOptions = useMemo(() => {
    if (categoryFilter === 'mobile') return [...MOBILE_BRANDS];
    if (categoryFilter === 'computer') return [...COMPUTER_BRANDS];
    if (categoryFilter === 'electronics') return [...ELECTRONICS_SUBCATEGORIES];
    return Array.from(new Set(devices.map((d) => d.subcategory || d.brand)));
  }, [categoryFilter, devices]);

  const filteredDevices = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return devices.filter((d) => {
      if (categoryFilter !== 'all' && d.category !== categoryFilter) return false;
      if (brandFilter !== 'all' && d.subcategory !== brandFilter && d.brand !== brandFilter) {
        return false;
      }
      if (!q) return true;
      return (
        d.brand.toLowerCase().includes(q) ||
        d.commercialModel.toLowerCase().includes(q) ||
        d.modelNumbers.some((m) => m.toLowerCase().includes(q)) ||
        d.processor.toLowerCase().includes(q)
      );
    });
  }, [devices, categoryFilter, brandFilter, searchTerm]);

  function handleCategorySwitch(cat: 'all' | DeviceCategory) {
    setCategoryFilter(cat);
    setBrandFilter('all');
  }

  async function handleCreateSubmit(e: FormEvent) {
    e.preventDefault();
    if (!userId) {
      setFormError('Inicia sesión en Configuración para registrar fichas en la base de datos.');
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      const created = await createDeviceRecord(userId, {
        category: newCategory,
        subcategory: newSubcategory,
        brand: newBrand.trim() || newSubcategory,
        commercialModel: newModel.trim(),
        modelNumbers: newModelNumbers
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        releaseYear: newYear.trim() || 'Pendiente de verificación',
        os: newOs.trim() || 'Pendiente de verificación',
        processor: newProcessor.trim() || 'Pendiente de verificación',
        memory: newMemory.trim() || 'Pendiente de verificación',
        storage: newStorage.trim() || 'Pendiente de verificación',
        display: newDisplay.trim() || 'Pendiente de verificación',
        battery: newBattery.trim() || 'Pendiente de verificación',
        mainComponents: newComponents
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        boardFeatures: newBoardFeatures.trim() || 'Pendiente de verificación técnica en placa.',
        versionHistory: newVersionHistory.trim() || 'Sin historial adicional registrado.',
        availableDocs: newDocs
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        verificationStatus: newVerification,
        pendingFields: newPendingFields
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        sourceReference: newSourceRef.trim() || 'Registro técnico aportado por usuario',
        isPublic: true,
      });
      onDeviceCreated(created);
      setShowCreateModal(false);
      setNewModel('');
      setNewModelNumbers('');
      setSelectedDevice(created);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Error al guardar ficha.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(dev: DeviceRecord) {
    if (dev.isBuiltIn || !userId || dev.ownerId !== userId) return;
    await deleteDeviceRecord(dev.id);
    onDeviceDeleted(dev.id);
    if (selectedDevice?.id === dev.id) setSelectedDevice(null);
  }

  const categoryIcon = (cat: DeviceCategory) => {
    if (cat === 'mobile') return <Smartphone className="w-4 h-4 text-[#00B4D8]" />;
    if (cat === 'computer') return <Laptop className="w-4 h-4 text-[#3B82F6]" />;
    return <CircuitBoard className="w-4 h-4 text-amber-400" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#E6EDF5]">Catálogo Multimarca de Dispositivos</h2>
          <p className="text-sm text-[#9BA7B8] mt-1">
            Fichas técnicas verificables de móviles, computadoras y equipos electrónicos con control de datos pendientes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg transition-colors whitespace-nowrap self-start"
        >
          <Plus className="w-4 h-4" />
          Registrar dispositivo
        </button>
      </div>

      {/* Category & Brand Filters */}
      <div className="bg-[#121721] border border-[#253042] rounded-xl p-4 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0B0E14] rounded-lg border border-[#253042]">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'mobile', label: 'Móviles' },
                { id: 'computer', label: 'Computadoras' },
                { id: 'electronics', label: 'Electrónica' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleCategorySwitch(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  categoryFilter === tab.id
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#9BA7B8] hover:text-[#E6EDF5]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-1 md:max-w-sm">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar modelo, código A2482, SM-S911B, SoC..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5] placeholder:text-[#64748B] focus:outline-none focus:border-[#00B4D8]"
              />
            </div>
          </div>
        </div>

        {/* Brand / Subcategory Interactive Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setBrandFilter('all')}
            className={`px-2.5 py-1 text-xs rounded-md border transition-colors ${
              brandFilter === 'all'
                ? 'bg-[#181F2C] border-[#00B4D8] text-[#E6EDF5]'
                : 'border-transparent text-[#9BA7B8] hover:text-[#E6EDF5]'
            }`}
          >
            Todas las marcas/tipos
          </button>
          {taxonomyOptions.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setBrandFilter(opt)}
              className={`px-2.5 py-1 text-xs rounded-md border transition-colors ${
                brandFilter === opt
                  ? 'bg-[#181F2C] border-[#00B4D8] text-[#E6EDF5]'
                  : 'border-transparent text-[#9BA7B8] hover:text-[#E6EDF5]'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: List + Spec Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Device List */}
        <div className="lg:col-span-5 space-y-2.5">
          {filteredDevices.length === 0 ? (
            <div className="bg-[#121721] border border-[#253042] rounded-xl p-6 text-center space-y-2">
              <p className="text-sm font-medium text-[#E6EDF5]">
                No hay fichas registradas para este filtro
              </p>
              <p className="text-xs text-[#9BA7B8]">
                La marca o subcategoría seleccionada está lista para recibir registros verificados mediante el botón
                «Registrar dispositivo».
              </p>
            </div>
          ) : (
            filteredDevices.map((dev) => {
              const isSelected = selectedDevice?.id === dev.id;
              return (
                <button
                  key={dev.id}
                  type="button"
                  onClick={() => setSelectedDevice(dev)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors ${
                    isSelected
                      ? 'bg-[#181F2C] border-[#00B4D8]'
                      : 'bg-[#121721] border-[#253042] hover:bg-[#181F2C]/70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {categoryIcon(dev.category)}
                      <h3 className="text-sm font-semibold text-[#E6EDF5] truncate">
                        {dev.brand} {dev.commercialModel}
                      </h3>
                    </div>
                    <VerificationLabel status={dev.verificationStatus} />
                  </div>

                  <p className="text-xs text-[#9BA7B8] mt-1.5 font-mono tabular-nums truncate">
                    {dev.modelNumbers.length > 0 ? dev.modelNumbers.join(' · ') : 'Variantes pendientes'} · {dev.releaseYear}
                  </p>
                  <p className="text-xs text-[#64748B] mt-1 truncate">{dev.processor}</p>
                </button>
              );
            })
          )}
        </div>

        {/* Spec Sheet Detail */}
        <div className="lg:col-span-7">
          {selectedDevice ? (
            <div className="bg-[#121721] border border-[#253042] rounded-xl p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#253042] pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#00B4D8]">
                    <span>{selectedDevice.subcategory}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{selectedDevice.releaseYear}</span>
                  </div>
                  <h3 className="text-xl font-bold text-[#E6EDF5]">
                    {selectedDevice.brand} {selectedDevice.commercialModel}
                  </h3>
                  <div className="pt-1">
                    <VerificationLabel status={selectedDevice.verificationStatus} />
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onConsultAssistant(
                        `${selectedDevice.brand} ${selectedDevice.commercialModel} (${selectedDevice.modelNumbers.join(', ')})`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg transition-colors whitespace-nowrap"
                  >
                    Consultar IA
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  {!selectedDevice.isBuiltIn && userId && selectedDevice.ownerId === userId && (
                    <button
                      type="button"
                      onClick={() => handleDelete(selectedDevice)}
                      title="Eliminar ficha"
                      className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg border border-[#253042] transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Technical Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-xs">
                <div>
                  <p className="text-[#64748B]">Fabricante / Subcategoría</p>
                  <p className="text-[#E6EDF5] font-medium mt-0.5">{selectedDevice.brand} · {selectedDevice.subcategory}</p>
                </div>
                <div>
                  <p className="text-[#64748B]">Números de modelo y variantes</p>
                  <p className="text-[#E6EDF5] font-mono tabular-nums mt-0.5">
                    {selectedDevice.modelNumbers.length > 0 ? selectedDevice.modelNumbers.join(', ') : 'Pendiente de verificación'}
                  </p>
                </div>
                <div>
                  <p className="text-[#64748B]">Sistema operativo</p>
                  <p className="text-[#E6EDF5] mt-0.5">{selectedDevice.os}</p>
                </div>
                <div>
                  <p className="text-[#64748B]">Procesador / SoC</p>
                  <p className="text-[#E6EDF5] mt-0.5">{selectedDevice.processor}</p>
                </div>
                <div>
                  <p className="text-[#64748B]">Memoria RAM</p>
                  <p className="text-[#E6EDF5] mt-0.5">{selectedDevice.memory}</p>
                </div>
                <div>
                  <p className="text-[#64748B]">Almacenamiento</p>
                  <p className="text-[#E6EDF5] mt-0.5">{selectedDevice.storage}</p>
                </div>
                <div>
                  <p className="text-[#64748B]">Pantalla</p>
                  <p className="text-[#E6EDF5] mt-0.5">{selectedDevice.display}</p>
                </div>
                <div>
                  <p className="text-[#64748B]">Batería / Alimentación</p>
                  <p className="text-[#E6EDF5] mt-0.5">{selectedDevice.battery}</p>
                </div>
              </div>

              <div className="space-y-4 pt-2 border-t border-[#253042] text-xs">
                <div>
                  <p className="text-[#64748B] mb-1">Componentes principales documentados</p>
                  <p className="text-[#E6EDF5] leading-relaxed">
                    {selectedDevice.mainComponents.length > 0
                      ? selectedDevice.mainComponents.join(' · ')
                      : 'Pendiente de verificación'}
                  </p>
                </div>

                <div>
                  <p className="text-[#64748B] mb-1">Características de la placa</p>
                  <p className="text-[#9BA7B8] leading-relaxed">{selectedDevice.boardFeatures}</p>
                </div>

                <div>
                  <p className="text-[#64748B] mb-1">Historial de versiones</p>
                  <p className="text-[#9BA7B8] leading-relaxed">{selectedDevice.versionHistory}</p>
                </div>

                <div>
                  <p className="text-[#64748B] mb-1">Documentación disponible</p>
                  <p className="text-[#00B4D8] leading-relaxed">
                    {selectedDevice.availableDocs.length > 0
                      ? selectedDevice.availableDocs.join(' · ')
                      : 'Sin documentación específica enlazada'}
                  </p>
                </div>

                {selectedDevice.pendingFields.length > 0 && (
                  <div className="bg-[#0B0E14] border border-amber-500/30 rounded-lg p-3.5 space-y-1">
                    <div className="flex items-center gap-2 text-amber-400 font-medium">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>Datos pendientes de verificación técnica</span>
                    </div>
                    <ul className="list-disc list-inside text-[#9BA7B8] space-y-0.5">
                      {selectedDevice.pendingFields.map((pf) => (
                        <li key={pf}>{pf}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="text-[#64748B]">
                  Fuente de referencia: <span className="text-[#9BA7B8]">{selectedDevice.sourceReference}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-[#121721] border border-[#253042] rounded-xl p-10 text-center space-y-3">
              <Cpu className="w-8 h-8 text-[#00B4D8] mx-auto" />
              <h3 className="text-base font-semibold text-[#E6EDF5]">Selecciona un dispositivo del catálogo</h3>
              <p className="text-xs text-[#9BA7B8] max-w-md mx-auto">
                Visualiza la ficha técnica completa, arquitectura de placa, historial de versiones y qué datos
                permanecen pendientes de verificación sin especificaciones inventadas.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Create Device Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#121721] border border-[#253042] rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#253042] pb-3">
              <h3 className="text-lg font-bold text-[#E6EDF5]">Registrar nueva ficha técnica</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 text-[#9BA7B8] hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Categoría</span>
                  <select
                    value={newCategory}
                    onChange={(e) => {
                      const cat = e.target.value as DeviceCategory;
                      setNewCategory(cat);
                      const first =
                        cat === 'mobile'
                          ? MOBILE_BRANDS[0]
                          : cat === 'computer'
                          ? COMPUTER_BRANDS[0]
                          : ELECTRONICS_SUBCATEGORIES[0];
                      setNewSubcategory(first);
                      setNewBrand(first);
                    }}
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  >
                    <option value="mobile">Móviles</option>
                    <option value="computer">Computadoras</option>
                    <option value="electronics">Electrónica</option>
                  </select>
                </label>

                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Marca / Subcategoría</span>
                  <select
                    value={newSubcategory}
                    onChange={(e) => {
                      setNewSubcategory(e.target.value);
                      if (newCategory !== 'electronics') setNewBrand(e.target.value);
                    }}
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  >
                    {(newCategory === 'mobile'
                      ? MOBILE_BRANDS
                      : newCategory === 'computer'
                      ? COMPUTER_BRANDS
                      : ELECTRONICS_SUBCATEGORIES
                    ).map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Fabricante exacto</span>
                  <input
                    type="text"
                    value={newBrand}
                    onChange={(e) => setNewBrand(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="space-y-1 block sm:col-span-2">
                  <span className="text-[#9BA7B8]">Modelo comercial *</span>
                  <input
                    type="text"
                    value={newModel}
                    onChange={(e) => setNewModel(e.target.value)}
                    required
                    placeholder="Ej. Galaxy A54 5G"
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Año de lanzamiento</span>
                  <input
                    type="text"
                    value={newYear}
                    onChange={(e) => setNewYear(e.target.value)}
                    placeholder="2023"
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Números de modelo / variantes (separados por coma)</span>
                  <input
                    type="text"
                    value={newModelNumbers}
                    onChange={(e) => setNewModelNumbers(e.target.value)}
                    placeholder="SM-A546B, SM-A546E"
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Sistema operativo</span>
                  <input
                    type="text"
                    value={newOs}
                    onChange={(e) => setNewOs(e.target.value)}
                    placeholder="Android 13 / One UI"
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Procesador</span>
                  <input
                    type="text"
                    value={newProcessor}
                    onChange={(e) => setNewProcessor(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Memoria / Almacenamiento</span>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newMemory}
                      onChange={(e) => setNewMemory(e.target.value)}
                      placeholder="RAM"
                      className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                    />
                    <input
                      type="text"
                      value={newStorage}
                      onChange={(e) => setNewStorage(e.target.value)}
                      placeholder="ROM/SSD"
                      className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                    />
                  </div>
                </label>
                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Pantalla</span>
                  <input
                    type="text"
                    value={newDisplay}
                    onChange={(e) => setNewDisplay(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Batería / Alimentación</span>
                  <input
                    type="text"
                    value={newBattery}
                    onChange={(e) => setNewBattery(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  />
                </label>
              </div>

              <label className="space-y-1 block">
                <span className="text-[#9BA7B8]">Componentes principales (separados por coma)</span>
                <input
                  type="text"
                  value={newComponents}
                  onChange={(e) => setNewComponents(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-[#9BA7B8]">Características de la placa y notas de arquitectura</span>
                <textarea
                  rows={2}
                  value={newBoardFeatures}
                  onChange={(e) => setNewBoardFeatures(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Historial de versiones</span>
                  <input
                    type="text"
                    value={newVersionHistory}
                    onChange={(e) => setNewVersionHistory(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Documentación disponible (separada por coma)</span>
                  <input
                    type="text"
                    value={newDocs}
                    onChange={(e) => setNewDocs(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="space-y-1 block">
                  <span className="text-[#9BA7B8]">Estado de verificación</span>
                  <select
                    value={newVerification}
                    onChange={(e) => setNewVerification(e.target.value as VerificationStatus)}
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  >
                    <option value="verified">Verificado</option>
                    <option value="partial">Verificación parcial</option>
                    <option value="pending_verification">Pendiente de verificación</option>
                  </select>
                </label>
                <label className="space-y-1 block sm:col-span-2">
                  <span className="text-[#9BA7B8]">Campos pendientes de verificación (separados por coma)</span>
                  <input
                    type="text"
                    value={newPendingFields}
                    onChange={(e) => setNewPendingFields(e.target.value)}
                    placeholder="Ej. Código exacto de PMIC, Esquema oficial"
                    className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                  />
                </label>
              </div>

              <label className="space-y-1 block">
                <span className="text-[#9BA7B8]">Referencia / Fuente documental</span>
                <input
                  type="text"
                  value={newSourceRef}
                  onChange={(e) => setNewSourceRef(e.target.value)}
                  placeholder="Ej. Manual oficial de servicio del fabricante"
                  className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                />
              </label>

              {formError && <p className="text-xs text-red-400">{formError}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs text-[#9BA7B8] hover:text-white border border-[#253042] rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-xs font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg disabled:opacity-50"
                >
                  {submitting ? 'Guardando...' : 'Guardar en Firestore'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
