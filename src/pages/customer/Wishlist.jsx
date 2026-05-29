import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2, ArrowRight, MoveRight, Share2, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useWishlist } from '@/lib/WishlistContext';
import { useCart } from '@/lib/CartContext';
import { useToast } from '@/components/ui/use-toast';
import GalferingLogo from '@/components/shared/GalferingLogo';
import { motion, AnimatePresence } from 'framer-motion';

export default function Wishlist() {
  const { wishlist, toggle, isWishlisted } = useWishlist();
  const { addToCart, cartCount } = useCart();
  const { toast } = useToast();
  const [moved, setMoved] = useState({});

  const handleMoveToCart = (product) => {
    addToCart(product);
    setMoved(prev => ({ ...prev, [product.id]: true }));
    toast({
      title: 'Moved to cart',
      description: `${product.name} added to your cart.`,
    });
  };

  const handleMoveAllToCart = () => {
    wishlist.forEach(p => addToCart(p));
    toast({
      title: `${wishlist.length} items added to cart`,
      description: 'Your wishlist has been moved to cart.',
    });
  };

  const handleRemove = (product) => {
    toggle(product);
    toast({ title: 'Removed from wishlist', description: product.name });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="relative border-b border-primary/20 bg-black/60 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,hsl(var(--primary)/0.07),transparent_60%)]" />
        <div className="max-w-6xl mx-auto px-4 py-12 relative z-10">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="h-px w-6 bg-primary" />
                <Heart className="w-4 h-4 text-primary" />
                <p className="text-primary text-xs font-bold uppercase tracking-[0.3em]">Saved Items</p>
              </div>
              <h1 className="font-heading text-4xl font-bold tracking-tight">My Wishlist</h1>
              <p className="text-muted-foreground text-sm mt-1">
                {wishlist.length === 0 ? 'No saved items yet' : `${wishlist.length} item${wishlist.length !== 1 ? 's' : ''} saved`}
              </p>
            </div>
            {wishlist.length > 0 && (
              <div className="flex items-center gap-3">
                <Link to="/cart">
                  <Button variant="outline" className="border-border/50 hover:border-primary/50 gap-2 font-heading uppercase tracking-wider text-xs h-10">
                    <ShoppingCart className="w-4 h-4" />
                    Cart ({cartCount})
                  </Button>
                </Link>
                <Button
                  onClick={handleMoveAllToCart}
                  className="bg-primary hover:bg-primary/80 text-primary-foreground font-heading uppercase tracking-wider text-xs h-10 gap-2"
                >
                  <MoveRight className="w-4 h-4" />
                  Move All to Cart
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10">
        {wishlist.length === 0 ? (
          /* ── Empty State ── */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <div className="relative mb-8">
              <GalferingLogo size={64} className="opacity-20 mb-4 mx-auto" />
              <div className="w-20 h-20 rounded-full border border-border/40 flex items-center justify-center mx-auto">
                <Heart className="w-9 h-9 text-muted-foreground/30" />
              </div>
            </div>
            <h2 className="font-heading text-2xl font-bold mb-3">Your wishlist is empty</h2>
            <p className="text-muted-foreground text-sm max-w-sm mb-8 leading-relaxed">
              Browse the collection and tap the heart icon on any product to save it here for later.
            </p>
            <Link to="/shop">
              <Button className="bg-primary hover:bg-primary/80 text-primary-foreground font-heading uppercase tracking-widest px-10 h-12">
                Browse Collection <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* ── Product Grid ── */}
            <div className="lg:col-span-2">
              <AnimatePresence>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {wishlist.map((product, i) => (
                    <motion.div
                      key={product.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                      transition={{ delay: i * 0.06 }}
                      className="bg-card border border-border/40 hover:border-primary/30 rounded-sm overflow-hidden group transition-colors"
                    >
                      {/* Image */}
                      <Link to={`/product/${product.id}`} className="block relative">
                        <div className="aspect-[4/3] overflow-hidden bg-muted relative">
                          <img
                            src={product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80'}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          {product.is_new_drop && (
                            <span className="absolute top-2 left-2 bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-widest px-2 py-0.5">
                              NEW DROP
                            </span>
                          )}
                          {/* Already in cart badge */}
                          {moved[product.id] && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                              <div className="bg-primary/90 text-primary-foreground text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-sm flex items-center gap-2">
                                <ShoppingCart className="w-3.5 h-3.5" /> In Cart
                              </div>
                            </div>
                          )}
                        </div>
                      </Link>

                      {/* Info */}
                      <div className="p-4">
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <div className="min-w-0">
                            <p className="text-[10px] text-primary uppercase tracking-widest font-medium">{product.category}</p>
                            <Link to={`/product/${product.id}`}>
                              <h3 className="font-heading font-bold text-sm mt-0.5 truncate hover:text-primary transition-colors">{product.name}</h3>
                            </Link>
                            <p className="font-heading font-bold text-base text-primary mt-1">R{product.price?.toFixed(2)}</p>
                          </div>
                          <button
                            onClick={() => handleRemove(product)}
                            className="shrink-0 w-8 h-8 flex items-center justify-center rounded-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Sizes */}
                        {product.sizes?.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-3">
                            {product.sizes.slice(0, 5).map(s => (
                              <span key={s} className="text-[10px] border border-border/50 text-muted-foreground px-1.5 py-0.5 rounded-sm uppercase">
                                {s}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleMoveToCart(product)}
                            className="flex-1 bg-primary hover:bg-primary/80 text-primary-foreground font-heading uppercase tracking-wider text-xs h-9 gap-1.5"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            {moved[product.id] ? 'Add Again' : 'Add to Cart'}
                          </Button>
                          <Link to={`/product/${product.id}`}>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-border/50 hover:border-primary/50 h-9 font-heading uppercase tracking-wider text-xs px-3"
                            >
                              View
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </AnimatePresence>
            </div>

            {/* ── Summary Sidebar ── */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-4">
                {/* Wishlist summary */}
                <div className="bg-card border border-border/40 rounded-sm p-5">
                  <h3 className="font-heading font-bold text-sm uppercase tracking-wider mb-4 pb-3 border-b border-border/30">
                    Wishlist Summary
                  </h3>
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Items saved</span>
                      <span className="font-semibold">{wishlist.length}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Total value</span>
                      <span className="font-heading font-bold text-primary">
                        R{wishlist.reduce((s, p) => s + p.price, 0).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <Button
                    onClick={handleMoveAllToCart}
                    className="w-full bg-primary hover:bg-primary/80 text-primary-foreground font-heading uppercase tracking-widest text-xs h-11 gap-2 mb-3"
                  >
                    <MoveRight className="w-4 h-4" /> Move All to Cart
                  </Button>

                  <Link to="/cart" className="block">
                    <Button
                      variant="outline"
                      className="w-full border-border/50 hover:border-primary/50 font-heading uppercase tracking-widest text-xs h-11 gap-2"
                    >
                      <ShoppingCart className="w-4 h-4" /> View Cart ({cartCount})
                    </Button>
                  </Link>
                </div>

                {/* Continue shopping */}
                <div className="bg-card border border-border/40 rounded-sm p-5">
                  <h3 className="font-heading font-bold text-xs uppercase tracking-widest mb-3 text-muted-foreground">
                    Discover More
                  </h3>
                  <div className="space-y-2">
                    <Link to="/new-drops">
                      <Button variant="ghost" size="sm" className="w-full justify-between text-sm font-medium hover:text-primary h-9">
                        New Drops <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
                    <Link to="/shop">
                      <Button variant="ghost" size="sm" className="w-full justify-between text-sm font-medium hover:text-primary h-9">
                        All Products <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Share wishlist teaser */}
                <div className="bg-primary/5 border border-primary/20 rounded-sm p-4 flex items-start gap-3">
                  <Share2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-primary mb-1">Share Your Wishlist</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">Let friends & family know what you want.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}