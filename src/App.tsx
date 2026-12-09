import { useEffect, useState } from 'react';
import {
  BookOpen,
  Bot,
  Cpu,
  FileCode2,
  FolderSearch,
  Home,
  Layers,
  LogIn,
  Menu,
  Settings,
  Stethoscope,
  Wrench,
  X,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider, testConnection } from './firebase';
import type {
  BoardAnalysis,
  ChatSession,
  DeviceRecord,
  DiagnosticCase,
  KnowledgeArticle,
  NavSection,
  SchematicDocument,
  UserProfile,
} from './types/electrofix';
import { BUILTIN_DEVICES } from './data/catalogData';
import { BUILTIN_KNOWLEDGE_ARTICLES, BUILTIN_SCHEMATICS } from './data/schematicsAndKnowledge';
import {
  ensureUserProfile,
  fetchBoardAnalyses,
  fetchChatSessions,
  fetchDiagnostics,
  fetchKnowledgeArticles,
  fetchSchematics,
  fetchUserAndPublicDevices,
} from './services/firestoreService';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeModule } from './modules/HomeModule';
import { AssistantModule } from './modules/AssistantModule';
import { DiagnosticsModule } from './modules/DiagnosticsModule';
import { DevicesModule } from './modules/DevicesModule';
import { SchematicsModule } from './modules/SchematicsModule';
import { BoardAnalyzerModule } from './modules/BoardAnalyzerModule';
import { OsLibraryModule } from './modules/OsLibraryModule';
import { ToolsModule } from './modules/ToolsModule';
import { KnowledgeModule } from './modules/KnowledgeModule';
import { SettingsModule } from './modules/SettingsModule';

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Inicio', icon: Home },
  { id: 'assistant', label: 'Asistente IA', icon: Bot },
  { id: 'diagnostics', label: 'Diagnóstico', icon: Stethoscope },
  { id: 'devices', label: 'Dispositivos', icon: FolderSearch },
  { id: 'schematics', label: 'Esquemas', icon: FileCode2 },
  { id: 'board-analyzer', label: 'Analizador de placas', icon: Cpu },
  { id: 'os-library', label: 'Sistemas operativos', icon: Layers },
  { id: 'tools', label: 'Herramientas', icon: Wrench },
  { id: 'knowledge', label: 'Biblioteca técnica', icon: BookOpen },
  { id: 'settings', label: 'Configuración', icon: Settings },
];

