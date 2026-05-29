import React, { useState, useRef, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCart } from '@/lib/CartContext';
import { Bot, X, Send, Loader2, Sparkles, ShoppingBag, Palette, Search, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SUGGESTIONS = [
  'Show me hoodies under R500',
  'What are the newest drops?',
  'I want something black and gold',
  'Help me design a custom shirt',
  'Show featured products',
];

function TypingDots() {
  return (
    <div className="flex gap-1 py-1">
      {[0, 1, 2].map(i => (
        <motion.div key={i} className="w-1.5 h-1.5 bg-primary rounded-full"
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}

export default function AIAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: "Hey! I'm the Galfering AI. I can help you find products, suggest designs, or navigate the store. What are you looking for? 🗡️",
      products: [],
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const navigate = useNavigate();
  const { addToCart } = useCart();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const send = async (text) => {
    const q = text || input.trim();
    if (!q) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: q }]);
    setLoading(true);

    // Fetch products for context
    let products = [];
    try {
      products = await base44.entities.Product.filter({ is_active: true }, '-created_date', 50);
    } catch {}

    const productContext = products.map(p =>
      `ID:${p.id} | ${p.name} | Category:${p.category || 'N/A'} | Price:R${p.price} | New:${p.is_new_drop} | Featured:${p.is_featured} | Sizes:${(p.sizes || []).join(',')} | Colors:${(p.colors || []).join(',')}`
    ).join('\n');

    const prompt = `You are the Galfering AI assistant for a premium South African streetwear brand called Galfering (black & gold aesthetic).

Available products:
${productContext}

User message: "${q}"

Instructions:
- If the user is looking for products, recommend up to 3 matching product IDs and explain why.
- If the user wants to design something, suggest navigating to /design-studio.
- If the user wants to see categories, suggest /categories.
- If the user mentions price constraints, filter accordingly.
- Be helpful, stylish, and concise. Max 2 sentences of text.
- Return valid JSON only.

Response JSON schema:
{
  "type": "object",
  "properties": {
    "message": {"type": "string"},
    "action": {"type": "string", "enum": ["none", "navigate", "show_products"]},
    "navigate_to": {"type": "string"},
    "product_ids": {"type": "array", "items": {"type": "string"}}
  }
}`;

    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            message: { type: 'string' },
            action: { type: 'string' },
            navigate_to: { type: 'string' },
            product_ids: { type: 'array', items: { type: 'string' } },
          }
        }
      });

      const suggestedProducts = (result.product_ids || [])
        .map(id => products.find(p => p.id === id))
        .filter(Boolean)
        .slice(0, 3);

      setMessages(prev => [...prev, {
        role: 'assistant',
        text: result.message || 'Here\'s what I found for you.',
        products: suggestedProducts,
        action: result.action,
        navigate_to: result.navigate_to,
      }]);

      if (result.action === 'navigate' && result.navigate_to) {
        setTimeout(() => navigate(result.navigate_to), 1200);
      }
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: "Sorry, I couldn't process that right now. Try browsing the shop or design studio!",
        products: [],
      }]);
    }
    setLoading(false);
  };

  return (
    <>
      {/* Floating Button */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
        <AnimatePresence>
          {!open && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="bg-card border border-primary/40 rounded-sm px-3 py-1.5 text-xs text-muted-foreground shadow-xl"
            >
              AI Assistant 🗡️
            </motion.div>
          )}
        </AnimatePresence>
        <motion.button
          onClick={() => setOpen(o => !o)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-2xl shadow-primary/40 flex items-center justify-center"
        >
          <AnimatePresence mode="wait">
            {open
              ? <motion.div key="x" initial={{ rotate: -90 }} animate={{ rotate: 0 }} exit={{ rotate: 90 }}><X className="w-6 h-6" /></motion.div>
              : <motion.div key="bot" initial={{ rotate: 90 }} animate={{ rotate: 0 }} exit={{ rotate: -90 }}><Sparkles className="w-6 h-6" /></motion.div>
            }
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed bottom-24 right-6 z-50 w-[360px] max-w-[calc(100vw-2rem)] bg-card border border-primary/20 rounded-sm shadow-2xl shadow-black/60 flex flex-col overflow-hidden"
            style={{ height: '520px' }}
          >
            {/* Header */}
            <div className="bg-black border-b border-primary/20 px-4 py-3 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-bold font-heading tracking-wide">GALFERING AI</p>
                  <p className="text-[10px] text-primary uppercase tracking-widest">Always Online</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-3">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] ${msg.role === 'user' ? '' : ''}`}>
                    <div className={`px-3 py-2 rounded-sm text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-foreground border border-border/30'
                    }`}>
                      {msg.text}
                    </div>
                    {/* Product suggestions */}
                    {msg.products && msg.products.length > 0 && (
                      <div className="mt-2 space-y-1.5">
                        {msg.products.map(p => (
                          <div key={p.id} className="bg-background border border-border/40 rounded-sm p-2 flex items-center gap-2">
                            {p.images?.[0] && (
                              <img src={p.images[0]} alt={p.name} className="w-10 h-10 object-cover rounded-sm shrink-0" />
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium truncate">{p.name}</p>
                              <p className="text-xs text-primary">R{p.price}</p>
                            </div>
                            <div className="flex gap-1">
                              <button
                                onClick={() => navigate(`/product/${p.id}`)}
                                className="text-[10px] text-primary hover:underline whitespace-nowrap"
                              >View</button>
                              <button
                                onClick={() => addToCart(p, 1)}
                                className="text-[10px] text-muted-foreground hover:text-foreground"
                              >
                                <ShoppingBag className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    {/* Navigate action */}
                    {msg.action === 'navigate' && msg.navigate_to && (
                      <button
                        onClick={() => navigate(msg.navigate_to)}
                        className="mt-1.5 text-xs text-primary hover:underline flex items-center gap-1"
                      >
                        <Palette className="w-3 h-3" /> Go to Design Studio →
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-secondary border border-border/30 rounded-sm px-3 py-2">
                    <TypingDots />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Suggestions */}
            <div className="px-3 pb-2 flex gap-1.5 overflow-x-auto shrink-0">
              {SUGGESTIONS.map(s => (
                <button key={s} onClick={() => send(s)}
                  className="text-[10px] whitespace-nowrap bg-muted hover:bg-primary/20 border border-border/40 hover:border-primary/40 text-muted-foreground hover:text-primary rounded-full px-2.5 py-1 transition-colors">
                  {s}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="border-t border-border/30 p-3 flex gap-2 shrink-0">
              <Input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !loading && send()}
                placeholder="Ask anything..."
                className="h-9 text-sm bg-background border-border/50 flex-1"
                disabled={loading}
              />
              <Button size="icon" onClick={() => send()} disabled={loading || !input.trim()}
                className="h-9 w-9 shrink-0 bg-primary hover:bg-primary/80 text-primary-foreground">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}