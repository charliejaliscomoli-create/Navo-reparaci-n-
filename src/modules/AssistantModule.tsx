import { useEffect, useState, type FormEvent } from 'react';
import {
  Bot,
  MessageSquarePlus,
  Send,
  ShieldAlert,
  Trash2,
  Loader2,
} from 'lucide-react';
import type {
  ChatMessage,
  ChatSession,
  DeviceRecord,
  SchematicDocument,
} from '../types/electrofix';
import {
  appendChatMessage,
  createChatSession,
  deleteChatSession,
  fetchSessionMessages,
} from '../services/firestoreService';
import { sendAssistantMessage } from '../services/aiService';

interface AssistantModuleProps {
  userId?: string;
  safetyMode: boolean;
  devices: DeviceRecord[];
  schematics: SchematicDocument[];
  sessions: ChatSession[];
  initialDeviceContext?: string;
  onSessionsChange: (sessions: ChatSession[]) => void;
}

const SUGGESTED_PROMPTS = [
  'Un equipo portátil no enciende y la fuente de laboratorio marca 0.02 A en reposo sin variar al pulsar Power. ¿Qué secuencia lógica debo comprobar?',
  'Explica cómo diferenciar un fallo en el IC de carga frente a líneas CC1/CC2 dañadas en un puerto USB-C Power Delivery.',
  '¿Qué precauciones ESD y de seguridad aplican antes de desconectar baterías Li-Ion y pantallas OLED en móviles modernos?',
];

