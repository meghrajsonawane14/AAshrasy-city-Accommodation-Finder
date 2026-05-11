// components/Chatbot.jsx - Multilingual chatbot (English, Hindi, Marathi)
import { useState, useRef, useEffect } from 'react';
import { sendChatMessage } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import { useT } from '../i18n/translations';

const Chatbot = () => {
  const { user } = useAuth();
  const { lang } = useLang();
  const t = useT(lang);
  const cb = t.chatbot;

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ from: 'bot', text: cb.greeting }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [unread, setUnread] = useState(0);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const quickReplies = cb.quickReplies[user?.role] || cb.quickReplies.default;

  // Reset greeting when language changes
  useEffect(() => {
    setMessages([{ from: 'bot', text: cb.greeting }]);
  }, [lang]);

  useEffect(() => {
    if (open) {
      setUnread(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    if (!open && messages[messages.length - 1]?.from === 'bot') {
      setUnread(n => n + 1);
    }
  }, [messages]);

  const send = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput('');
    setMessages(prev => [...prev, { from: 'user', text: msg }]);
    setLoading(true);
    try {
      // Send language code so backend can respond in the right language
      const res = await sendChatMessage(msg, lang);
      setMessages(prev => [...prev, { from: 'bot', text: res.data.response }]);
    } catch {
      setMessages(prev => [...prev, { from: 'bot', text: cb.error }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const clearChat = () => {
    setMessages([{ from: 'bot', text: cb.cleared }]);
    setUnread(0);
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setOpen(o => !o)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-br from-sky-600 to-emerald-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform"
        aria-label="Open chat assistant"
      >
        {open ? (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            {unread > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                {unread}
              </span>
            )}
          </>
        )}
      </button>

      {/* Chat Window */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden"
          style={{ width: 'min(360px, calc(100vw - 48px))', height: '520px' }}>

          {/* Header */}
          <div className="bg-gradient-to-r from-sky-600 to-emerald-600 px-4 py-3 flex items-center gap-3 flex-shrink-0">
            <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center text-xl flex-shrink-0">🤖</div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-bold text-sm">{cb.title}</p>
              <p className="text-sky-100 text-xs flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-300 rounded-full animate-pulse inline-block"></span>
                {cb.status}
                {user && <span className="ml-1 opacity-75">· {cb.hi} {user.name?.split(' ')[0]}!</span>}
              </p>
            </div>
            <button onClick={clearChat} title={cb.clearChat}
              className="text-white/60 hover:text-white text-xs px-2 py-1 rounded-lg hover:bg-white/10 transition flex-shrink-0">
              🗑️
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-gray-50">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'} items-end gap-1.5`}>
                {m.from === 'bot' && (
                  <div className="w-6 h-6 bg-gradient-to-br from-sky-500 to-emerald-500 rounded-full flex items-center justify-center text-xs flex-shrink-0 mb-0.5">
                    🤖
                  </div>
                )}
                <div className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                  m.from === 'user'
                    ? 'bg-sky-600 text-white rounded-br-sm'
                    : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-bl-sm'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start items-end gap-1.5">
                <div className="w-6 h-6 bg-gradient-to-br from-sky-500 to-emerald-500 rounded-full flex items-center justify-center text-xs flex-shrink-0">🤖</div>
                <div className="bg-white px-4 py-3 rounded-2xl rounded-bl-sm shadow-sm border border-gray-100">
                  <div className="flex gap-1 items-center">
                    <span className="w-2 h-2 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-2 h-2 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-2 h-2 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Replies */}
          <div className="px-3 py-2 bg-white border-t border-gray-100 flex gap-1.5 overflow-x-auto flex-shrink-0">
            {quickReplies.map(q => (
              <button key={q} onClick={() => send(q)} disabled={loading}
                className="flex-shrink-0 px-3 py-1.5 bg-sky-50 text-sky-700 rounded-full text-xs font-medium hover:bg-sky-100 transition border border-sky-100 disabled:opacity-50">
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="px-3 py-2.5 bg-white border-t border-gray-100 flex gap-2 flex-shrink-0">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder={cb.placeholder}
              disabled={loading}
              className="flex-1 px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 disabled:opacity-60"
            />
            <button onClick={() => send()} disabled={!input.trim() || loading}
              className="w-10 h-10 bg-sky-600 text-white rounded-xl flex items-center justify-center hover:bg-sky-700 transition disabled:opacity-40 flex-shrink-0">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
