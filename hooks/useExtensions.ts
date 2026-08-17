import { useState, useEffect, useCallback } from 'react';
import { Extension } from '../types';
import { storage, DEFAULT_EXTENSIONS } from '../lib/storage';

export function useExtensions() {
  const [extensions, setExtensions] = useState<Extension[]>(() => storage.getExtensions());

  useEffect(() => {
    storage.saveExtensions(extensions);
  }, [extensions]);

  const toggleExtension = useCallback((id: string) => {
    setExtensions((prev) =>
      prev.map((ext) => (ext.id === id ? { ...ext, enabled: !ext.enabled } : ext))
    );
  }, []);

  const resetExtensions = useCallback(() => {
    setExtensions(DEFAULT_EXTENSIONS);
  }, []);

  const executeExtensionMock = useCallback(
    async (
      extensionId: string,
      action: string,
      query: string
    ): Promise<{ success: boolean; result: string }> => {
      await new Promise((r) => setTimeout(r, 600));

      switch (extensionId) {
        case 'ext-workspace':
          return {
            success: true,
            result: `[Google Workspace] Found 2 related documents in Google Drive for "${query}". Summarized relevant sections for chat.`,
          };
        case 'ext-youtube':
          return {
            success: true,
            result: `[YouTube Insights] Retrieved transcript for video query "${query}". Extracted 4 key moments and timestamps.`,
          };
        case 'ext-maps':
          return {
            success: true,
            result: `[Google Maps] Located coordinates and top 3 rated places for "${query}" with live operating hours and traffic info.`,
          };
        case 'ext-python':
          return {
            success: true,
            result: `[Python Runner] Executed snippet in sandbox environment: Output result = 42. No runtime exceptions.`,
          };
        default:
          return {
            success: true,
            result: `[Extension Action] Processed ${action} for ${query}.`,
          };
      }
    },
    []
  );

  return {
    extensions,
    toggleExtension,
    resetExtensions,
    executeExtensionMock,
  };
}
