import { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { useChat } from './useChat';

export default function App() {
  const { messages, isLoading, error, sendMessage } = useChat();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    sendMessage(input);
    setInput('');
  };

  return (
    <div className="flex flex-col h-screen max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="py-8 flex items-center justify-center border-b border-black/5">
        <div className="flex items-center gap-3 text-accent">
          <Sparkles className="w-5 h-5" />
          <h1 className="font-serif text-2xl font-semibold tracking-wide">Clinical Excavator</h1>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto py-8 space-y-8 scrollbar-hide">
        {messages.length === 0 && !isLoading && !error && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-0 animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center text-accent mb-4">
              <Sparkles className="w-8 h-8" />
            </div>
            <h2 className="font-serif text-3xl text-ink/80">The Excavation Begins</h2>
            <p className="text-ink/50 max-w-md">
              Prepare to dig into your past to uncover your Life's Task. Answer honestly, and follow the thread.
            </p>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] sm:max-w-[75%] ${
                  msg.role === 'user'
                    ? 'bg-accent text-white rounded-2xl rounded-tr-sm px-5 py-3.5 shadow-sm'
                    : 'text-ink'
                }`}
              >
                {msg.role === 'model' ? (
                  <div className="font-serif text-xl leading-relaxed max-w-none markdown-body">
                    <Markdown>{msg.text}</Markdown>
                  </div>
                ) : (
                  <p className="font-sans text-[15px] leading-relaxed whitespace-pre-wrap">
                    {msg.text}
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-start"
          >
            <div className="text-accent/60 flex items-center gap-2 font-serif italic text-lg">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Excavating...</span>
            </div>
          </motion.div>
        )}

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-100">
            {error}
          </div>
        )}
        
        <div ref={messagesEndRef} className="h-4" />
      </main>

      {/* Input Area */}
      <footer className="py-6 bg-calm-bg/80 backdrop-blur-md sticky bottom-0">
        <form
          onSubmit={handleSubmit}
          className="relative flex items-end gap-2 bg-white rounded-3xl shadow-sm border border-black/5 p-2 focus-within:ring-2 focus-within:ring-accent/20 transition-all"
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder="Reflect and respond..."
            className="flex-1 max-h-32 min-h-[44px] bg-transparent border-none focus:ring-0 resize-none py-3 px-4 text-[15px] placeholder:text-ink/30"
            rows={1}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="w-11 h-11 flex-shrink-0 rounded-full bg-accent text-white flex items-center justify-center hover:bg-accent-light disabled:opacity-50 disabled:hover:bg-accent transition-colors"
          >
            <Send className="w-5 h-5 ml-0.5" />
          </button>
        </form>
        <div className="text-center mt-3">
          <p className="text-[11px] text-ink/40 uppercase tracking-widest font-medium">
            Take your time. Silence is permitted.
          </p>
        </div>
      </footer>
    </div>
  );
}
