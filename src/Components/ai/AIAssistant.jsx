import React, { useState, useRef, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { MessageSquare, X, Send, Loader2, Bot, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import GalferingLogo from '@/components/shared/GalferingLogo';

const SUGGESTIONS = [
  'Show me new drops',
  'Hoodies under R600',
  'Featured items',
  'Design my own piece',
];

export default function AIAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { role: 'ai', text: "Hey! I'm the Galfering AI. Ask me to find products, filter by price, or explore what's new. I can also take you to the Design Studio! 🎨" }
  ]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const bottomRef = useRef();
  const inputRef = useRef();

  const { data: products = [] } = useQuery({
    queryKey: ['ai-products'],
    queryFn: () => base44.entities.Product.filter({ is_active: true }, '-created_date', 100),
    enabled: open,
  });

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 150);
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text = input.trim()) => {
    if (!text || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text }]);
    setLoading(true);

    const productContext = products.slice(0, 40).map(p =>
      `ID:${p.id} | ${p.name} | ${p.category} | R${p.price} | ${p.is_new_drop ? 'NEW' : ''} ${p.is_featured ? 'FEATURED' : ''}`
    ).join('\n');

    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `You are the Galfering AI shopping assistant for a premium South African streetwear brand. 
      
Available products:
${productContext}

User message: "${text}"

Respond helpfully in 1-3 sentences max. 
- If user wants products → recommend specific ones by name and price
- If user mentions price filter → suggest matching products
- If user wants to design/customize → tell them to use the Design Studio and output action: {"navigate": "/studio"}
- If user asks about new drops → list new drop products
- If user wants to navigate → output action: {"navigate": "/path"}

Always be enthusiastic and on-brand (premium, bold, streetwear vibe).
End with a JSON action block if navigation is needed: {"navigate": "/path"} or {"filter": "category name"}`,
      response_json_schema: {
        type: 'object',
        properties: {
          message: { type: 'string' },
          products: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, name: { type: 'string' }, price: { type: 'number' } } } },
          navigate: { type: 'string' },
        }
      }
    });

    setLoading(false);
    const aiMsg = { role: 'ai', text: res.message || "Let me help you find the perfect piece.", products: res.products || [], navigate: res.navigate };
    setMessages(prev => [...prev, aiMsg]);

    if (res.navigate) {
      setTimeout(() => { navigate(res.navigate); setOpen(false); }, 1200);
    }
  };

  const onKeyDown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  return (
    <>
      {/* Floating button */}
      <motion.button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-2xl shadow-primary/40 flex items-center justify-center hover:scale-110 transition-transform"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        <AnimatePresence mode="wait">
          {open
            ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}><X className="w-5 h-5" /></motion.div>
            : <motion.div key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}><Sparkles className="w-5 h-5" /></motion.div>
          }
        </AnimatePresence>
      </motion.button>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 bg-card border border-border/50 rounded-sm shadow-2xl shadow-black/60 flex flex-col overflow-hidden"
            style={{ maxHeight: '70vh' }}
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border/30 bg-black/60">
              <GalferingLogo size={24} />
              <div className="flex-1 min-w-0">
                <p className="font-heading font-bold text-sm">Galfering AI</p>
                <p className="text-[10px] text-primary uppercase tracking-widest">Shopping Assistant</p>
              </div>
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] ${msg.role === 'user'
                    ? 'bg-primary text-primary-foreground rounded-sm rounded-br-none px-3 py-2 text-sm'
                    : 'bg-muted border border-border/30 rounded-sm rounded-bl-none px-3 py-2 text-sm'
                  }`}>
                    {msg.role === 'ai' && <Bot className="w-3 h-3 text-primary mb-1" />}
                    <p className="leading-relaxed">{msg.text}</p>
                    {msg.products?.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {msg.products.slice(0, 3).map(p => (
                          <Link key={p.id} to={`/product/${p.id}`} onClick={() => setOpen(false)}
                            className="flex items-center justify-between bg-background/60 hover:bg-background rounded-sm px-2 py-1.5 transition-colors border border-border/20">
                            <span className="text-xs font-medium truncate">{p.name}</span>
                            <span className="text-xs text-primary font-bold ml-2 shrink-0">R{p.price}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                    {msg.navigate && (
                      <p className="text-[10px] text-primary mt-1 opacity-70">Redirecting...</p>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-muted border border-border/30 rounded-sm rounded-bl-none px-3 py-2">
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick suggestions */}
            {messages.length <= 1 && (
              <div className="px-4 pb-2 flex flex-wrap gap-1.5">
                {SUGGESTIONS.map(s => (
                  <button key={s} onClick={() => sendMessage(s)}
                    className="text-[10px] bg-muted hover:bg-primary/10 hover:text-primary border border-border/30 hover:border-primary/40 rounded-full px-2.5 py-1 transition-colors">
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="p-3 border-t border-border/30 flex gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Ask anything..."
                className="flex-1 bg-muted border border-border/40 rounded-sm px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50"
                disabled={loading}
              />
              <Button size="icon" className="h-9 w-9 bg-primary hover:bg-primary/80 shrink-0" onClick={() => sendMessage()} disabled={loading || !input.trim()}>
                <Send className="w-3.5 h-3.5" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}