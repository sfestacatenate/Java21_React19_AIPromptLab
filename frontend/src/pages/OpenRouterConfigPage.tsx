import { useEffect, useState } from 'react';
import { getOpenRouterConfig, saveOpenRouterConfig } from '../services/api';

export default function OpenRouterConfigPage() {
  const [apiKey, setApiKey] = useState('');
  const [apiUrl, setApiUrl] = useState('https://openrouter.ai/api/v1');
  const [modello, setModello] = useState('openai/gpt-4o-mini');
  const [temperatura, setTemperatura] = useState('0.70');
  const [maxTokens, setMaxTokens] = useState('2048');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    getOpenRouterConfig()
      .then((cfg) => {
        if (cfg && cfg.apiKey) {
          setApiKey(cfg.apiKey);
          setApiUrl(cfg.apiUrl || 'https://openrouter.ai/api/v1');
          setModello(cfg.modello);
          setTemperatura(String(cfg.temperatura));
          setMaxTokens(String(cfg.maxTokens));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await saveOpenRouterConfig({
        apiKey,
        apiUrl,
        modello,
        temperatura: parseFloat(temperatura),
        maxTokens: parseInt(maxTokens, 10),
      });
      setMessage({ type: 'success', text: 'Configurazione salvata con successo.' });
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Errore durante il salvataggio' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p>Caricamento in corso...</p>;
  }

  return (
    <div className="main-container" style={{ maxWidth: 500, margin: '0 auto', textAlign: 'left' }}>
      <h3>Configurazione OpenRouter</h3>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '100%' }}>
        <div className="form-field">
          <label>API Key</label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label>URL</label>
          <input
            type="text"
            value={apiUrl}
            onChange={(e) => setApiUrl(e.target.value)}
            placeholder="https://openrouter.ai/api/v1"
          />
        </div>

        <div className="form-field">
          <label>Modello LLM</label>
          <input
            type="text"
            value={modello}
            onChange={(e) => setModello(e.target.value)}
            required
            placeholder="es. openai/gpt-4o-mini"
          />
        </div>

        <div className="form-field">
          <label>Temperatura ({temperatura})</label>
          <input
            type="range"
            min="0"
            max="2"
            step="0.01"
            value={temperatura}
            onChange={(e) => setTemperatura(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label>Max Tokens</label>
          <input
            type="number"
            min="1"
            max="131072"
            value={maxTokens}
            onChange={(e) => setMaxTokens(e.target.value)}
            required
          />
        </div>

        {message && (
          <p style={{ color: message.type === 'success' ? 'green' : 'red', margin: 0 }}>
            {message.text}
          </p>
        )}

        <button type="submit" className="btn-primary" disabled={saving} style={{ alignSelf: 'flex-start' }}>
          {saving ? 'Salvataggio...' : 'Salva'}
        </button>
      </form>
    </div>
  );
}