function ElectrofixWorkspace() {
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [devices, setDevices] = useState<DeviceRecord[]>(BUILTIN_DEVICES);
  const [schematics, setSchematics] = useState<SchematicDocument[]>(BUILTIN_SCHEMATICS);
  const [articles, setArticles] = useState<KnowledgeArticle[]>(BUILTIN_KNOWLEDGE_ARTICLES);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [diagnostics, setDiagnostics] = useState<DiagnosticCase[]>([]);
  const [boardAnalyses, setBoardAnalyses] = useState<BoardAnalysis[]>([]);
  const [assistantContext, setAssistantContext] = useState<string>('');
  const [authError, setAuthError] = useState<string>('');

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setProfile(null);
        setDevices(BUILTIN_DEVICES);
        setSchematics(BUILTIN_SCHEMATICS);
        setArticles(BUILTIN_KNOWLEDGE_ARTICLES);
        setChatSessions([]);
        setDiagnostics([]);
        setBoardAnalyses([]);
        return;
      }

      try {
        const userProf = await ensureUserProfile();
        setProfile(userProf);

        const [userDevices, userSchematics, userArticles, sessions, diagList, pcbList] =
          await Promise.all([
            fetchUserAndPublicDevices(firebaseUser.uid),
            fetchSchematics(firebaseUser.uid),
            fetchKnowledgeArticles(firebaseUser.uid),
            fetchChatSessions(firebaseUser.uid),
            fetchDiagnostics(firebaseUser.uid),
            fetchBoardAnalyses(firebaseUser.uid),
          ]);

        setDevices([...userDevices, ...BUILTIN_DEVICES]);
        setSchematics([...userSchematics, ...BUILTIN_SCHEMATICS]);
        setArticles([...userArticles, ...BUILTIN_KNOWLEDGE_ARTICLES]);
        setChatSessions(sessions);
        setDiagnostics(diagList);
        setBoardAnalyses(pcbList);
      } catch (err) {
        console.error('Error inicializando datos de usuario:', err);
      }
    });
    return unsub;
  }, []);

  async function handleLogin() {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'No se pudo completar el inicio de sesión.');
    }
  }

  async function handleLogout() {
    await signOut(auth);
  }

  function handleNavigate(section: NavSection) {
    setActiveSection(section);
    setMobileMenuOpen(false);
  }

  const currentNavLabel = NAV_ITEMS.find((i) => i.id === activeSection)?.label || 'Inicio';

  return (
    <div className="min-h-screen bg-[#0B0E14] text-[#E6EDF5] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-[#121721] border-r border-[#253042] sticky top-0 h-screen">
        <div className="px-5 py-5 border-b border-[#253042]">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="text-left font-display text-base font-bold tracking-tight text-[#E6EDF5] whitespace-nowrap"
          >
            ELECTROFIX ASSISTANT
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#9BA7B8] hover:text-[#E6EDF5] hover:bg-[#181F2C]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#00B4D8]'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 bg-[#121721] border-r border-[#253042] h-full flex flex-col">
            <div className="px-4 py-4 border-b border-[#253042] flex items-center justify-between">
              <span className="font-display text-sm font-bold text-[#E6EDF5]">ELECTROFIX ASSISTANT</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-[#9BA7B8] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                      isActive
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#9BA7B8] hover:text-[#E6EDF5] hover:bg-[#181F2C]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setMobileMenuOpen(false)}
            className="flex-1 bg-black/60"
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract: Breadcrumb / Brand left — primary action right */}
        <header className="sticky top-0 z-30 bg-[#0B0E14]/95 backdrop-blur border-b border-[#253042] px-4 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir navegación"
              className="lg:hidden p-2 text-[#9BA7B8] hover:text-white bg-[#121721] border border-[#253042] rounded-lg"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="lg:hidden font-display font-bold text-[#E6EDF5] whitespace-nowrap">
                ELECTROFIX ASSISTANT
              </span>
              <span className="hidden lg:inline text-[#64748B]">ELECTROFIX ASSISTANT</span>
              <span className="text-[#64748B]" aria-hidden="true">/</span>
              <span className="font-medium text-[#E6EDF5] truncate">{currentNavLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {!authReady ? (
              <span className="text-xs text-[#64748B]">Conectando...</span>
            ) : user ? (
              <button
                type="button"
                onClick={() => handleNavigate('settings')}
                className="px-3.5 py-1.5 text-xs font-medium bg-[#121721] hover:bg-[#181F2C] border border-[#253042] rounded-lg text-[#E6EDF5] whitespace-nowrap shrink-0 max-w-[180px] truncate"
              >
                {profile?.displayName || user.displayName || user.email}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleLogin}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                Iniciar sesión
              </button>
            )}
          </div>
        </header>

        {authError && (
          <div className="px-4 lg:px-8 py-2 bg-red-950/30 border-b border-red-900/50 text-xs text-red-300">
            {authError}
          </div>
        )}

        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">
          {activeSection === 'home' && (
            <HomeModule
              onNavigate={handleNavigate}
              userName={profile?.displayName || user?.displayName || undefined}
              stats={{
                devicesCount: devices.length,
                schematicsCount: schematics.length,
                diagnosticsCount: diagnostics.length,
                analysesCount: boardAnalyses.length,
              }}
            />
          )}

          {activeSection === 'assistant' && (
            <AssistantModule
              userId={user?.uid}
              safetyMode={profile?.defaultSafetyMode ?? true}
              devices={devices}
              schematics={schematics}
              sessions={chatSessions}
              initialDeviceContext={assistantContext}
              onSessionsChange={setChatSessions}
            />
          )}

          {activeSection === 'diagnostics' && (
            <DiagnosticsModule
              userId={user?.uid}
              devices={devices}
              schematics={schematics}
              savedCases={diagnostics}
              onCaseSaved={(item) => setDiagnostics((prev) => [item, ...prev])}
              onCaseStatusUpdated={(id, status) =>
                setDiagnostics((prev) =>
                  prev.map((c) => (c.id === id ? { ...c, status } : c))
                )
              }
            />
          )}

          {activeSection === 'devices' && (
            <DevicesModule
              devices={devices}
              userId={user?.uid}
              onDeviceCreated={(d) => setDevices((prev) => [d, ...prev])}
              onDeviceDeleted={(id) => setDevices((prev) => prev.filter((d) => d.id !== id))}
              onConsultAssistant={(label) => {
                setAssistantContext(label);
                handleNavigate('assistant');
              }}
            />
          )}

          {activeSection === 'schematics' && (
            <SchematicsModule
              schematics={schematics}
              userId={user?.uid}
              onSchematicCreated={(doc) => setSchematics((prev) => [doc, ...prev])}
              onSchematicDeleted={(id) => setSchematics((prev) => prev.filter((s) => s.id !== id))}
            />
          )}

          {activeSection === 'board-analyzer' && (
            <BoardAnalyzerModule
              userId={user?.uid}
              schematics={schematics}
              savedAnalyses={boardAnalyses}
              onAnalysisSaved={(item) => setBoardAnalyses((prev) => [item, ...prev])}
            />
          )}

          {activeSection === 'os-library' && <OsLibraryModule />}

          {activeSection === 'tools' && <ToolsModule />}

          {activeSection === 'knowledge' && (
            <KnowledgeModule
              articles={articles}
              userId={user?.uid}
              onArticleCreated={(art) => setArticles((prev) => [art, ...prev])}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsModule
              user={user}
              profile={profile}
              onLogin={handleLogin}
              onLogout={handleLogout}
              onProfileUpdated={setProfile}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ElectrofixWorkspace />
    </ErrorBoundary>
  );
}
