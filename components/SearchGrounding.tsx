import React from 'react';
import { Globe, ExternalLink, Search, ShieldCheck } from 'lucide-react';
import { SearchGroundingMetadata } from '../types/gemini';

interface SearchGroundingToggleProps {
  enabled: boolean;
  onToggle: () => void;
}

export const SearchGroundingToggle: React.FC<SearchGroundingToggleProps> = ({
  enabled,
  onToggle,
}) => {
  return (
    <button
      type="button"
      className={`grounding-toggle-btn ${enabled ? 'active' : ''}`}
      onClick={onToggle}
      title={
        enabled
          ? 'Google Search Grounding is ON (Real-time web citations enabled)'
          : 'Google Search Grounding is OFF'
      }
    >
      <Globe size={14} />
      <span>Web Grounding</span>
      <span
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor: enabled ? '#34a853' : 'var(--text-muted)',
        }}
      />
    </button>
  );
};

interface SearchGroundingDisplayProps {
  metadata?: SearchGroundingMetadata;
}

export const SearchGroundingDisplay: React.FC<SearchGroundingDisplayProps> = ({
  metadata,
}) => {
  if (!metadata || (!metadata.searchChunks?.length && !metadata.webSearchQueries?.length)) {
    return null;
  }

  return (
    <div className="grounding-sources-container">
      <div className="grounding-title">
        <ShieldCheck size={14} />
        <span>Google Search Grounding Citations</span>
      </div>

      {metadata.webSearchQueries && metadata.webSearchQueries.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', color: 'var(--text-muted)' }}>
          <Search size={12} />
          <span>Queries:</span>
          {metadata.webSearchQueries.slice(0, 2).map((q, idx) => (
            <span
              key={idx}
              style={{
                background: 'var(--bg-tertiary)',
                padding: '2px 6px',
                borderRadius: '4px',
                color: 'var(--text-secondary)',
              }}
            >
              "{q}"
            </span>
          ))}
        </div>
      )}

      {metadata.searchChunks && metadata.searchChunks.length > 0 && (
        <div className="grounding-chips-grid">
          {metadata.searchChunks.map((chunk, index) => {
            let hostname = '';
            try {
              hostname = new URL(chunk.url).hostname.replace('www.', '');
            } catch {
              hostname = 'source.web';
            }

            return (
              <a
                key={index}
                href={chunk.url}
                target="_blank"
                rel="noopener noreferrer"
                className="source-chip"
                title={chunk.snippet || chunk.title}
              >
                <Globe size={11} style={{ color: '#4E80EE' }} />
                <span style={{ fontWeight: 500 }}>{chunk.title.slice(0, 28)}...</span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>({hostname})</span>
                <ExternalLink size={10} style={{ opacity: 0.6 }} />
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
};
