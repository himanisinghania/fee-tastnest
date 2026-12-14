import { useState } from 'react';
import { Check, FolderKanban, Plus, Trash2, X } from 'lucide-react';

export default function WorkspaceExplorer({
  spaces,
  boards,
  activeSpaceId,
  onSelectSpace,
  onAddSpace,
  onDeleteSpace,
}) {
  const [adding, setAdding] = useState(false);
  const [nameInput, setNameInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    onAddSpace(nameInput);
    setNameInput('');
    setAdding(false);
  };

  return (
    <div className="spaces-section">
      <div className="spaces-header">
        <span className="workspace-label">ACTIVE SPACE</span>
        <button
          type="button"
          className="spaces-add-btn"
          onClick={() => {
            setAdding((prev) => !prev);
            setNameInput('');
          }}
        >
          <Plus size={13} />
          <span>Add</span>
        </button>
      </div>

      {adding && (
        <form className="explorer-inline-form" onSubmit={handleSubmit}>
          <input
            autoFocus
            type="text"
            placeholder="Home, Office, Trip..."
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setAdding(false);
            }}
          />
          <button type="submit" className="explorer-save-btn" aria-label="Save workspace">
            <Check size={13} />
          </button>
          <button
            type="button"
            className="explorer-cancel-btn"
            onClick={() => setAdding(false)}
            aria-label="Cancel"
          >
            <X size={13} />
          </button>
        </form>
      )}

      <div className="spaces-list">
        {spaces.map((space) => {
          const cols = boards[space.id] || [];
          const taskCount = cols.reduce((sum, col) => sum + (col.cards?.length || 0), 0);
          const isActive = space.id === activeSpaceId;

          return (
            <div key={space.id} className={`space-card ${isActive ? 'active' : ''}`}>
              <button
                type="button"
                className="space-card-btn"
                onClick={() => onSelectSpace(space.id)}
              >
                <div className="space-icon">
                  <FolderKanban size={16} />
                </div>
                <div className="space-card-text">
                  <b>{space.name}</b>
                  <small>
                    {cols.length} columns • {taskCount} tasks
                  </small>
                </div>
              </button>

              {spaces.length > 1 && (
                <button
                  type="button"
                  className="space-delete-btn"
                  title={`Delete ${space.name}`}
                  aria-label={`Delete ${space.name}`}
                  onClick={() => onDeleteSpace(space.id)}
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
