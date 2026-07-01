import { useEffect, useState, useCallback } from 'react';
import type { Prompt } from '../types/Prompt';
import { fetchPrompts, createPrompt, updatePrompt, deletePrompt } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSort, faSortUp, faSortDown, faPlus, faRobot } from '@fortawesome/free-solid-svg-icons';

type SortField = 'id' | 'titolo' | 'createdAt' | 'updatedAt';

export default function PromptsPage() {
  const navigate = useNavigate();
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortField, setSortField] = useState<SortField>('id');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Prompt | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Prompt | null>(null);
  const [formTitolo, setFormTitolo] = useState('');
  const [formDescrizione, setFormDescrizione] = useState('');
  const [saving, setSaving] = useState(false);
  const [showAllDesc, setShowAllDesc] = useState<number | null>(null);

  const loadPrompts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPrompts(sortField, sortOrder);
      setPrompts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore');
    } finally {
      setLoading(false);
    }
  }, [sortField, sortOrder]);

  useEffect(() => {
    loadPrompts();
  }, [loadPrompts]);

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  }

  function sortIcon(field: SortField) {
    if (sortField !== field) return faSort;
    return sortOrder === 'asc' ? faSortUp : faSortDown;
  }

  function truncate(text: string, max = 100) {
    if (text.length <= max) return text;
    return text.slice(0, max) + '...';
  }

  function openCreate() {
    setEditTarget(null);
    setFormTitolo('');
    setFormDescrizione('');
    setFormOpen(true);
  }

  function openEdit(p: Prompt) {
    setEditTarget(p);
    setFormTitolo(p.titolo);
    setFormDescrizione(p.descrizione);
    setFormOpen(true);
  }

  async function handleFormSubmit() {
    setSaving(true);
    try {
      if (editTarget) {
        await updatePrompt(editTarget.id, { titolo: formTitolo, descrizione: formDescrizione });
      } else {
        await createPrompt({ titolo: formTitolo, descrizione: formDescrizione });
      }
      setFormOpen(false);
      await loadPrompts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore durante il salvataggio');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    try {
      await deletePrompt(deleteTarget.id);
      setDeleteTarget(null);
      await loadPrompts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Errore durante l'eliminazione");
    }
  }

  if (loading) return <p>Caricamento in corso...</p>;

  return (
    <div className="main-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
        <h1>I miei Prompt</h1>
        <button className="btn-primary" onClick={openCreate}>
          <FontAwesomeIcon icon={faPlus} /> Nuovo Prompt
        </button>
      </div>

      {error && <p style={{ color: 'red', margin: '8px 0' }}>{error}</p>}

      <table border={1} cellPadding={8} style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead>
          <tr>
            <th className="sortable-header" onClick={() => toggleSort('id')}>
              ID <FontAwesomeIcon icon={sortIcon('id')} />
            </th>
            <th className="sortable-header" onClick={() => toggleSort('titolo')}>
              Titolo <FontAwesomeIcon icon={sortIcon('titolo')} />
            </th>
            <th>Descrizione</th>
            <th className="sortable-header" onClick={() => toggleSort('createdAt')}>
              Creato il <FontAwesomeIcon icon={sortIcon('createdAt')} />
            </th>
            <th className="sortable-header" onClick={() => toggleSort('updatedAt')}>
              Modificato il <FontAwesomeIcon icon={sortIcon('updatedAt')} />
            </th>
            <th>Azioni</th>
          </tr>
        </thead>
        <tbody>
          {prompts.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.titolo}</td>
              <td>
                {showAllDesc === p.id ? p.descrizione : truncate(p.descrizione)}
                {p.descrizione.length > 100 && (
                  <button
                    className="btn btn-sm"
                    style={{ marginLeft: 8 }}
                    onClick={() => setShowAllDesc(showAllDesc === p.id ? null : p.id)}
                  >
                    {showAllDesc === p.id ? 'Mostra meno' : 'Mostra tutto'}
                  </button>
                )}
              </td>
              <td>{new Date(p.createdAt).toLocaleString('it-IT')}</td>
              <td>{new Date(p.updatedAt).toLocaleString('it-IT')}</td>
              <td style={{ display: 'flex', gap: 4 }}>
                <button className="btn btn-sm" onClick={() => navigate(`/chat/${p.id}`)}>
                  <FontAwesomeIcon icon={faRobot} /> Chat
                </button>
                <button className="btn btn-sm" onClick={() => openEdit(p)}>Modifica</button>
                <button className="btn btn-sm btn-danger" onClick={() => setDeleteTarget(p)}>Elimina</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {formOpen && (
        <div className="modal-overlay" onClick={() => setFormOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 500 }}>
            <h2>{editTarget ? 'Modifica Prompt' : 'Nuovo Prompt'}</h2>
            <div className="form-field">
              <label>Titolo</label>
              <input value={formTitolo} onChange={(e) => setFormTitolo(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Descrizione</label>
              <textarea
                value={formDescrizione}
                onChange={(e) => setFormDescrizione(e.target.value)}
                rows={6}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid var(--border)',
                  borderRadius: 6,
                  fontSize: 15,
                  background: 'var(--bg)',
                  color: 'var(--text-h)',
                  outline: 'none',
                  resize: 'vertical',
                  fontFamily: 'inherit',
                  boxSizing: 'border-box',
                }}
              />
            </div>
            <div className="modal-actions">
              <button className="btn" onClick={() => setFormOpen(false)}>Annulla</button>
              <button className="btn" onClick={handleFormSubmit} disabled={saving}>
                {saving ? 'Salvataggio...' : 'Salva'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Conferma Eliminazione</h2>
            <p style={{ color: 'var(--text)', margin: 0 }}>
              Sei sicuro di voler eliminare il prompt <strong>{deleteTarget.titolo}</strong>?
            </p>
            <div className="modal-actions">
              <button className="btn" onClick={() => setDeleteTarget(null)}>Annulla</button>
              <button className="btn btn-danger" onClick={handleDeleteConfirm}>Elimina</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
