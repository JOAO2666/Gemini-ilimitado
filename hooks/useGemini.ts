import { useState, useEffect, useRef, useCallback } from 'react';
import { ChatMessage, ChatSession, FileAttachment, Gem, AppSettings } from '../types';
import { GeminiModelId } from '../types/gemini';
import { streamGeminiChat } from '../api/gemini';
import { storage } from '../lib/storage';

export function useGemini(
  settings: AppSettings,
  activeGem: Gem | null,
  onSessionChange?: (sessions: ChatSession[]) => void
) {
  const [sessions, setSessions] = useState<ChatSession[]>(() => storage.getSessions());
  const [activeSessionId, setActiveSessionId] = useState<string | null>(() => storage.getActiveSessionId());
  const [isStreaming, setIsStreaming] = useState(false);
  const [activeModel, setActiveModel] = useState<GeminiModelId>(settings.activeModel || 'gemini-3.6-flash');
  const [searchGroundingEnabled, setSearchGroundingEnabled] = useState(settings.searchGroundingDefault);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Initialize or get current active session
  const currentSession = sessions.find((s) => s.id === activeSessionId) || null;

  // Save sessions on change
  useEffect(() => {
    storage.saveSessions(sessions);
    if (onSessionChange) onSessionChange(sessions);
  }, [sessions, onSessionChange]);

  useEffect(() => {
    storage.setActiveSessionId(activeSessionId);
  }, [activeSessionId]);

  // Sync activeModel with gem if gem changes
  useEffect(() => {
    if (activeGem?.defaultModel) {
      setActiveModel(activeGem.defaultModel);
    }
  }, [activeGem]);

  const createNewSession = useCallback((): ChatSession => {
    const newSession: ChatSession = {
      id: `session_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      title: 'New Conversation',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: [],
      model: activeModel,
      gemId: activeGem?.id,
      searchGroundingEnabled,
    };

    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    return newSession;
  }, [activeModel, activeGem, searchGroundingEnabled]);

  const deleteSession = useCallback((sessionId: string) => {
    setSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== sessionId);
      if (sessionId === activeSessionId) {
        const nextActive = filtered[0]?.id || null;
        setActiveSessionId(nextActive);
      }
      return filtered;
    });
  }, [activeSessionId]);

  const stopStreaming = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  const sendMessage = useCallback(
    async (text: string, attachments: FileAttachment[] = []) => {
      if ((!text.trim() && attachments.length === 0) || isStreaming) return;

      let session = currentSession;
      if (!session) {
        session = createNewSession();
      }

      const userMessageId = `msg_u_${Date.now()}`;
      const assistantMessageId = `msg_m_${Date.now()}`;

      const userMsg: ChatMessage = {
        id: userMessageId,
        role: 'user',
        text: text.trim(),
        timestamp: Date.now(),
        attachments: attachments.length > 0 ? attachments : undefined,
      };

      const assistantMsg: ChatMessage = {
        id: assistantMessageId,
        role: 'model',
        text: '',
        timestamp: Date.now(),
        isStreaming: true,
        modelUsed: activeModel,
        gemUsed: activeGem?.name,
      };

      // Set conversation title if it's the first message
      const isFirstMessage = session.messages.length === 0;
      const updatedTitle = isFirstMessage
        ? text.slice(0, 32) + (text.length > 32 ? '...' : '')
        : session.title;

      // Update state with user message and placeholder assistant message
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id === session!.id) {
            return {
              ...s,
              title: updatedTitle,
              updatedAt: Date.now(),
              messages: [...s.messages, userMsg, assistantMsg],
            };
          }
          return s;
        })
      );

      setIsStreaming(true);
      abortControllerRef.current = new AbortController();

      try {
        let accumulatedText = '';
        let accumulatedThinking = '';

        await streamGeminiChat({
          apiKey: settings.apiKey,
          model: activeModel,
          prompt: text,
          systemInstruction: activeGem?.systemInstruction || settings.customSystemPrompt,
          attachments,
          enableSearchGrounding: searchGroundingEnabled,
          temperature: settings.temperature,
          thinkingBudget: settings.thinkingBudget,
          signal: abortControllerRef.current.signal,
          onThinking: (thought) => {
            accumulatedThinking = thought;
            setSessions((prev) =>
              prev.map((s) => {
                if (s.id === session!.id) {
                  return {
                    ...s,
                    messages: s.messages.map((m) =>
                      m.id === assistantMessageId
                        ? { ...m, thinkingContent: accumulatedThinking }
                        : m
                    ),
                  };
                }
                return s;
              })
            );
          },
          onChunk: (chunk) => {
            accumulatedText += chunk;
            setSessions((prev) =>
              prev.map((s) => {
                if (s.id === session!.id) {
                  return {
                    ...s,
                    messages: s.messages.map((m) =>
                      m.id === assistantMessageId
                        ? { ...m, text: accumulatedText }
                        : m
                    ),
                  };
                }
                return s;
              })
            );
          },
          onGrounding: (metadata) => {
            setSessions((prev) =>
              prev.map((s) => {
                if (s.id === session!.id) {
                  return {
                    ...s,
                    messages: s.messages.map((m) =>
                      m.id === assistantMessageId
                        ? { ...m, searchGrounding: metadata }
                        : m
                    ),
                  };
                }
                return s;
              })
            );
          },
        });

        // Mark streaming finished
        setSessions((prev) =>
          prev.map((s) => {
            if (s.id === session!.id) {
              return {
                ...s,
                messages: s.messages.map((m) =>
                  m.id === assistantMessageId
                    ? { ...m, isStreaming: false }
                    : m
                ),
              };
            }
            return s;
          })
        );
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          console.error('Chat error:', error);
          setSessions((prev) =>
            prev.map((s) => {
              if (s.id === session!.id) {
                return {
                  ...s,
                  messages: s.messages.map((m) =>
                    m.id === assistantMessageId
                      ? {
                          ...m,
                          isStreaming: false,
                          error: error.message || 'Erro ao conectar ao Gemini',
                        }
                      : m
                  ),
                };
              }
              return s;
            })
          );
        }
      } finally {
        setIsStreaming(false);
        abortControllerRef.current = null;
      }
    },
    [
      currentSession,
      isStreaming,
      activeModel,
      activeGem,
      searchGroundingEnabled,
      settings,
      createNewSession,
    ]
  );

  return {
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
  };
}