export function AssistantModule({
  userId,
  safetyMode,
  devices,
  schematics,
  sessions,
  initialDeviceContext,
  onSessionsChange,
}: AssistantModuleProps) {
  const [activeSessionId, setActiveSessionId] = useState<string | null>(sessions[0]?.id || null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [deviceContext, setDeviceContext] = useState(initialDeviceContext || '');
  const [input, setInput] = useState('');
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (initialDeviceContext) {
      setDeviceContext(initialDeviceContext);
    }
  }, [initialDeviceContext]);

  useEffect(() => {
    if (!userId || !activeSessionId) {
      return;
    }
    let cancelled = false;
    setLoadingMessages(true);
    fetchSessionMessages(userId, activeSessionId)
      .then((msgs) => {
        if (!cancelled) setMessages(msgs);
      })
      .catch((err) => {
        if (!cancelled) setErrorMsg(err instanceof Error ? err.message : 'Error cargando historial.');
      })
      .finally(() => {
        if (!cancelled) setLoadingMessages(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId, activeSessionId]);

  async function handleNewSession() {
    setErrorMsg('');
    if (!userId) {
      setActiveSessionId(null);
      setMessages([]);
      return;
    }
    try {
      const created = await createChatSession(
        userId,
        deviceContext ? `Consulta: ${deviceContext.slice(0, 45)}` : 'Nueva consulta técnica',
        deviceContext
      );
      onSessionsChange([created, ...sessions]);
      setActiveSessionId(created.id);
      setMessages([]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo crear la sesión.');
    }
  }

  async function handleDeleteSession(id: string) {
    if (!userId) return;
    await deleteChatSession(id);
    const remaining = sessions.filter((s) => s.id !== id);
    onSessionsChange(remaining);
    if (activeSessionId === id) {
      setActiveSessionId(remaining[0]?.id || null);
      if (!remaining[0]) setMessages([]);
    }
  }

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    setSending(true);
    setErrorMsg('');
    setInput('');

    let targetSessionId = activeSessionId;

    try {
      if (userId && !targetSessionId) {
        const created = await createChatSession(
          userId,
          trimmed.slice(0, 60),
          deviceContext
        );
        onSessionsChange([created, ...sessions]);
        targetSessionId = created.id;
        setActiveSessionId(created.id);
      }

      const localUserMsg: ChatMessage = {
        id: `local-${Date.now()}`,
        sessionId: targetSessionId || 'local',
        ownerId: userId || 'guest',
        role: 'user',
        content: trimmed,
        confidence: 'n/a',
      };

      const nextHistory = [...messages, localUserMsg];
      setMessages(nextHistory);

      if (userId && targetSessionId) {
        await appendChatMessage(userId, targetSessionId, 'user', trimmed, 'n/a');
      }

      // Find matching schematics for context
      const ctxLower = (deviceContext + ' ' + trimmed).toLowerCase();
      const matchedSchematics = schematics
        .filter(
          (s) =>
            ctxLower.includes(s.brand.toLowerCase()) ||
            ctxLower.includes(s.exactModel.toLowerCase()) ||
            (s.docType === 'Diagrama de bloques' && ctxLower.includes('usb-c'))
        )
        .slice(0, 4)
        .map((s) => `${s.docType}: ${s.brand} ${s.exactModel} (${s.verificationStatus})`);

      const { reply, confidence } = await sendAssistantMessage({
        messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
        deviceContext,
        schematicRefs: matchedSchematics,
        safetyMode,
      });

      const assistantMsg: ChatMessage = {
        id: `local-ai-${Date.now()}`,
        sessionId: targetSessionId || 'local',
        ownerId: userId || 'guest',
        role: 'assistant',
        content: reply,
        confidence,
      };

      setMessages((prev) => [...prev, assistantMsg]);

      if (userId && targetSessionId) {
        await appendChatMessage(userId, targetSessionId, 'assistant', reply, confidence);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al consultar al asistente IA.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#E6EDF5]">Asistente Técnico Inteligente (Gemini)</h2>
          <p className="text-sm text-[#9BA7B8] mt-0.5">
            Respuestas ordenadas en 7 secciones con control de rigor documental, hipótesis y seguridad eléctrica.
          </p>
        </div>

        <button
          type="button"
          onClick={handleNewSession}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg transition-colors whitespace-nowrap self-start"
        >
          <MessageSquarePlus className="w-4 h-4" />
          Nueva conversación
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Sessions Sidebar */}
        <aside className="lg:col-span-3 bg-[#121721] border border-[#253042] rounded-xl p-4 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#9BA7B8] block">
              Contexto de equipo (opcional)
            </label>
            <select
              value={deviceContext}
              onChange={(e) => setDeviceContext(e.target.value)}
              className="w-full px-2.5 py-2 text-xs bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
            >
              <option value="">Consulta general</option>
              {devices.map((d) => {
                const label = `${d.brand} ${d.commercialModel}`;
                return (
                  <option key={d.id} value={label}>
                    {label}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-[#9BA7B8]">
              {userId ? 'Historial guardado' : 'Sesión local (inicia sesión para guardar)'}
            </p>
            {sessions.length === 0 ? (
              <p className="text-xs text-[#64748B]">Sin conversaciones previas.</p>
            ) : (
              <div className="space-y-1.5 max-h-[360px] overflow-y-auto pr-1">
                {sessions.map((s) => (
                  <div
                    key={s.id}
                    className={`flex items-center justify-between gap-2 p-2.5 rounded-lg border text-xs transition-colors ${
                      activeSessionId === s.id
                        ? 'bg-[#181F2C] border-[#00B4D8] text-[#E6EDF5]'
                        : 'bg-[#0B0E14] border-[#253042] text-[#9BA7B8] hover:text-[#E6EDF5]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveSessionId(s.id)}
                      className="text-left truncate flex-1 font-medium"
                    >
                      {s.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSession(s.id)}
                      title="Eliminar conversación"
                      className="text-[#64748B] hover:text-red-400 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Chat Workspace */}
        <div className="lg:col-span-9 bg-[#121721] border border-[#253042] rounded-xl flex flex-col min-h-[540px] max-h-[680px]">
          {/* Safety Banner */}
          <div className="px-4 py-2.5 border-b border-[#253042] flex items-center gap-2 text-xs text-amber-300 bg-[#0B0E14]/60">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>
              No inventa mediciones ni esquemas. Abstente de intervenir alta tensión o baterías Li-Ion dañadas.
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {loadingMessages ? (
              <div className="flex items-center gap-2 text-xs text-[#9BA7B8]">
                <Loader2 className="w-4 h-4 animate-spin" />
                Cargando conversación...
              </div>
            ) : messages.length === 0 ? (
              <div className="space-y-4 py-6">
                <div className="flex items-center gap-2.5 text-[#00B4D8]">
                  <Bot className="w-6 h-6" />
                  <h3 className="text-base font-semibold text-[#E6EDF5]">
                    Listo para asistir en diagnóstico y microelectrónica
                  </h3>
                </div>
                <p className="text-xs text-[#9BA7B8] max-w-2xl leading-relaxed">
                  Describe el síntoma, mediciones observadas (si las tienes), modelo exacto y revisión de placa. Cada
                  respuesta seguirá el formato de 7 puntos indicando nivel de confianza.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-2">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => setInput(prompt)}
                      className="text-left p-3 text-xs bg-[#0B0E14] hover:bg-[#181F2C] border border-[#253042] rounded-lg text-[#9BA7B8] hover:text-[#E6EDF5] transition-colors leading-relaxed"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-3xl rounded-xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[#0B0E14] border border-[#253042] text-[#E6EDF5]'
                    }`}
                  >
                    {msg.content}
                  </div>
                  {msg.role === 'assistant' && msg.confidence && msg.confidence !== 'n/a' && (
                    <span className="text-[11px] text-[#64748B] mt-1">
                      Confianza declarada:{' '}
                      {msg.confidence === 'high' ? 'Alta' : msg.confidence === 'medium' ? 'Media' : 'Baja'}
                    </span>
                  )}
                </div>
              ))
            )}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-[#00B4D8]">
                <Loader2 className="w-4 h-4 animate-spin" />
                Analizando consulta técnica con Gemini...
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="px-4 py-2 text-xs text-red-400 border-t border-[#253042] bg-red-950/20">
              {errorMsg}
            </div>
          )}

          {/* Input */}
          <form onSubmit={handleSend} className="p-4 border-t border-[#253042] flex items-end gap-3">
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(e);
                }
              }}
              placeholder="Describe tu consulta técnica, fallo, placa o síntoma..."
              className="flex-1 px-3.5 py-2.5 text-sm bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5] placeholder:text-[#64748B] resize-none focus:outline-none focus:border-[#00B4D8]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white rounded-lg transition-colors whitespace-nowrap"
            >
              <Send className="w-4 h-4" />
              Enviar
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
