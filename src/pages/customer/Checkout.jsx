import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useCart } from '@/lib/CartContext';
import { useToast } from '@/components/ui/use-toast';
import { base44 } from '@/api/base44Client';
import { ArrowLeft, ShoppingBag, Bitcoin, CreditCard, Smartphone, Store, CheckCircle2, Loader2, Shield, Lock } from 'lucide-react';
import GalferingLogo from '@/components/shared/GalferingLogo';
import { motion, AnimatePresence } from 'framer-motion';

const PAYMENT_METHODS = [
  { id: 'reserve', label: 'Reserve & Pay at Pickup', icon: Store, desc: 'Hold your items · Pay cash or card at vendor', free: true },
  { id: 'card', label: 'Credit / Debit Card', icon: CreditCard, desc: 'Visa, Mastercard, Amex — secure online payment' },
  { id: 'crypto', label: 'Cryptocurrency', icon: Bitcoin, desc: 'Bitcoin · Ethereum · USDT — 5% discount applied', discount: 0.05 },
  { id: 'mobile', label: 'Mobile Money', icon: Smartphone, desc: 'SnapScan · Zapper · Ozow instant EFT' },
];

const CRYPTO_COINS = [
  { id: 'btc', label: 'Bitcoin (BTC)', addr: '1GalferingBTC...demo' },
  { id: 'eth', label: 'Ethereum (ETH)', addr: '0xGalferingETH...demo' },
  { id: 'usdt', label: 'USDT (TRC20)', addr: 'TGalferingUSDT...demo' },
];

