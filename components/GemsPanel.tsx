import React, { useState } from 'react';
import {
  Sparkles,
  Code2,
  Compass,
  PenTool,
  Binary,
  Plus,
  X,
  Check,
  Trash2,
  Search,
} from 'lucide-react';
import { Gem } from '../types';
import { GeminiModelId } from '../types/gemini';

interface GemsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  gems: Gem[];
  activeGem: Gem | null;
  onSelectGem: (gem: Gem) => void;
  onCreateGem: (gem: Omit<Gem, 'id'>) => void;
  onDeleteGem: (id: string) => void;
}

export const GemsPanel: React.FC<GemsPanelProps> = ({
  isOpen,
  onClose,
  gems,
  activeGem,
  onSelectGem,
  onCreateGem,
  onDeleteGem,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isCreating, setIsCreating] = useState(false);

  // New Gem Form State
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPrompt, setNewPrompt] = useState('');
  const [newModel, setNewModel] = useState<GeminiModelId>('gemini-3.6-flash');
  const [newTags, setNewTags] = useState('');

  if (!isOpen) return null;

  const categories = ['all', 'coding', 'research', 'writing', 'productivity', 'custom'];

  const filteredGems = gems.filter((g) => {
    const matchesCategory =
      selectedCategory === 'all' || g.category === selectedCategory;
    const matchesSearch =
      g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const getGemIcon = (iconName: string) => {
    switch (iconName) {
      case 'Code2':
        return <Code2 size={20} />;
      case 'Compass':
        return <Compass size={20} />;
      case 'PenTool':
        return <PenTool size={20} />;
      case 'Binary':
        return <Binary size={20} />;
      case 'Sparkles':
      default:
        return <Sparkles size={20} />;
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPrompt.trim()) return;

    onCreateGem({
      name: newName.trim(),
      description: newDesc.trim() || 'Custom Gemini Persona',
      icon: 'Sparkles',
      category: 'custom',
      systemInstruction: newPrompt.trim(),
      defaultModel: newModel,
      tags: newTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    });

    setNewName('');
    setNewDesc('');
    setNewPrompt('');
    setNewTags('');
    setIsCreating(false);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div className="brand-icon" style={{ width: '24px', height: '24px' }}>
              <Sparkles size={14} />
            </div>
            <h2 className="modal-title">Gemini Gems Gallery</h2>
          </div>
          <button type="button" className="icon-btn-subtle" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {isCreating ? (
            <form onSubmit={handleCreateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ fontSize: '15px', fontWeight: 600 }}>Create New Custom Gem</div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  Gem Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. UX Copy Critic, Python Algo Master"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  required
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

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  Short Description
                </label>
                <input
                  type="text"
                  placeholder="Brief description of what this persona specializes in"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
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

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  System Instructions (Prompt)
                </label>
                <textarea
                  placeholder="Define behavior, personality, output style, and strict guidelines for this Gem..."
                  rows={5}
                  value={newPrompt}
                  onChange={(e) => setNewPrompt(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    backgroundColor: 'var(--bg-tertiary)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    outline: 'none',
                    resize: 'vertical',
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                    Preferred Model
                  </label>
                  <select
                    value={newModel}
                    onChange={(e) => setNewModel(e.target.value as GeminiModelId)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      backgroundColor: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      outline: 'none',
                    }}
                  >
                    <option value="gemini-3.6-flash">Gemini 3.6 Flash (Fast)</option>
                    <option value="gemini-3.5-pro">Gemini 3.5 Pro (Deep Reasoning)</option>
                    <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                    Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Design, Code, UI"
                    value={newTags}
                    onChange={(e) => setNewTags(e.target.value)}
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
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setIsCreating(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Gem
                </button>
              </div>
            </form>
          ) : (
            <>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <div className="sidebar-search-box" style={{ flex: 1, margin: 0 }}>
                  <Search size={14} className="sidebar-search-icon" />
                  <input
                    type="text"
                    placeholder="Search Gems by name, capability or tag..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setIsCreating(true)}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  <Plus size={15} />
                  <span>New Gem</span>
                </button>
              </div>

              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`nav-tab-item ${selectedCategory === cat ? 'active' : ''}`}
                    style={{ textTransform: 'capitalize', padding: '4px 12px', fontSize: '12.5px' }}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="gems-grid">
                {filteredGems.map((gem) => {
                  const isSelected = activeGem?.id === gem.id;
                  return (
                    <div
                      key={gem.id}
                      className={`gem-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => {
                        onSelectGem(gem);
                        onClose();
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div className="gem-card-icon">{getGemIcon(gem.icon)}</div>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          {isSelected && (
                            <span style={{ fontSize: '11px', color: '#9B72CB', display: 'flex', alignItems: 'center', gap: '2px', fontWeight: 600 }}>
                              <Check size={13} /> Active
                            </span>
                          )}
                          {!gem.isBuiltIn && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteGem(gem.id);
                              }}
                              className="icon-btn-subtle"
                              title="Delete Gem"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      </div>

                      <div style={{ fontWeight: 600, fontSize: '14.5px', color: 'var(--text-primary)' }}>
                        {gem.name}
                      </div>

                      <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                        {gem.description}
                      </div>

                      <div className="gem-tags-row">
                        {gem.tags.map((tag) => (
                          <span key={tag} className="gem-tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
