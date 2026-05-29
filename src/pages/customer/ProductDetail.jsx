import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, ShoppingBag, Check, ArrowLeft, Star, Package, Truck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import { useWishlist } from '@/lib/WishlistContext';
import ProductMediaGallery from '@/components/product/ProductMediaGallery';

export default function ProductDetail() {
  const productId = window.location.pathname.split('/product/')[1];
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const { toast } = useToast();
  const navigate = useNavigate();
  const { toggle, isWishlisted } = useWishlist();

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', productId],
    queryFn: async () => {
      const results = await base44.entities.Product.filter({ id: productId });
      return results[0];
    },
    enabled: !!productId,
  });

  const { data: productMedia = [] } = useQuery({
    queryKey: ['product-media', productId],
    queryFn: () => base44.entities.ProductMedia.filter({ product_id: productId }, 'position', 50),
    enabled: !!productId,
  });

  // Build media array: ProductMedia records first (preferred), fallback to legacy images array
  const mediaItems = productMedia.length > 0
    ? [...productMedia].sort((a, b) => a.position - b.position)
    : (product?.images || []).map((url, i) => ({ id: i, type: 'image', url, position: i + 1 }));

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="aspect-square bg-muted rounded-sm animate-pulse" />
          <div className="space-y-4">
            <div className="h-4 bg-muted rounded w-1/3 animate-pulse" />
            <div className="h-10 bg-muted rounded w-2/3 animate-pulse" />
            <div className="h-8 bg-muted rounded w-1/4 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) return <div className="text-center py-20 text-muted-foreground">Product not found</div>;

  const images = product.images?.length > 0 ? product.images : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80'];
  const wishlisted = isWishlisted(product.id);

  const handleReserve = () => {
    if (product.sizes?.length > 0 && !selectedSize) {
      toast({ title: "Please select a size", variant: "destructive" });
      return;
    }
    toast({
      title: "Added to reservation!",
      description: `${product.name}${selectedSize ? ` · ${selectedSize}` : ''} has been reserved.`,
    });
  };

  const handleWishlist = () => {
    toggle(product);
    toast({
      title: wishlisted ? "Removed from wishlist" : "Added to wishlist",
      description: wishlisted ? `${product.name} removed.` : `${product.name} saved!`,
    });
  };

  return (
    <div className="bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Back */}
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-8 transition-colors group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back
        </button>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-16">
          {/* ── Media Gallery ── */}
          <div>
            <ProductMediaGallery media={mediaItems} productName={product.name} />
          </div>

          {/* ── Details ── */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <p className="text-xs text-primary uppercase tracking-[0.25em] font-medium">{product.category}</p>
                {product.is_new_drop && (
                  <Badge className="bg-primary text-primary-foreground text-[10px] tracking-widest rounded-none">NEW DROP</Badge>
                )}
              </div>
              <h1 className="font-heading text-3xl md:text-4xl font-bold tracking-tight">{product.name}</h1>

              <div className="flex items-center gap-3 mt-3">
                <p className="font-heading text-3xl font-bold text-primary">R{product.price?.toFixed(2)}</p>
                {product.cost_price && product.price > product.cost_price && (
                  <p className="text-sm text-muted-foreground line-through">R{(product.price * 1.2).toFixed(2)}</p>
                )}
              </div>

              {/* Stars */}
              <div className="flex items-center gap-1.5 mt-2">
                {Array(5).fill(0).map((_, j) => <Star key={j} className="w-3.5 h-3.5 text-primary fill-primary" />)}
                <span className="text-xs text-muted-foreground ml-1">4.9 (24 reviews)</span>
              </div>
            </div>

            <p className="text-muted-foreground text-sm leading-relaxed">{product.description}</p>

            {/* Sizes */}
            {product.sizes?.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold uppercase tracking-wider">Size</p>
                  <button className="text-xs text-primary hover:underline">Size Guide</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map(size => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`w-12 h-12 rounded-sm border text-sm font-bold uppercase transition-all ${
                        selectedSize === size
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border hover:border-primary/60 text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Colors */}
            {product.colors?.length > 0 && (
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider mb-2">
                  Color {selectedColor && <span className="text-muted-foreground font-normal normal-case tracking-normal">— {selectedColor}</span>}
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map(color => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-4 py-2 rounded-sm border text-sm font-medium transition-all ${
                        selectedColor === color
                          ? 'border-primary bg-primary/10 text-primary font-semibold'
                          : 'border-border hover:border-primary/40 text-muted-foreground'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* CTA */}
            <div className="flex gap-3 pt-2 flex-wrap">
              <Button
                size="lg"
                className="flex-1 bg-primary hover:bg-primary/80 text-primary-foreground font-heading tracking-widest uppercase h-12"
                onClick={handleReserve}
              >
                <ShoppingBag className="w-4 h-4 mr-2" /> Reserve Now
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleWishlist}
                className={`h-12 w-12 shrink-0 border-border/50 hover:border-primary/50 transition-colors ${wishlisted ? 'text-primary border-primary' : ''}`}
              >
                <Heart className={`w-5 h-5 ${wishlisted ? 'fill-primary' : ''}`} />
              </Button>
            </div>
            <Link to={`/studio?product=${product.id}`}>
              <Button size="lg" variant="outline" className="w-full h-11 border-primary/30 text-primary hover:bg-primary/10 font-heading tracking-widest uppercase text-sm gap-2">
                🎨 Customize This Product
              </Button>
            </Link>

            {/* Assurance */}
            <div className="bg-card border border-border/30 rounded-sm p-4 space-y-3">
              {[
                { icon: Check, text: `In stock: ${product.total_stock || 0} units`, color: 'text-green-500' },
                { icon: Package, text: 'Reserve & collect from vendor', color: 'text-primary' },
                { icon: Truck, text: 'Nationwide delivery available', color: 'text-primary' },
                { icon: Check, text: `SKU: ${product.sku || 'N/A'}`, color: 'text-muted-foreground' },
              ].map(({ icon: Icon, text, color }, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Icon className={`w-4 h-4 ${color} shrink-0`} />
                  {text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}