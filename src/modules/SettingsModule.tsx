import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, LogIn, LogOut, ShieldCheck, UserCheck } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { UserProfile } from '../types/electrofix';
import { updateUserProfile } from '../services/firestoreService';

interface SettingsModuleProps {
  user: User | null;
  profile: UserProfile | null;
  onLogin: () => Promise<void>;
  onLogout: () => Promise<void>;
  onProfileUpdated: (updated: UserProfile) => void;
}

export function SettingsModule({
  user,
  profile,
  onLogin,
  onLogout,
  onProfileUpdated,
}: SettingsModuleProps) {
  const [displayName, setDisplayName] = useState(profile?.displayName || user?.displayName || '');
  const [specialty, setSpecialty] = useState(profile?.specialty || 'Microelectrónica y diagnóstico multimarca');
  const [unitsPreference, setUnitsPreference] = useState<'metric' | 'imperial'>(
    profile?.unitsPreference || 'metric'
  );
  const [defaultSafetyMode, setDefaultSafetyMode] = useState(profile?.defaultSafetyMode ?? true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setSpecialty(profile.specialty || 'Microelectrónica y diagnóstico multimarca');
      setUnitsPreference(profile.unitsPreference || 'metric');
      setDefaultSafetyMode(profile.defaultSafetyMode ?? true);
    }
  }, [profile]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user || !profile) return;
    setSaving(true);
    setErrorMsg('');
    setSavedNotice('');
    try {
      await updateUserProfile(user.uid, {
        displayName: displayName.trim() || profile.displayName,
        specialty: specialty.trim(),
        unitsPreference,
        defaultSafetyMode,
      });
      onProfileUpdated({
        ...profile,
        displayName: displayName.trim() || profile.displayName,
        specialty: specialty.trim(),
        unitsPreference,
        defaultSafetyMode,
      });
      setSavedNotice('Preferencias guardadas en Cloud Firestore.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudieron guardar los cambios.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl font-bold text-[#E6EDF5]">Configuración y Cuenta Técnica</h2>
        <p className="text-sm text-[#9BA7B8] mt-1">
          Gestión de sesión con Firebase Authentication, perfil profesional y parámetros de seguridad.
        </p>
      </div>

      {/* Auth Panel */}
      <div className="bg-[#121721] border border-[#253042] rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <UserCheck className="w-5 h-5 text-[#00B4D8]" />
            <div>
              <h3 className="text-base font-semibold text-[#E6EDF5]">
                {user ? user.displayName || user.email : 'Sesión no iniciada'}
              </h3>
              <p className="text-xs text-[#9BA7B8]">
                {user
                  ? `${user.email} · Rol: ${profile?.role === 'admin' ? 'Administrador' : 'Técnico'}`
                  : 'Inicia sesión con Google para guardar diagnósticos, chats, esquemas y análisis en Firestore.'}
              </p>
            </div>
          </div>

          {user ? (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#181F2C] hover:bg-[#20293A] text-[#E6EDF5] border border-[#253042] rounded-lg transition-colors whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" />
              Cerrar sesión
            </button>
          ) : (
            <button
              type="button"
              onClick={onLogin}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg transition-colors whitespace-nowrap"
            >
              <LogIn className="w-4 h-4" />
              Iniciar sesión con Google
            </button>
          )}
        </div>
      </div>

      {/* Preferences Form */}
      {user && profile && (
        <form onSubmit={handleSubmit} className="bg-[#121721] border border-[#253042] rounded-xl p-6 space-y-5">
          <h3 className="text-base font-semibold text-[#E6EDF5]">Preferencias del espacio de trabajo</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-[#9BA7B8]">Nombre técnico visible</span>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={120}
                required
                className="w-full px-3 py-2 text-sm bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5] focus:outline-none focus:border-[#00B4D8]"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-[#9BA7B8]">Especialidad principal</span>
              <input
                type="text"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                maxLength={120}
                className="w-full px-3 py-2 text-sm bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5] focus:outline-none focus:border-[#00B4D8]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-[#9BA7B8]">Sistema de unidades</span>
              <select
                value={unitsPreference}
                onChange={(e) => setUnitsPreference(e.target.value as 'metric' | 'imperial')}
                className="w-full px-3 py-2 text-sm bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5] focus:outline-none focus:border-[#00B4D8]"
              >
                <option value="metric">Métrico (°C, mm)</option>
                <option value="imperial">Imperial (°F, in)</option>
              </select>
            </label>

            <label className="flex items-center gap-3 pt-6 cursor-pointer">
              <input
                type="checkbox"
                checked={defaultSafetyMode}
                onChange={(e) => setDefaultSafetyMode(e.target.checked)}
                className="w-4 h-4 accent-[#00B4D8]"
              />
              <span className="text-sm text-[#E6EDF5]">
                Modo estricto de advertencias de seguridad eléctrica
              </span>
            </label>
          </div>

          {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}
          {savedNotice && (
            <p className="text-xs text-emerald-400 inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              {savedNotice}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-sm font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white rounded-lg transition-colors"
            >
              {saving ? 'Guardando...' : 'Guardar preferencias'}
            </button>
          </div>
        </form>
      )}

      {/* Security Architecture Info */}
      <div className="bg-[#121721] border border-[#253042] rounded-xl p-6 space-y-2">
        <div className="flex items-center gap-2 text-[#00B4D8]">
          <ShieldCheck className="w-4 h-4" />
          <h3 className="text-sm font-semibold text-[#E6EDF5]">Arquitectura de privacidad y portabilidad</h3>
        </div>
        <p className="text-xs text-[#9BA7B8] leading-relaxed">
          Tus conversaciones con el asistente IA, casos de diagnóstico y análisis de placas están aislados por UID
          mediante reglas estrictas de Cloud Firestore. Las llamadas a Gemini se ejecutan exclusivamente en el servidor
          Express sin exponer claves API en el navegador, manteniendo la capa de modelos y servicios desacoplada para su
          futura integración con clientes Android nativos.
        </p>
      </div>
    </div>
  );
}
