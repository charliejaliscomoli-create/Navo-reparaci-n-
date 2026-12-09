import { useMemo, useState } from 'react';
import { AlertTriangle, BookText, Layers, Search, Terminal } from 'lucide-react';
import { OS_LIBRARY_DATA, type OsFamilyEntry } from '../data/osData';

export function OsLibraryModule() {
  const [selectedId, setSelectedId] = useState<OsFamilyEntry['id']>('android');
  const [searchQuery, setSearchQuery] = useState('');

  const activeOs = useMemo(
    () => OS_LIBRARY_DATA.find((o) => o.id === selectedId) || OS_LIBRARY_DATA[0],
    [selectedId]
  );

  const filteredErrors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeOs.commonErrors;
    return activeOs.commonErrors.filter(
      (e) =>
        e.code.toLowerCase().includes(q) ||
        e.meaning.toLowerCase().includes(q) ||
        e.firstCheck.toLowerCase().includes(q)
    );
  }, [activeOs, searchQuery]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#E6EDF5]">Biblioteca de Sistemas Operativos</h2>
        <p className="text-sm text-[#9BA7B8] mt-1">
          Referencia técnica independiente para Android, iOS, Windows (7, 8, 10, 11), macOS, GNU/Linux y sistemas embebidos.
        </p>
      </div>

      {/* OS Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#121721] border border-[#253042] rounded-xl">
        {OS_LIBRARY_DATA.map((os) => (
          <button
            key={os.id}
            type="button"
            onClick={() => {
              setSelectedId(os.id);
              setSearchQuery('');
            }}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              selectedId === os.id
                ? 'bg-[#2563EB] text-white'
                : 'text-[#9BA7B8] hover:text-[#E6EDF5]'
            }`}
          >
            {os.name}
          </button>
        ))}
      </div>

      {/* Active OS Content */}
      <div className="space-y-6">
        <div className="bg-[#121721] border border-[#253042] rounded-xl p-6 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-[#E6EDF5]">{activeOs.name}</h3>
            <span className="text-xs text-[#00B4D8] font-mono">
              Arquitecturas: {activeOs.architectures.join(' · ')}
            </span>
          </div>
          <p className="text-xs font-medium text-[#9BA7B8]">{activeOs.tagline}</p>
          <p className="text-sm text-[#E6EDF5] leading-relaxed">{activeOs.overview}</p>
        </div>

        {/* Versions Table */}
        <div className="bg-[#121721] border border-[#253042] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#253042] flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#00B4D8]" />
            <h4 className="text-sm font-semibold text-[#E6EDF5]">Versiones e historial de soporte</h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0B0E14] text-[#9BA7B8] border-b border-[#253042]">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Versión</th>
                  <th className="py-2.5 px-4 font-medium">Año</th>
                  <th className="py-2.5 px-4 font-medium">Estado</th>
                  <th className="py-2.5 px-4 font-medium">Notas técnicas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#253042]">
                {activeOs.versions.map((v) => (
                  <tr key={v.version} className="hover:bg-[#181F2C]/60">
                    <td className="py-3 px-4 font-semibold text-[#E6EDF5] whitespace-nowrap">{v.version}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-[#9BA7B8] whitespace-nowrap">{v.releaseYear}</td>
                    <td
                      className={`py-3 px-4 whitespace-nowrap font-medium ${
                        v.status === 'Vigente'
                          ? 'text-emerald-400'
                          : v.status === 'Mantenimiento'
                          ? 'text-amber-400'
                          : 'text-[#64748B]'
                      }`}
                    >
                      {v.status}
                    </td>
                    <td className="py-3 px-4 text-[#9BA7B8]">{v.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Skins / Editions & Recovery */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#121721] border border-[#253042] rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <BookText className="w-4 h-4 text-[#00B4D8]" />
              <h4 className="text-sm font-semibold text-[#E6EDF5]">Capas, fabricantes y ediciones</h4>
            </div>
            <div className="space-y-3">
              {activeOs.skinsOrEditions.map((s) => (
                <div key={s.name} className="p-3 bg-[#0B0E14] border border-[#253042] rounded-lg space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#E6EDF5]">{s.name}</span>
                    <span className="text-[#00B4D8]">{s.vendor}</span>
                  </div>
                  <p className="text-[#9BA7B8] leading-relaxed">{s.details}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#121721] border border-[#253042] rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-[#00B4D8]" />
              <h4 className="text-sm font-semibold text-[#E6EDF5]">Recuperación, mantenimiento y diagnóstico</h4>
            </div>
            <div className="space-y-3">
              {activeOs.diagnosticsAndRecovery.map((proc) => (
                <div key={proc.title} className="p-3 bg-[#0B0E14] border border-[#253042] rounded-lg space-y-1.5 text-xs">
                  <p className="font-semibold text-[#E6EDF5]">{proc.title}</p>
                  <p className="text-[#9BA7B8] leading-relaxed">{proc.procedure}</p>
                  {proc.caution && (
                    <p className="text-amber-400 flex items-start gap-1.5 pt-1">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{proc.caution}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Common Errors */}
        <div className="bg-[#121721] border border-[#253042] rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h4 className="text-sm font-semibold text-[#E6EDF5]">Errores conocidos y primeras comprobaciones</h4>
            <div className="relative sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filtrar error o código..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {filteredErrors.map((err) => (
              <div key={err.code} className="p-3.5 bg-[#0B0E14] border border-[#253042] rounded-lg space-y-1.5 text-xs">
                <p className="font-mono font-semibold text-[#00B4D8]">{err.code}</p>
                <p className="text-[#E6EDF5] leading-relaxed">{err.meaning}</p>
                <p className="text-[#9BA7B8] pt-1">Primera verificación: {err.firstCheck}</p>
              </div>
            ))}
          </div>

          <p className="text-xs text-[#64748B]">
            Documentación oficial de referencia: <span className="text-[#9BA7B8]">{activeOs.officialDocs.join(' · ')}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
