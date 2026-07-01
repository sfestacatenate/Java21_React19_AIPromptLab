import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getPromptById, sendChatMessage } from '../services/api';
import { getOpenRouterConfig } from '../services/api';
import type { ChatMessage } from '../types/Chat';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperPlane, faArrowLeft, faSpinner, faCircleInfo } from '@fortawesome/free-solid-svg-icons';

export default function ChatPage() {
  const { promptId } = useParams<{ promptId: string }>();
  const [titolo, setTitolo] = useState('');
  const [context, setContext] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [configOk, setConfigOk] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!promptId) return;
    const id = parseInt(promptId, 10);
    if (isNaN(id)) return;

    Promise.all([
      getPromptById(id),
      getOpenRouterConfig(),
    ])
      .then(([prompt, config]) => {
        setTitolo(prompt.titolo);
        setContext(prompt.descrizione);
        if (config && config.apiKey) {
          setConfigOk(true);
        } else {
          setError('Configura OpenRouter nella sezione OpenRouter prima di chattare.');
        }
      })
      .catch(() => {
        setError('Impossibile caricare i dati. Verifica la configurazione OpenRouter.');
      })
      .finally(() => setLoading(false));
  }, [promptId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend() {
    const text = input.trim();
    if (!text || sending) return;

    const userMsg: ChatMessage = { role: 'user', content: text };
    const updated = [...messages, userMsg];

    const last10 = updated.length > 10
      ? updated.slice(updated.length - 10)
      : updated;

    setMessages(updated);
    setInput('');
    setSending(true);
    setError(null);

    try {
      const response = await sendChatMessage(last10, context);
      const choice = response?.choices?.[0];
      if (choice?.message?.content) {
        setMessages(prev => [...prev, { role: 'assistant', content: choice.message.content }]);
      } else {
        setError('Risposta vuota dal modello.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore durante l\'invio del messaggio');
    } finally {
      setSending(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  if (loading) {
    return <p>Caricamento in corso...</p>;
  }

  return (
    <div className="main-container" style={{ height: 'calc(100svh - 56px)', padding: 0, display: 'flex', flexDirection: 'column' }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
        borderBottom: '1px solid var(--border)', background: 'var(--bg)',
      }}>
        <Link to="/prompts" style={{ color: 'var(--text)', display: 'flex' }}>
          <FontAwesomeIcon icon={faArrowLeft} />
        </Link>
        <h2 style={{ margin: 0, fontSize: 18 }}>Chat: {titolo}</h2>
        <button className="btn btn-sm" onClick={() => setInfoOpen(true)} style={{ marginLeft: 'auto' }}>
          <FontAwesomeIcon icon={faCircleInfo} />
        </button>
      </div>

      {infoOpen && (
        <div className="modal-overlay" onClick={() => setInfoOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 600 }}>
            <h2>Contesto del Prompt</h2>
            <div style={{ maxHeight: 400, overflow: 'auto', color: 'var(--text)', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
              {context}
            </div>
            <div className="modal-actions">
              <button className="btn" onClick={() => setInfoOpen(false)}>Chiudi</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ flex: 1, overflow: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {!configOk && (
          <p style={{ color: 'var(--text)', textAlign: 'center', marginTop: 40 }}>
            {error || 'Configura OpenRouter nella sezione OpenRouter per iniziare.'}
          </p>
        )}

        {messages.length === 0 && configOk && (
          <p style={{ color: 'var(--text)', textAlign: 'center', marginTop: 40 }}>
            Inizia una conversazione con il tuo prompt come contesto.
          </p>
        )}

        {messages.map((m, i) => (
          <div key={i} style={{
            alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
            background: m.role === 'user' ? 'var(--accent)' : 'var(--code-bg)',
            color: m.role === 'user' ? '#fff' : 'var(--text-h)',
            padding: '10px 14px',
            borderRadius: 12,
            maxWidth: '75%',
            whiteSpace: 'pre-wrap',
            fontSize: 15,
          }}>
            {m.content}
          </div>
        ))}

        {sending && (
          <div style={{ alignSelf: 'flex-start', color: 'var(--text)', padding: '10px 14px' }}>
            <FontAwesomeIcon icon={faSpinner} spin />
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {error && (
        <p style={{ color: 'red', margin: 0, padding: '4px 16px', fontSize: 14 }}>{error}</p>
      )}

      <div style={{
        display: 'flex', gap: 8, padding: '12px 16px',
        borderTop: '1px solid var(--border)', background: 'var(--bg)',
      }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Scrivi un messaggio..."
          disabled={sending || !configOk}
          style={{
            flex: 1, padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)',
            fontSize: 15, background: 'var(--bg)', color: 'var(--text-h)', outline: 'none',
          }}
        />
        <button
          onClick={handleSend}
          disabled={sending || !configOk || !input.trim()}
          className="btn-primary"
          style={{ padding: '10px 16px', borderRadius: 8 }}
        >
          <FontAwesomeIcon icon={faPaperPlane} />
        </button>
      </div>
    </div>
  );
}
