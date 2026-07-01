import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { User } from '../types/User';
import { fetchUsers, updateUser, deleteUser } from '../services/api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSort, faSortUp, faSortDown } from '@fortawesome/free-solid-svg-icons';

type SortField = 'id' | 'nome' | 'cognome' | 'email';

export default function UsersPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortField, setSortField] = useState<SortField>('id');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [editTarget, setEditTarget] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [editNome, setEditNome] = useState('');
  const [editCognome, setEditCognome] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user || user.ruolo !== 'ADMIN') {
      navigate('/', { replace: true });
      return;
    }
  }, [user, navigate]);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchUsers(sortField, sortOrder);
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore');
    } finally {
      setLoading(false);
    }
  }, [sortField, sortOrder]);

  useEffect(() => {
    if (user && user.ruolo === 'ADMIN') {
      loadUsers();
    }
  }, [user, loadUsers]);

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

  function openEdit(u: User) {
    setEditTarget(u);
    setEditNome(u.nome);
    setEditCognome(u.cognome);
  }

  async function handleEditSave() {
    if (!editTarget) return;
    setSaving(true);
    try {
      await updateUser(editTarget.id, { nome: editNome, cognome: editCognome });
      setEditTarget(null);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore durante il salvataggio');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    try {
      await deleteUser(deleteTarget.id);
      setDeleteTarget(null);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore durante l\'eliminazione');
    }
  }

  if (!user || user.ruolo !== 'ADMIN') return null;
  if (loading) return <p>Caricamento in corso...</p>;
  if (error) return <p style={{ color: 'red' }}>Errore: {error}</p>;

  return (
    <div className="main-container">
      <h1>Elenco Utenti</h1>
      <table border={1} cellPadding={8} style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th className="sortable-header" onClick={() => toggleSort('id')}>
              ID <FontAwesomeIcon icon={sortIcon('id')} />
            </th>
            <th className="sortable-header" onClick={() => toggleSort('nome')}>
              Nome <FontAwesomeIcon icon={sortIcon('nome')} />
            </th>
            <th className="sortable-header" onClick={() => toggleSort('cognome')}>
              Cognome <FontAwesomeIcon icon={sortIcon('cognome')} />
            </th>
            <th className="sortable-header" onClick={() => toggleSort('email')}>
              Email <FontAwesomeIcon icon={sortIcon('email')} />
            </th>
            <th>Azioni</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.nome}</td>
              <td>{u.cognome}</td>
              <td>{u.email}</td>
              <td style={{ display: 'flex', gap: 4 }}>
                <button className="btn btn-sm" onClick={() => openEdit(u)}>
                  Modifica
                </button>
                <button className="btn btn-sm btn-danger" onClick={() => setDeleteTarget(u)}>
                  Elimina
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {editTarget && (
        <div className="modal-overlay" onClick={() => setEditTarget(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Modifica Utente</h2>
            <div className="form-field">
              <label>Nome</label>
              <input value={editNome} onChange={(e) => setEditNome(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Cognome</label>
              <input value={editCognome} onChange={(e) => setEditCognome(e.target.value)} />
            </div>
            <div className="modal-actions">
              <button className="btn" onClick={() => setEditTarget(null)}>Annulla</button>
              <button className="btn" onClick={handleEditSave} disabled={saving}>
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
              Sei sicuro di voler eliminare l'utente <strong>{deleteTarget.nome} {deleteTarget.cognome}</strong>?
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
