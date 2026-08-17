import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  Square,
  Copy,
  Check,
  Volume2,
  VolumeX,
  ChevronDown,
  ChevronUp,
  Brain,
  Code2,
  FileCode,
  Compass,
  PenTool,
  Mic,
  MicOff,
} from 'lucide-react';
import { ChatMessage, FileAttachment, Gem, AppSettings } from '../types';
import { GeminiModelId } from '../types/gemini';
import { SearchGroundingDisplay, SearchGroundingToggle } from './SearchGrounding';
import { FileUpload, FileUploadTrigger } from './FileUpload';

interface ChatPanelProps {
  messages: ChatMessage[];
  isStreaming: boolean;
  activeModel: GeminiModelId;
  activeGem: Gem | null;
  searchGroundingEnabled: boolean;
  settings: AppSettings;
  onSendMessage: (text: string, attachments: FileAttachment[]) => void;
  onStopStreaming: () => void;
  onToggleSearchGrounding: () => void;
  onOpenGems: () => void;
  onOpenDeepResearch: () => void;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  messages,
  isStreaming,
  activeModel,
  activeGem,
  searchGroundingEnabled,
  settings,
  onSendMessage,
  onStopStreaming,
  onToggleSearchGrounding,
  onOpenGems,
  onOpenDeepResearch,
}) => {
  const [inputText, setInputText] = useState('');
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedThinking, setExpandedThinking] = useState<Record<string, boolean>>({});
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Auto-scroll to bottom on messages change
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  // Adjust textarea height automatically
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [inputText]);

  // Handle Speech Recognition
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'pt-BR'; // default or match browser

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };

      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert('Speech Recognition is not supported in this browser environment.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleSend = () => {
    if ((!inputText.trim() && attachments.length === 0) || isStreaming) return;
    onSendMessage(inputText, attachments);
    setInputText('');
    setAttachments([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleSpeak = (text: string, id: string) => {
    if (!window.speechSynthesis) return;

    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onend = () => setSpeakingId(null);
      utterance.onerror = () => setSpeakingId(null);
      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleThinking = (id: string) => {
    setExpandedThinking((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const promptSuggestions = [
    {
      title: 'Analyze & Refactor Code',
      desc: 'Optimize clean architecture, types, and performance',
      icon: <Code2 size={16} className="prompt-card-icon" />,
      action: () => setInputText('Como refatorar este código com padrões de alta performance em TypeScript e React?'),
    },
    {
      title: 'Deep Research Topic',
      desc: 'Conduct multi-source literature review and synthesis',
      icon: <Compass size={16} className="prompt-card-icon" />,
      action: onOpenDeepResearch,
    },
    {
      title: 'Creative Writing & Copy',
      desc: 'Generate high-impact conversion landing copy',
      icon: <PenTool size={16} className="prompt-card-icon" />,
      action: () => setInputText('Escreva um texto persuasivo para uma landing page de um aplicativo desktop moderno com IA.'),
    },
    {
      title: 'Explore AI Gems',
      desc: 'Switch personas for mathematics, coding and research',
      icon: <Sparkles size={16} className="prompt-card-icon" />,
      action: onOpenGems,
    },
  ];

  return (
    <div className="chat-viewport">
      <div className="chat-container">
        {messages.length === 0 ? (
          <div className="empty-chat-hero">
            <div className="hero-sparkle">
              <Sparkles size={32} />
            </div>
            <h1 className="hero-title">
              <span className="gemini-gradient-text">Google Gemini</span> Desktop
            </h1>
            <p className="hero-subtitle">
              {activeGem
                ? `Using ${activeGem.name} — ${activeGem.description}`
                : `Powered by ${activeModel}. Fast inference, deep reasoning, search grounding & multimodal analysis.`}
            </p>

            <div className="prompt-suggestions-grid">
              {promptSuggestions.map((item, idx) => (
                <div key={idx} className="prompt-card" onClick={item.action}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {item.icon}
                    <span className="prompt-card-title">{item.title}</span>
                  </div>
                  <span className="prompt-card-desc">{item.desc}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div key={msg.id} className={`message-row ${isUser ? 'user' : 'model'}`}>
                <div className={`message-avatar ${isUser ? 'user' : 'model'}`}>
                  {isUser ? 'U' : <Sparkles size={16} />}
                </div>

                <div className="message-body">
                  {/* Multimodal Attachments */}
                  {msg.attachments && msg.attachments.length > 0 && (
                    <div className="attachments-preview-row">
                      {msg.attachments.map((att) => (
                        <div key={att.id} className="attachment-chip">
                          {att.previewUrl ? (
                            <img
                              src={att.previewUrl}
                              alt={att.name}
                              className="attachment-thumbnail"
                              style={{ width: '48px', height: '48px', borderRadius: '6px' }}
                            />
                          ) : (
                            <FileCode size={20} />
                          )}
                          <span style={{ fontSize: '12px' }}>{att.name}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Thinking Process Expandable Box */}
                  {!isUser && msg.thinkingContent && (
                    <div className="thinking-box">
                      <div className="thinking-header" onClick={() => toggleThinking(msg.id)}>
                        <Brain size={14} />
                        <span>Thinking Process</span>
                        {expandedThinking[msg.id] ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </div>
                      {expandedThinking[msg.id] && (
                        <div className="thinking-content">{msg.thinkingContent}</div>
                      )}
                    </div>
                  )}

                  {/* Message Bubble Content */}
                  <div className="message-bubble">
                    <RenderMarkdownContent
                      content={msg.text}
                      onCopyCode={(code) => copyToClipboard(code, `code_${msg.id}`)}
                    />
                    {msg.isStreaming && <span className="gemini-pulse-dot" />}
                  </div>

                  {/* Grounding Sources */}
                  {!isUser && msg.searchGrounding && (
                    <SearchGroundingDisplay metadata={msg.searchGrounding} />
                  )}

                  {/* Action Bar */}
                  {!isUser && !msg.isStreaming && msg.text && (
                    <div className="message-actions">
                      <button
                        type="button"
                        className="icon-btn-subtle"
                        title="Copy message"
                        onClick={() => copyToClipboard(msg.text, msg.id)}
                      >
                        {copiedId === msg.id ? (
                          <Check size={14} style={{ color: '#34A853' }} />
                        ) : (
                          <Copy size={14} />
                        )}
                      </button>

                      {settings.speechEnabled && (
                        <button
                          type="button"
                          className="icon-btn-subtle"
                          title="Read aloud"
                          onClick={() => toggleSpeak(msg.text, msg.id)}
                        >
                          {speakingId === msg.id ? (
                            <VolumeX size={14} style={{ color: '#D96570' }} />
                          ) : (
                            <Volume2 size={14} />
                          )}
                        </button>
                      )}

                      {msg.modelUsed && (
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: 'auto' }}>
                          {msg.modelUsed}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={chatBottomRef} />
      </div>

      {/* Floating Chat Input Area */}
      <div className="chat-input-wrapper">
        <div className="chat-input-card">
          <FileUpload
            attachments={attachments}
            onAddAttachments={(newFiles) => setAttachments((prev) => [...prev, ...newFiles])}
            onRemoveAttachment={(id) => setAttachments((prev) => prev.filter((a) => a.id !== id))}
          />

          <textarea
            ref={textareaRef}
            className="chat-textarea"
            placeholder={
              activeGem
                ? `Ask ${activeGem.name}...`
                : 'Ask Gemini anything, paste code, or drop files...'
            }
            rows={1}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
          />

          <div className="input-controls-row">
            <div className="input-controls-left">
              <FileUploadTrigger
                onClick={() => {
                  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
                  input?.click();
                }}
              />

              <SearchGroundingToggle
                enabled={searchGroundingEnabled}
                onToggle={onToggleSearchGrounding}
              />

              <button
                type="button"
                className={`btn-icon-input ${isListening ? 'active' : ''}`}
                onClick={toggleVoiceInput}
                title="Voice Input (Microphone)"
                style={{ color: isListening ? '#D96570' : undefined }}
              >
                {isListening ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
            </div>

            <div className="input-controls-right">
              {isStreaming ? (
                <button
                  type="button"
                  className="btn-stop-streaming"
                  onClick={onStopStreaming}
                  title="Stop generating"
                >
                  <Square size={16} fill="currentColor" />
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-send-message"
                  onClick={handleSend}
                  disabled={!inputText.trim() && attachments.length === 0}
                  title="Send message (Enter)"
                >
                  <Send size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Lightweight & robust Markdown parser for Gemini text
 */
function RenderMarkdownContent({
  content,
  onCopyCode,
}: {
  content: string;
  onCopyCode: (code: string) => void;
}) {
  if (!content) return null;

  // Split text by triple backticks for code blocks
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="markdown-content">
      {parts.map((part, index) => {
        if (part.startsWith('```') && part.endsWith('```')) {
          const firstLineEnd = part.indexOf('\n');
          const lang = part.slice(3, firstLineEnd).trim() || 'code';
          const codeBody = part.slice(firstLineEnd + 1, -3);

          return (
            <div key={index} style={{ margin: '10px 0' }}>
              <div className="code-header">
                <span style={{ fontWeight: 600, textTransform: 'uppercase', fontSize: '11px' }}>
                  {lang}
                </span>
                <button
                  type="button"
                  className="btn-copy-code"
                  onClick={() => onCopyCode(codeBody)}
                >
                  <Copy size={12} />
                  <span>Copy</span>
                </button>
              </div>
              <pre style={{ marginTop: 0, borderTopLeftRadius: 0, borderTopRightRadius: 0 }}>
                <code>{codeBody}</code>
              </pre>
            </div>
          );
        }

        // Render regular markdown formatting
        return (
          <div
            key={index}
            dangerouslySetInnerHTML={{
              __html: formatMarkdownHtml(part),
            }}
          />
        );
      })}
    </div>
  );
}

function formatMarkdownHtml(text: string): string {
  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Headings
  html = html.replace(/^### (.*$)/gim, '<h3 style="margin: 12px 0 6px; font-size: 15px; font-weight: 600;">$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2 style="margin: 14px 0 8px; font-size: 17px; font-weight: 600;">$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1 style="margin: 16px 0 10px; font-size: 19px; font-weight: 700;">$1</h1>');

  // Bold & Italic
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');

  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

  // Blockquotes
  html = html.replace(/^\> (.*$)/gim, '<blockquote>$1</blockquote>');

  // Unordered list items
  html = html.replace(/^\- (.*$)/gim, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>)/gim, '<ul style="margin: 6px 0 6px 18px;">$1</ul>');

  // Newlines
  html = html.replace(/\n\n/g, '<br/><br/>').replace(/\n/g, '<br/>');

  return html;
}
