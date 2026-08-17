import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Sparkles, Zap, Cpu, BrainCircuit, Check } from 'lucide-react';
import { GeminiModelId, GeminiModelInfo } from '../types/gemini';

export const GEMINI_MODELS: GeminiModelInfo[] = [
  {
    id: 'gemini-3.6-flash',
    name: 'Gemini 3.6 Flash',
    badge: 'Fast & Smart',
    tagline: 'Ultra-fast inference, multimodal intelligence & search grounding.',
    contextWindow: '1M tokens',
    strengths: ['Low latency', 'Real-time search', 'Everyday tasks', 'Multimodal'],
    recommendedFor: 'General usage, quick questions, and fast coding help.',
  },
  {
    id: 'gemini-3.5-pro',
    name: 'Gemini 3.5 Pro',
    badge: 'Deep Reasoning',
    tagline: 'Maximum intelligence for complex reasoning, math, and code architecture.',
    contextWindow: '2M tokens',
    strengths: ['Complex logic', 'Deep code analysis', 'Long context documents', 'Math'],
    recommendedFor: 'Complex programming, extensive research, and deep reasoning.',
    isPro: true,
  },
  {
    id: 'gemini-2.5-pro',
    name: 'Gemini 2.5 Pro',
    badge: 'Extended Context',
    tagline: 'High fidelity multimodal reasoning across massive datasets.',
    contextWindow: '2M tokens',
    strengths: ['Audio/Video analysis', 'Large repositories', 'Technical reports'],
    recommendedFor: 'Multi-document synthesis and long audio/video ingestion.',
    isPro: true,
  },
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash',
    badge: 'Balanced',
    tagline: 'Efficient speed and cost for lightweight workflows.',
    contextWindow: '1M tokens',
    strengths: ['High throughput', 'Structured output', 'Summarization'],
    recommendedFor: 'Bulk transformations and rapid prototyping.',
  },
];

interface ModelSelectorProps {
  activeModel: GeminiModelId;
  onSelectModel: (model: GeminiModelId) => void;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  activeModel,
  onSelectModel,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentModelInfo =
    GEMINI_MODELS.find((m) => m.id === activeModel) || GEMINI_MODELS[0];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="model-selector-container" ref={dropdownRef}>
      <button
        type="button"
        className="model-selector-btn"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Select Gemini Model"
      >
        {currentModelInfo.isPro ? (
          <BrainCircuit size={15} className="gemini-gradient-text" />
        ) : (
          <Zap size={15} style={{ color: '#4E80EE' }} />
        )}
        <span>{currentModelInfo.name}</span>
        <span className="model-badge">{currentModelInfo.badge}</span>
        <ChevronDown size={14} style={{ opacity: 0.7 }} />
      </button>

      {isOpen && (
        <div className="model-dropdown">
          <div style={{ padding: '6px 8px 4px', fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
            Available Gemini Models
          </div>
          {GEMINI_MODELS.map((model) => {
            const isSelected = model.id === activeModel;
            return (
              <button
                key={model.id}
                type="button"
                className={`model-option ${isSelected ? 'active' : ''}`}
                onClick={() => {
                  onSelectModel(model.id);
                  setIsOpen(false);
                }}
              >
                <div className="model-option-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {model.isPro ? (
                      <Cpu size={14} style={{ color: '#9B72CB' }} />
                    ) : (
                      <Sparkles size={14} style={{ color: '#4E80EE' }} />
                    )}
                    <span className="model-option-name">{model.name}</span>
                  </div>
                  {isSelected && <Check size={14} style={{ color: '#4E80EE' }} />}
                </div>
                <div className="model-option-desc">{model.tagline}</div>
                <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)', background: 'var(--bg-tertiary)', padding: '1px 5px', borderRadius: '3px' }}>
                    {model.contextWindow}
                  </span>
                  <span style={{ fontSize: '10px', color: 'var(--gemini-blue)', background: 'var(--bg-tertiary)', padding: '1px 5px', borderRadius: '3px' }}>
                    {model.badge}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
