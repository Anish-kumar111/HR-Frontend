import { useRef, useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Button, Spinner } from '../components/ui';
import type { ChatMessage } from '../types';

const SUGGESTIONS = [
  'How can we reduce attrition this quarter?',
  'Draft a remote-work leave policy',
  'What makes a strong interview loop?',
  'Summarize best practices for performance reviews',
];

export default function Assistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [provider, setProvider] = useState<string>('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || loading) return;
    const history = messages;
    setMessages([...history, { role: 'user', content: message }]);
    setInput('');
    setLoading(true);
    try {
      const { data } = await api.post('/assistant/chat', { message, history });
      setProvider(data.provider);
      setMessages((m) => [...m, { role: 'assistant', content: data.reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: 'assistant', content: 'Sorry, I could not reach the AI service. Please try again.' },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-9rem)] max-w-3xl flex-col">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">HR Copilot</h1>
          <p className="text-sm text-slate-500">Your on-demand HR expert.</p>
        </div>
        {provider && (
          <span className="badge bg-slate-100 text-slate-500">
            Provider: {provider}
          </span>
        )}
      </div>

      <div className="card flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-3xl">
                ✨
              </div>
              <h3 className="text-lg font-semibold">How can I help?</h3>
              <p className="mb-6 max-w-sm text-sm text-slate-500">
                Ask about recruitment, performance, policies, or analytics insights.
              </p>
              <div className="grid w-full max-w-lg gap-2 sm:grid-cols-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="rounded-lg border border-slate-200 p-3 text-left text-sm text-slate-600 transition hover:border-brand-300 hover:bg-brand-50"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                  m.role === 'user'
                    ? 'bg-brand-600 text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                <pre className="whitespace-pre-wrap font-sans">{m.content}</pre>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="flex items-center gap-2 rounded-2xl bg-slate-100 px-4 py-2.5 text-sm text-slate-400">
                <Spinner className="h-4 w-4" /> Thinking…
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-center gap-2 border-t border-slate-100 p-3"
        >
          <input
            className="input"
            placeholder="Ask your HR copilot…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <Button type="submit" loading={loading}>
            Send
          </Button>
        </form>
      </div>
    </div>
  );
}
