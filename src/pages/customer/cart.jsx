import React from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, ArrowLeft, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/lib/CartContext';
import { useToast } from '@/components/ui/use-toast';
import { useNavigate } from 'react-router-dom';
import GalferingLogo from '@/components/shared/GalferingLogo';
import { motion, AnimatePresence } from 'framer-motion';

export default function Cart() {
  const { cart, removeFromCart, updateQty, clearCart, cartTotal, cartCount } = useCart();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleRemove = (item) => {
    removeFromCart(item.key);
    toast({ title: 'Item removed', description: item.product.name });
  };

  const handleCheckout = () => {
    navigate('/checkout');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="relative border-b border-primary/20 bg-black/60 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,hsl(var(--primary)/0.07),transparent_60%)]" />
        <div className="max-w-6xl mx-auto px-4 py-12 relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-px w-6 bg-primary" />
            <ShoppingBag className="w-4 h-4 text-primary" />
            <p className="text-primary text-xs font-bold uppercase tracking-[0.3em]">Your Cart</p>
          </div>
          <h1 className="font-heading text-4xl font-bold tracking-tight">Shopping Cart</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {cartCount === 0 ? 'No items in cart' : `${cartCount} item${cartCount !== 1 ? 's' : ''} · R${cartTotal.toFixed(2)}`}
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10">
        {cart.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <GalferingLogo size={64} className="opacity-20 mb-6 mx-auto" />
            <div className="w-20 h-20 rounded-full border border-border/40 flex items-center justify-center mx-auto mb-6">
              <ShoppingCart className="w-9 h-9 text-muted-foreground/30" />
            </div>
            <h2 className="font-heading text-2xl font-bold mb-3">Your cart is empty</h2>
            <p className="text-muted-foreground text-sm max-w-sm mb-8">Add items from the shop or move them from your wishlist.</p>
            <div className="flex gap-3 flex-wrap justify-center">
              <Link to="/shop">
                <Button className="bg-primary hover:bg-primary/80 text-primary-foreground font-heading uppercase tracking-widest px-8 h-11">
                  Browse Shop <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link to="/wishlist">
                <Button variant="outline" className="border-border/50 hover:border-primary/50 font-heading uppercase tracking-widest px-8 h-11">
                  My Wishlist
                </Button>
              </Link>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart items */}
            <div className="lg:col-span-2 space-y-3">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-heading font-bold text-sm uppercase tracking-wider">Items</h2>
                <button onClick={clearCart} className="text-xs text-destructive hover:underline flex items-center gap-1">
                  <Trash2 className="w-3 h-3" /> Clear Cart
                </button>
              </div>

              <AnimatePresence>
                {cart.map((item) => (
                  <motion.div
                    key={item.key}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20, transition: { duration: 0.2 } }}
                    className="bg-card border border-border/40 hover:border-primary/20 rounded-sm p-4 flex gap-4 transition-colors"
                  >
                    {/* Image */}
                    <Link to={`/product/${item.product.id}`} className="shrink-0">
                      <div className="w-24 h-28 rounded-sm overflow-hidden bg-muted">
                        <img
                          src={item.product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&q=80'}
                          alt={item.product.name}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    </Link>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[10px] text-primary uppercase tracking-widest">{item.product.category}</p>
                          <Link to={`/product/${item.product.id}`}>
                            <h3 className="font-heading font-bold text-sm hover:text-primary transition-colors">{item.product.name}</h3>
                          </Link>
                          <div className="flex gap-2 mt-1">
                            {item.size && <span className="text-xs text-muted-foreground border border-border/50 px-1.5 py-0.5 rounded-sm">Size: {item.size}</span>}
                            {item.color && <span className="text-xs text-muted-foreground border border-border/50 px-1.5 py-0.5 rounded-sm">{item.color}</span>}
                          </div>
                        </div>
                        <button onClick={() => handleRemove(item)} className="shrink-0 p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-sm transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        {/* Qty */}
                        <div className="flex items-center border border-border/50 rounded-sm">
                          <button
                            onClick={() => updateQty(item.key, item.qty - 1)}
                            className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-sm font-bold">{item.qty}</span>
                          <button
                            onClick={() => updateQty(item.key, item.qty + 1)}
                            className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <p className="font-heading font-bold text-base text-primary">
                          R{(item.product.price * item.qty).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              <Link to="/shop" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mt-4 w-fit">
                <ArrowLeft className="w-4 h-4" /> Continue Shopping
              </Link>
            </div>

            {/* Order summary */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-4">
                <div className="bg-card border border-border/40 rounded-sm p-5">
                  <h3 className="font-heading font-bold text-sm uppercase tracking-wider mb-4 pb-3 border-b border-border/30">Order Summary</h3>
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal ({cartCount} items)</span>
                      <span className="font-semibold">R{cartTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Delivery</span>
                      <span className="text-green-400 font-medium text-xs">Calculated at pickup</span>
                    </div>
                  </div>
                  <div className="flex justify-between font-heading font-bold text-base pt-3 border-t border-border/30 mb-4">
                    <span>Total</span>
                    <span className="text-primary">R{cartTotal.toFixed(2)}</span>
                  </div>
                  <Button
                    onClick={handleCheckout}
                    className="w-full bg-primary hover:bg-primary/80 text-primary-foreground font-heading uppercase tracking-widest text-xs h-12 gap-2"
                  >
                    <ShoppingBag className="w-4 h-4" /> Reserve Now
                  </Button>
                  <p className="text-xs text-muted-foreground text-center mt-3 leading-relaxed">
                    Reserve online · Collect from your nearest vendor
                  </p>
                </div>

                <div className="bg-card border border-border/40 rounded-sm p-4">
                  <h3 className="font-heading font-bold text-xs uppercase tracking-widest mb-3 text-muted-foreground">Need Inspiration?</h3>
                  <Link to="/wishlist">
                    <Button variant="ghost" size="sm" className="w-full justify-between text-sm hover:text-primary h-9">
                      View Wishlist <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                  <Link to="/new-drops">
                    <Button variant="ghost" size="sm" className="w-full justify-between text-sm hover:text-primary h-9">
                      New Drops <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}