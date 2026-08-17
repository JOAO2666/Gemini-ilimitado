import { useState, useEffect, useCallback } from 'react';
import { Gem } from '../types';
import { storage, DEFAULT_GEMS } from '../lib/storage';

export function useGems() {
  const [gems, setGems] = useState<Gem[]>(() => storage.getGems());
  const [activeGem, setActiveGem] = useState<Gem | null>(() => {
    const list = storage.getGems();
    return list.find((g) => g.id === 'gem-general') || list[0] || null;
  });

  useEffect(() => {
    storage.saveGems(gems);
  }, [gems]);

  const selectGem = useCallback((gem: Gem | null) => {
    setActiveGem(gem);
  }, []);

  const createGem = useCallback((newGem: Omit<Gem, 'id'>) => {
    const gem: Gem = {
      ...newGem,
      id: `gem_custom_${Date.now()}`,
      category: 'custom',
      isBuiltIn: false,
    };
    setGems((prev) => [...prev, gem]);
    setActiveGem(gem);
    return gem;
  }, []);

  const updateGem = useCallback((id: string, updates: Partial<Gem>) => {
    setGems((prev) =>
      prev.map((g) => {
        if (g.id === id) {
          const updated = { ...g, ...updates };
          return updated;
        }
        return g;
      })
    );
  }, []);

  const deleteGem = useCallback((id: string) => {
    setGems((prev) => {
      const filtered = prev.filter((g) => g.id !== id);
      return filtered;
    });
    setActiveGem((curr) => (curr?.id === id ? DEFAULT_GEMS[0] : curr));
  }, []);

  const resetToDefaultGems = useCallback(() => {
    setGems(DEFAULT_GEMS);
    setActiveGem(DEFAULT_GEMS[0]);
  }, []);

  return {
    gems,
    activeGem,
    selectGem,
    createGem,
    updateGem,
    deleteGem,
    resetToDefaultGems,
  };
}
