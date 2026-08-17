import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Plus,
  Search,
  MessageSquare,
  Compass,
  Blocks,
  Settings as SettingsIcon,
  Moon,
  Sun,
  Trash2,
  Download,
  Key,
  Sliders,
  X,
  Volume2,
  Menu,
} from 'lucide-react';
import { useGemini } from './hooks/useGemini';
import { useGems } from './hooks/useGems';
import { useExtensions } from './hooks/useExtensions';
import { storage } from './lib/storage';
import { exportChatToMarkdown, exportChatToJson, exportChatToPlainText, downloadFile } from './lib/export';
import { AppSettings } from './types';
import { ModelSelector } from './components/ModelSelector';
import { ChatPanel } from './components/ChatPanel';
import { GemsPanel } from './components/GemsPanel';
import { ExtensionsPanel } from './components/ExtensionsPanel';
import { DeepResearch } from './components/DeepResearch';
import './styles/global.css';
import './styles/components.css';

export function App() {
  const [settings, setSettings] = useState<AppSettings>(() => storage.getSettings());
  const [theme, setTheme] = useState<'dark' | 'light'>(settings.theme || 'dark');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');

  // Modals state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isGemsOpen, setIsGemsOpen] = useState(false);
  const [isExtensionsOpen, setIsExtensionsOpen] = useState(false);
  const [isDeepResearchOpen, setIsDeepResearchOpen] = useState(false);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);

  // Settings form state
  const [apiKeyInput, setApiKeyInput] = useState(settings.apiKey || '');
  const [showApiKey, setShowApiKey] = useState(false);
  const [tempInput, setTempInput] = useState(settings.temperature ?? 0.7);
  const [speechEnabledInput, setSpeechEnabledInput] = useState(settings.speechEnabled ?? true);
  const [systemPromptInput, setSystemPromptInput] = useState(settings.customSystemPrompt || '');

  // Hooks
  const { gems, activeGem, selectGem, createGem, deleteGem } = useGems();
  const { extensions, toggleExtension } = useExtensions();
  const {
    sessions,
    activeSessionId,
    setActiveSessionId,
    currentSession,
    isStreaming,
    activeModel,
    setActiveModel,
    searchGroundingEnabled,
    setSearchGroundingEnabled,
    createNewSession,
    deleteSession,
    sendMessage,
    stopStreaming,
  } = useGemini(settings, activeGem);

  // Sync theme with DOM body class
  useEffect(() => {
    document.body.className = theme;
    const updated = { ...settings, theme };
    setSettings(updated);
    storage.saveSettings(updated);
  }, [theme]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        createNewSession();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const searchInput = document.getElementById('sidebar-search-input') as HTMLInputElement;
        searchInput?.focus();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === ',') {
        e.preventDefault();
        setIsSettingsOpen(true);
      }
      if (e.key === 'Escape') {
        setIsSettingsOpen(false);
        setIsGemsOpen(false);
        setIsExtensionsOpen(false);
        setIsDeepResearchOpen(false);
        setIsExportMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [createNewSession]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedSettings: AppSettings = {
      ...settings,
      apiKey: apiKeyInput.trim(),
      temperature: tempInput,
      speechEnabled: speechEnabledInput,
      customSystemPrompt: systemPromptInput.trim(),
    };
    setSettings(updatedSettings);
    storage.saveSettings(updatedSettings);
    setIsSettingsOpen(false);
  };

  const handleExport = (format: 'md' | 'json' | 'txt') => {
    if (!currentSession) return;
    const titleSlug = currentSession.title.replace(/[^\w]/gi, '_').toLowerCase();

    if (format === 'md') {
      const md = exportChatToMarkdown(currentSession);
      downloadFile(md, `${titleSlug}.md`, 'text/markdown');
    } else if (format === 'json') {
      const json = exportChatToJson(currentSession);
      downloadFile(json, `${titleSlug}.json`, 'application/json');
    } else if (format === 'txt') {
      const txt = exportChatToPlainText(currentSession);
      downloadFile(txt, `${titleSlug}.txt`, 'text/plain');
    }
    setIsExportMenuOpen(false);
  };

  const filteredSessions = sessions.filter((s) =>
    s.title.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="app-shell">
      {/* ====================================================================
          Sidebar
          ==================================================================== */}
      <aside className={`app-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          {!sidebarCollapsed && (
            <div className="brand-logo">
              <div className="brand-icon">
                <Sparkles size={16} />
              </div>
              <span>Gemini Desktop</span>
            </div>
          )}
          <button
            type="button"
            className="icon-btn-subtle"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            title="Toggle Sidebar"
          >
            <Menu size={18} />
          </button>
        </div>

        <div className="sidebar-nav">
          <button
            type="button"
            className="btn-new-chat"
            onClick={() => createNewSession()}
            title="Start New Chat (Ctrl+N)"
          >
            <Plus size={18} />
            {!sidebarCollapsed && <span>New Chat</span>}
          </button>

          {!sidebarCollapsed && (
            <div className="sidebar-search-box">
              <Search size={14} className="sidebar-search-icon" />
              <input
                id="sidebar-search-input"
                type="text"
                placeholder="Search chats (Ctrl+K)..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
              />
            </div>
          )}
        </div>

        {!sidebarCollapsed && (
          <div className="sidebar-tabs">
            <button
              type="button"
              className="nav-tab-item"
              onClick={() => setIsGemsOpen(true)}
            >
              <Sparkles size={16} style={{ color: '#9B72CB' }} />
              <span>Gems Gallery</span>
            </button>

            <button
              type="button"
              className="nav-tab-item"
              onClick={() => setIsDeepResearchOpen(true)}
            >
              <Compass size={16} style={{ color: '#4E80EE' }} />
              <span>Deep Research</span>
            </button>

            <button
              type="button"
              className="nav-tab-item"
              onClick={() => setIsExtensionsOpen(true)}
            >
              <Blocks size={16} style={{ color: '#34A853' }} />
              <span>Extensions</span>
            </button>
          </div>
        )}

        {!sidebarCollapsed && (
          <div className="sidebar-section-title">Recent Conversations</div>
        )}

        <div className="conversations-list">
          {filteredSessions.length === 0 && !sidebarCollapsed ? (
            <div style={{ padding: '16px 12px', fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center' }}>
              No conversations found.
            </div>
          ) : (
            filteredSessions.map((s) => {
              const isActive = s.id === activeSessionId;
              return (
                <div
                  key={s.id}
                  className={`conversation-item ${isActive ? 'active' : ''}`}
                  onClick={() => setActiveSessionId(s.id)}
                  title={s.title}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <MessageSquare size={14} style={{ opacity: isActive ? 1 : 0.6 }} />
                    {!sidebarCollapsed && <span className="conversation-title">{s.title}</span>}
                  </div>

                  {!sidebarCollapsed && (
                    <div className="conversation-actions">
                      <button
                        type="button"
                        className="icon-btn-subtle"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteSession(s.id);
                        }}
                        title="Delete chat"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="sidebar-footer">
          <div className="user-profile-badge">
            <div className="avatar-circle">G</div>
            {!sidebarCollapsed && (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '13px' }}>
                  {settings.apiKey ? 'AI Studio Active' : 'Demo Tier'}
                </span>
                <span style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>v0.12.2</span>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <button
              type="button"
              className="icon-btn-subtle"
              onClick={toggleTheme}
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              type="button"
              className="icon-btn-subtle"
              onClick={() => setIsSettingsOpen(true)}
              title="Settings (Ctrl+,)"
            >
              <SettingsIcon size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* ====================================================================
          Main Workspace
          ==================================================================== */}
      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <ModelSelector
              activeModel={activeModel}
              onSelectModel={setActiveModel}
            />

            {activeGem && activeGem.id !== 'gem-general' && (
              <div className="active-gem-badge" title="Active AI Persona">
                <Sparkles size={12} />
                <span>Gem: {activeGem.name}</span>
                <button
                  type="button"
                  onClick={() => selectGem(gems.find((g) => g.id === 'gem-general') || null)}
                  style={{ display: 'flex', alignItems: 'center', marginLeft: '4px' }}
                >
                  <X size={12} />
                </button>
              </div>
            )}
          </div>

          <div className="topbar-right">
            {currentSession && currentSession.messages.length > 0 && (
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="icon-btn-subtle"
                  onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
                  title="Export Conversation"
                  style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 10px', borderRadius: 'var(--radius-full)', background: 'var(--bg-tertiary)' }}
                >
                  <Download size={14} />
                  <span style={{ fontSize: '12px' }}>Export</span>
                </button>

                {isExportMenuOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 6px)',
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-medium)',
                      borderRadius: 'var(--radius-md)',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                      padding: '6px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                      zIndex: 60,
                      minWidth: '160px',
                    }}
                  >
                    <button
                      type="button"
                      className="nav-tab-item"
                      style={{ padding: '6px 10px', fontSize: '12.5px' }}
                      onClick={() => handleExport('md')}
                    >
                      Export as Markdown (.md)
                    </button>
                    <button
                      type="button"
                      className="nav-tab-item"
                      style={{ padding: '6px 10px', fontSize: '12.5px' }}
                      onClick={() => handleExport('json')}
                    >
                      Export as JSON (.json)
                    </button>
                    <button
                      type="button"
                      className="nav-tab-item"
                      style={{ padding: '6px 10px', fontSize: '12.5px' }}
                      onClick={() => handleExport('txt')}
                    >
                      Export as Text (.txt)
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        <ChatPanel
          messages={currentSession?.messages || []}
          isStreaming={isStreaming}
          activeModel={activeModel}
          activeGem={activeGem}
          searchGroundingEnabled={searchGroundingEnabled}
          settings={settings}
          onSendMessage={sendMessage}
          onStopStreaming={stopStreaming}
          onToggleSearchGrounding={() => setSearchGroundingEnabled(!searchGroundingEnabled)}
          onOpenGems={() => setIsGemsOpen(true)}
          onOpenDeepResearch={() => setIsDeepResearchOpen(true)}
        />
      </main>

      {/* ====================================================================
          Modals & Overlays
          ==================================================================== */}
      <GemsPanel
        isOpen={isGemsOpen}
        onClose={() => setIsGemsOpen(false)}
        gems={gems}
        activeGem={activeGem}
        onSelectGem={selectGem}
        onCreateGem={createGem}
        onDeleteGem={deleteGem}
      />

      <ExtensionsPanel
        isOpen={isExtensionsOpen}
        onClose={() => setIsExtensionsOpen(false)}
        extensions={extensions}
        onToggleExtension={toggleExtension}
      />

      <DeepResearch
        isOpen={isDeepResearchOpen}
        onClose={() => setIsDeepResearchOpen(false)}
        onSendToChat={(report) => {
          sendMessage(`Synthesized Research Report:\n\n${report}`);
        }}
      />

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="modal-backdrop" onClick={() => setIsSettingsOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '580px' }}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sliders size={18} style={{ color: '#4E80EE' }} />
                <h2 className="modal-title">Settings & API Configuration</h2>
              </div>
              <button type="button" className="icon-btn-subtle" onClick={() => setIsSettingsOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveSettings}>
              <div className="modal-body">
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                    <Key size={14} style={{ color: '#4E80EE' }} />
                    Google AI Studio API Key
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showApiKey ? 'text' : 'password'}
                      placeholder="AIzaSy..."
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 40px 10px 12px',
                        backgroundColor: 'var(--bg-tertiary)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-md)',
                        outline: 'none',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '13px',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey(!showApiKey)}
                      style={{
                        position: 'absolute',
                        right: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        fontSize: '12px',
                        color: 'var(--text-muted)',
                      }}
                    >
                      {showApiKey ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                    Leave empty to use built-in smart simulation & demo tier. Get free keys at{' '}
                    <a href="https://aistudio.google.com" target="_blank" rel="noreferrer">
                      aistudio.google.com
                    </a>.
                  </span>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '13px', fontWeight: 600 }}>
                    <span>Temperature (Creativity)</span>
                    <span style={{ color: 'var(--gemini-blue)' }}>{tempInput}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1.5"
                    step="0.05"
                    value={tempInput}
                    onChange={(e) => setTempInput(parseFloat(e.target.value))}
                    style={{ width: '100%', accentColor: 'var(--gemini-blue)' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                    Global System Instruction
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Custom instruction applied across general chats..."
                    value={systemPromptInput}
                    onChange={(e) => setSystemPromptInput(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      backgroundColor: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      outline: 'none',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderTop: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Volume2 size={16} />
                    <span style={{ fontSize: '13.5px', fontWeight: 500 }}>Speech Synthesis (Read Aloud)</span>
                  </div>
                  <label className="switch-toggle">
                    <input
                      type="checkbox"
                      checked={speechEnabledInput}
                      onChange={(e) => setSpeechEnabledInput(e.target.checked)}
                    />
                    <span className="slider-toggle" />
                  </label>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setIsSettingsOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
