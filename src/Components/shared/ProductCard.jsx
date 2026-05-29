import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Heart, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useWishlist } from '@/lib/WishlistContext';

export default function ProductCard({ product }) {
  const mainImage = product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80';
  const { toggle, isWishlisted } = useWishlist();
  const wishlisted = isWishlisted(product.id);

  return (
    <Link to={`/product/${product.id}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#0d0d0d] rounded-sm border border-white/5 group-hover:border-primary/40 transition-colors duration-300">
        <img
          src={mainImage}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {product.is_new_drop && (
            <Badge className="bg-primary text-primary-foreground text-[10px] font-bold tracking-wider rounded-none px-2 py-0.5">
              NEW DROP
            </Badge>
          )}
          {product.is_featured && !product.is_new_drop && (
            <Badge className="bg-black/70 text-white border border-primary/40 text-[10px] tracking-wider rounded-none px-2 py-0.5">
              FEATURED
            </Badge>
          )}
        </div>

        {/* Wishlist + bag buttons */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 translate-x-10 group-hover:translate-x-0 transition-transform duration-300">
          <button
            onClick={(e) => { e.preventDefault(); toggle(product); }}
            className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
              wishlisted
                ? 'bg-primary border-primary text-primary-foreground'
                : 'bg-black/70 border-white/10 hover:bg-primary hover:border-primary text-white'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
          </button>
          <button
            onClick={(e) => { e.preventDefault(); }}
            className="w-8 h-8 rounded-full bg-black/70 border border-white/10 flex items-center justify-center hover:bg-primary hover:border-primary transition-colors text-white"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Price hover overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-gradient-to-t from-black to-transparent">
          <p className="text-white font-heading font-bold text-sm">R{product.price?.toFixed(2)}</p>
        </div>
      </div>

      {/* Info */}
      <div className="pt-3 pb-1 px-0.5">
        <p className="text-[10px] text-primary uppercase tracking-[0.2em] font-medium">{product.category}</p>
        <h3 className="font-heading font-semibold text-sm mt-0.5 truncate group-hover:text-primary transition-colors">{product.name}</h3>
        <p className="font-heading font-bold text-sm mt-1">R{product.price?.toFixed(2)}</p>
      </div>
    </Link>
  );
}