export default function Checkout() {
  const { cart, cartTotal, cartCount, clearCart } = useCart();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1=details, 2=payment, 3=confirm
  const [payMethod, setPayMethod] = useState('reserve');
  const [cryptoCoin, setCryptoCoin] = useState('btc');
  const [placing, setPlacing] = useState(false);
  const [orderDone, setOrderDone] = useState(false);
  const [orderNum, setOrderNum] = useState('');

  const [form, setForm] = useState({ name: '', email: '', phone: '', vendor: '' });

  const selectedMethod = PAYMENT_METHODS.find(m => m.id === payMethod);
  const discount = selectedMethod?.discount || 0;
  const finalTotal = cartTotal * (1 - discount);

  const handlePlaceOrder = async () => {
    if (!form.name || !form.email) {
      toast({ title: 'Please fill in your name and email', variant: 'destructive' });
      return;
    }
    setPlacing(true);
    const num = `GAL-${Date.now().toString(36).toUpperCase()}`;
    await base44.entities.Order.create({
      order_number: num,
      customer_name: form.name,
      customer_email: form.email,
      customer_phone: form.phone,
      pickup_vendor_name: form.vendor,
      items: cart.map(i => ({
        product_id: i.product?.id || 'custom',
        product_name: i.product?.name,
        size: i.size,
        color: i.color,
        price: i.product?.price,
        quantity: i.qty,
      })),
      total_amount: finalTotal,
      payment_method: payMethod === 'reserve' ? 'reserve' : 'online',
      status: 'pending',
      collection_code: Math.random().toString(36).substring(2, 8).toUpperCase(),
    });
    setOrderNum(num);
    clearCart();
    setPlacing(false);
    setOrderDone(true);
  };

  if (orderDone) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md">
          <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-primary" />
          </div>
          <h1 className="font-heading text-3xl font-bold mb-2">Order Confirmed!</h1>
          <p className="text-muted-foreground mb-1">Order <span className="text-primary font-mono font-bold">{orderNum}</span></p>
          <p className="text-muted-foreground text-sm mb-8">
            {payMethod === 'reserve'
              ? "Your items are reserved. We'll contact you to confirm your pickup location."
              : payMethod === 'crypto'
              ? 'Send your crypto payment to the address shown. We\'ll confirm once received.'
              : 'Payment details sent. Check your email for confirmation.'}
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link to="/shop">
              <Button className="bg-primary hover:bg-primary/80 text-primary-foreground font-heading uppercase tracking-widest px-8">
                Continue Shopping
              </Button>
            </Link>
            <Link to="/account">
              <Button variant="outline" className="border-border/50 font-heading uppercase tracking-widest px-8">
                My Orders
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Your cart is empty.</p>
          <Link to="/shop"><Button className="bg-primary">Browse Shop</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border/30 bg-black/60 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-4">
          <Link to="/cart" className="text-muted-foreground hover:text-primary transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <GalferingLogo size={28} />
          <div>
            <p className="font-heading font-bold text-sm tracking-wider">CHECKOUT</p>
            <p className="text-[10px] text-primary uppercase tracking-widest">Secure Payment</p>
          </div>
          <div className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
            <Lock className="w-3.5 h-3.5" />
            <span>256-bit SSL</span>
          </div>
        </div>
      </div>

      {/* Steps */}
      <div className="max-w-5xl mx-auto px-4 py-4">
        <div className="flex items-center gap-2 mb-8">
          {['Your Details', 'Payment', 'Confirm'].map((s, i) => (
            <React.Fragment key={s}>
              <button
                onClick={() => step > i + 1 && setStep(i + 1)}
                className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider transition-colors ${step >= i + 1 ? 'text-primary' : 'text-muted-foreground'}`}
              >
                <span className={`w-6 h-6 rounded-full border flex items-center justify-center text-[10px] font-bold ${step > i + 1 ? 'bg-primary border-primary text-primary-foreground' : step === i + 1 ? 'border-primary text-primary' : 'border-border text-muted-foreground'}`}>
                  {step > i + 1 ? '✓' : i + 1}
                </span>
                <span className="hidden sm:block">{s}</span>
              </button>
              {i < 2 && <div className={`flex-1 h-px ${step > i + 1 ? 'bg-primary' : 'bg-border/40'}`} />}
            </React.Fragment>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div key="step1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-4">
                  <h2 className="font-heading font-bold text-lg">Your Details</h2>
                  <div className="bg-card border border-border/30 rounded-sm p-5 space-y-4">
                    {[
                      { key: 'name', label: 'Full Name *', placeholder: 'Your full name' },
                      { key: 'email', label: 'Email Address *', placeholder: 'your@email.com', type: 'email' },
                      { key: 'phone', label: 'Phone Number', placeholder: '+27 ...' },
                      { key: 'vendor', label: 'Preferred Pickup Vendor (optional)', placeholder: 'e.g. Cape Town Vendor' },
                    ].map(f => (
                      <div key={f.key}>
                        <label className="text-xs text-muted-foreground uppercase tracking-wider block mb-1.5">{f.label}</label>
                        <input
                          type={f.type || 'text'}
                          value={form[f.key]}
                          onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                          placeholder={f.placeholder}
                          className="w-full bg-input border border-border/50 focus:border-primary/60 focus:outline-none rounded-sm px-3 py-2.5 text-sm"
                        />
                      </div>
                    ))}
                  </div>
                  <Button onClick={() => setStep(2)} className="w-full h-12 bg-primary hover:bg-primary/80 font-heading uppercase tracking-widest">
                    Continue to Payment
                  </Button>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div key="step2" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-4">
                  <h2 className="font-heading font-bold text-lg">Payment Method</h2>
                  <div className="space-y-3">
                    {PAYMENT_METHODS.map(m => {
                      const Icon = m.icon;
                      return (
                        <button
                          key={m.id}
                          onClick={() => setPayMethod(m.id)}
                          className={`w-full text-left bg-card border rounded-sm p-4 flex items-start gap-4 transition-all ${payMethod === m.id ? 'border-primary bg-primary/5' : 'border-border/30 hover:border-border/60'}`}
                        >
                          <div className={`w-10 h-10 rounded-sm flex items-center justify-center shrink-0 ${payMethod === m.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-heading font-bold text-sm">{m.label}</p>
                              {m.free && <span className="text-[10px] bg-green-900/50 text-green-300 border border-green-700/50 px-1.5 py-0.5 rounded-sm uppercase tracking-wider">Free</span>}
                              {m.discount && <span className="text-[10px] bg-primary/20 text-primary border border-primary/30 px-1.5 py-0.5 rounded-sm uppercase tracking-wider">{(m.discount * 100).toFixed(0)}% Off</span>}
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">{m.desc}</p>
                          </div>
                          <div className={`w-4 h-4 rounded-full border-2 shrink-0 mt-1 ${payMethod === m.id ? 'border-primary bg-primary' : 'border-border'}`} />
                        </button>
                      );
                    })}
                  </div>

                  {/* Crypto coin selector */}
                  {payMethod === 'crypto' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-card border border-primary/20 rounded-sm p-4 space-y-3">
                      <p className="text-xs uppercase tracking-widest text-primary font-bold">Select Cryptocurrency</p>
                      <div className="space-y-2">
                        {CRYPTO_COINS.map(c => (
                          <button key={c.id} onClick={() => setCryptoCoin(c.id)}
                            className={`w-full text-left px-3 py-2.5 rounded-sm border text-sm flex justify-between items-center ${cryptoCoin === c.id ? 'border-primary bg-primary/10 text-foreground' : 'border-border/40 text-muted-foreground hover:border-border/70'}`}>
                            <span className="font-medium">{c.label}</span>
                            {cryptoCoin === c.id && <span className="text-[10px] font-mono text-primary truncate max-w-[180px]">{c.addr}</span>}
                          </button>
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground">⚡ Payment address will be shown after order confirmation. Send exact amount to avoid delays.</p>
                    </motion.div>
                  )}

                  <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setStep(1)} className="h-12 border-border/50 font-heading uppercase tracking-widest px-6">
                      Back
                    </Button>
                    <Button onClick={() => setStep(3)} className="flex-1 h-12 bg-primary hover:bg-primary/80 font-heading uppercase tracking-widest">
                      Review Order
                    </Button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div key="step3" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-4">
                  <h2 className="font-heading font-bold text-lg">Confirm Order</h2>

                  <div className="bg-card border border-border/30 rounded-sm p-4 space-y-2">
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold mb-3">Your Details</p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <span className="text-muted-foreground">Name</span><span>{form.name}</span>
                      <span className="text-muted-foreground">Email</span><span className="truncate">{form.email}</span>
                      {form.phone && <><span className="text-muted-foreground">Phone</span><span>{form.phone}</span></>}
                      <span className="text-muted-foreground">Payment</span>
                      <span className="flex items-center gap-1.5 text-primary font-medium">{selectedMethod?.label}</span>
                    </div>
                  </div>

                  {payMethod === 'crypto' && (
                    <div className="bg-primary/5 border border-primary/20 rounded-sm p-4">
                      <p className="text-xs text-primary font-bold uppercase tracking-widest mb-2">Crypto Payment Address</p>
                      <p className="text-xs font-mono text-foreground break-all">{CRYPTO_COINS.find(c => c.id === cryptoCoin)?.addr}</p>
                      <p className="text-xs text-muted-foreground mt-2">Send exactly <strong className="text-primary">R{finalTotal.toFixed(2)}</strong> worth of {CRYPTO_COINS.find(c => c.id === cryptoCoin)?.label}.</p>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setStep(2)} className="h-12 border-border/50 font-heading uppercase tracking-widest px-6">
                      Back
                    </Button>
                    <Button
                      onClick={handlePlaceOrder}
                      disabled={placing}
                      className="flex-1 h-12 bg-primary hover:bg-primary/80 font-heading uppercase tracking-widest gap-2"
                    >
                      {placing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShoppingBag className="w-4 h-4" />}
                      {placing ? 'Placing Order...' : `Confirm — R${finalTotal.toFixed(2)}`}
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Order Summary sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-card border border-border/30 rounded-sm p-5 space-y-3">
              <h3 className="font-heading font-bold text-sm uppercase tracking-wider pb-3 border-b border-border/30">Order Summary</h3>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {cart.map(item => (
                  <div key={item.key} className="flex gap-3 text-sm">
                    <div className="w-12 h-14 rounded-sm overflow-hidden bg-muted shrink-0">
                      <img src={item.product?.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&q=80'} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{item.product?.name}</p>
                      {item.size && <p className="text-xs text-muted-foreground">Size: {item.size}</p>}
                      <p className="text-xs text-muted-foreground">Qty: {item.qty}</p>
                    </div>
                    <p className="font-bold text-primary shrink-0">R{(item.product?.price * item.qty).toFixed(2)}</p>
                  </div>
                ))}
              </div>
              <div className="pt-3 border-t border-border/30 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal ({cartCount} items)</span>
                  <span>R{cartTotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm text-green-400">
                    <span>Crypto discount ({(discount * 100).toFixed(0)}%)</span>
                    <span>-R{(cartTotal * discount).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-heading font-bold text-base pt-2 border-t border-border/30">
                  <span>Total</span>
                  <span className="text-primary">R{finalTotal.toFixed(2)}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
                <Shield className="w-3.5 h-3.5 text-primary" />
                <span>Secured by Galfering · 256-bit SSL</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}