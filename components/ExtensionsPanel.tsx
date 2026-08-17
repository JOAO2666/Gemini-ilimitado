import React from 'react';
import {
  X,
  Mail,
  Video,
  MapPin,
  Terminal,
  Blocks,
} from 'lucide-react';
import { Extension } from '../types';

interface ExtensionsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  extensions: Extension[];
  onToggleExtension: (id: string) => void;
}

export const ExtensionsPanel: React.FC<ExtensionsPanelProps> = ({
  isOpen,
  onClose,
  extensions,
  onToggleExtension,
}) => {
  if (!isOpen) return null;

  const getExtensionIcon = (iconName: string) => {
    switch (iconName) {
      case 'Mail':
        return <Mail size={22} style={{ color: '#4E80EE' }} />;
      case 'Video':
        return <Video size={22} style={{ color: '#D96570' }} />;
      case 'MapPin':
        return <MapPin size={22} style={{ color: '#34A853' }} />;
      case 'Terminal':
      default:
        return <Terminal size={22} style={{ color: '#9B72CB' }} />;
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div className="brand-icon" style={{ width: '24px', height: '24px' }}>
              <Blocks size={14} />
            </div>
            <h2 className="modal-title">Google Gemini Extensions</h2>
          </div>
          <button type="button" className="icon-btn-subtle" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div style={{ fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            Connect Gemini with your favorite Google apps and development tools to retrieve real-time data and perform automated actions directly from your conversations.
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {extensions.map((ext) => (
              <div key={ext.id} className="extension-card">
                <div className="extension-left">
                  <div className="extension-icon">{getExtensionIcon(ext.icon)}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: 600, fontSize: '14.5px', color: 'var(--text-primary)' }}>
                        {ext.name}
                      </span>
                      {ext.badge && (
                        <span
                          style={{
                            fontSize: '10px',
                            fontWeight: 600,
                            padding: '1px 6px',
                            borderRadius: '4px',
                            backgroundColor: 'var(--bg-hover)',
                            color: 'var(--gemini-blue)',
                          }}
                        >
                          {ext.badge}
                        </span>
                      )}
                    </div>
                    <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
                      {ext.description}
                    </span>
                    <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                      {ext.capabilities.map((cap) => (
                        <span
                          key={cap}
                          style={{
                            fontSize: '10.5px',
                            backgroundColor: 'var(--bg-hover)',
                            color: 'var(--text-secondary)',
                            padding: '2px 6px',
                            borderRadius: '4px',
                          }}
                        >
                          {cap}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <label className="switch-toggle" title={`Toggle ${ext.name}`}>
                  <input
                    type="checkbox"
                    checked={ext.enabled}
                    onChange={() => onToggleExtension(ext.id)}
                  />
                  <span className="slider-toggle" />
                </label>
              </div>
            ))}
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
