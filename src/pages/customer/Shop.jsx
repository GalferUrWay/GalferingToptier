import React, { useState, useMemo } from 'react';

import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import ProductCard from '@/components/shared/ProductCard';
import { Input } from '@/components/ui/input';
import { Search, SlidersHorizontal, X, ChevronDown, ChevronUp, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';

const PRICE_RANGES = [
  { label: 'All Prices', min: 0, max: Infinity },
  { label: 'Under R300', min: 0, max: 300 },
  { label: 'R300 – R600', min: 300, max: 600 },
  { label: 'R600 – R1000', min: 600, max: 1000 },
  { label: 'Over R1000', min: 1000, max: Infinity },
];

const SORT_OPTIONS = [
  { label: 'Newest', value: 'newest' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Name A–Z', value: 'name_asc' },
];

function FilterSection({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-border/40 pb-4 mb-4">
      <button 
        onClick={() => setOpen(!open)} 
        className="flex items-center justify-between w-full mb-3 group"
      >
        <span className="text-xs font-bold uppercase tracking-widest text-foreground/80 group-hover:text-primary transition-colors">
          {title}
        </span>
        {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
      </button>
      {open && children}
    </div>
  );
}

export default function Shop() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [priceRange, setPriceRange] = useState(0);
  const [sort, setSort] = useState('newest');
  const [showNew, setShowNew] = useState(false);
  const [showFeatured, setShowFeatured] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products-all'],
    queryFn: () => base44.entities.Product.filter({ is_active: true }, '-created_date', 100),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => base44.entities.Category.filter({ is_active: true }),
  });

  const range = PRICE_RANGES[priceRange];

  const filtered = useMemo(() => {
    let list = products.filter(p => {
      const matchSearch = !search || p.name?.toLowerCase().includes(search.toLowerCase());
      const matchCat = category === 'all' || p.category === category;
      const matchPrice = p.price >= range.min && p.price <= range.max;
      const matchNew = !showNew || p.is_new_drop;
      const matchFeatured = !showFeatured || p.is_featured;
      return matchSearch && matchCat && matchPrice && matchNew && matchFeatured;
    });

    if (sort === 'price_asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === 'price_desc') list = [...list].sort((a, b) => b.price - a.price);
    else if (sort === 'name_asc') list = [...list].sort((a, b) => a.name?.localeCompare(b.name));

    return list;
  }, [products, search, category, priceRange, sort, showNew, showFeatured]);

  const activeFilterCount = [
    category !== 'all',
    priceRange !== 0,
    showNew,
    showFeatured,
    search.length > 0
  ].filter(Boolean).length;

  const clearAll = () => {
    setSearch('');
    setCategory('all');
    setPriceRange(0);
    setSort('newest');
    setShowNew(false);
    setShowFeatured(false);
  };

  // Pin-like “ready designs” (image URLs). Later this will be powered by a Pinterest pin->image resolver.
  const pinterestDesigns = [
    { id: 1, imageUrl: 'https://picsum.photos/id/1015/600/800', title: 'Vintage Streetwear' },
    { id: 2, imageUrl: 'https://picsum.photos/id/201/600/800', title: 'Minimal Typography' },
    { id: 3, imageUrl: 'https://picsum.photos/id/237/600/800', title: 'Japanese Wave Art' },
    { id: 4, imageUrl: 'https://picsum.photos/id/180/600/800', title: 'Cyberpunk Neon' },
    { id: 5, imageUrl: 'https://picsum.photos/id/251/600/800', title: 'Botanical Illustration' },
    { id: 6, imageUrl: 'https://picsum.photos/id/133/600/800', title: 'Retro 90s Graphic' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* INSPIRATION GALLERY */}
      <div className="bg-zinc-950 py-16 text-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-4xl font-bold font-heading">Inspiration Gallery</h2>
              <p className="text-zinc-400">Ready-to-use designs • Click to start designing</p>
            </div>
            <Button
              variant="outline"
              className="text-white border-white/30 hover:bg-white/10"
              asChild
            >
              <Link to="/browse-designs">Browse All Designs</Link>
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {pinterestDesigns.map((item) => (
              <motion.div
                key={item.id}
                whileHover={{ scale: 1.03 }}
                className="group relative aspect-[4/5] rounded-2xl overflow-hidden cursor-pointer"
                onClick={() => window.location.href = `/studio?inspire=${item.id}`}
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover transition-all group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="text-xs text-white/70">Click to use in studio</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* TRENDING PRODUCTS */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="flex items-end justify-between mb-8">
          <h2 className="text-4xl font-bold font-heading">Trending Right Now</h2>
          <Link to="/shop" className="text-primary flex items-center gap-2 hover:underline">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {products.slice(0, 8).map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>

      {/* FULL SHOP WITH FILTERS */}
      <div className="max-w-7xl mx-auto px-4 pb-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs text-primary uppercase tracking-widest">STORE</p>
            <h2 className="text-4xl font-bold font-heading">All Products</h2>
          </div>

          <div className="flex items-center gap-3">
            {activeFilterCount > 0 && (
              <button onClick={clearAll} className="text-sm text-destructive hover:underline flex items-center gap-1">
                <X className="w-4 h-4" /> Clear ({activeFilterCount})
              </button>
            )}
            <Button variant="outline" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <SlidersHorizontal className="w-4 h-4 mr-2" />
              Filters
            </Button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search t-shirts, hoodies, posters..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-12 h-14 text-lg bg-card"
          />
        </div>

        <div className="flex gap-8">
          {/* Sidebar Filters */}
          <AnimatePresence>
            {sidebarOpen && (
              <motion.aside
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 240 }}
                exit={{ opacity: 0, width: 0 }}
                className="shrink-0"
              >
                <div className="sticky top-24">
                  <FilterSection title="Category">
                    <div className="space-y-1">
                      {[{ name: 'All', val: 'all' }, ...categories.map(c => ({ name: c.name, val: c.name }))].map(c => (
                        <button
                          key={c.val}
                          onClick={() => setCategory(c.val)}
                          className={`w-full text-left text-sm px-3 py-1.5 rounded-sm transition-colors ${
                            category === c.val ? 'bg-primary/15 text-primary font-semibold' : 'text-muted-foreground hover:text-foreground hover:bg-muted/40'
                          }`}
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  </FilterSection>

                  <FilterSection title="Price Range">
                    <div className="space-y-1">
                      {PRICE_RANGES.map((r, i) => (
                        <button
                          key={i}
                          onClick={() => setPriceRange(i)}
                          className={`w-full text-left text-sm px-3 py-1.5 rounded-sm transition-colors ${
                            priceRange === i ? 'bg-primary/15 text-primary font-semibold' : 'text-muted-foreground hover:text-foreground hover:bg-muted/40'
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </FilterSection>

                  <FilterSection title="Sort By">
                    <div className="space-y-1">
                      {SORT_OPTIONS.map(s => (
                        <button
                          key={s.value}
                          onClick={() => setSort(s.value)}
                          className={`w-full text-left text-sm px-3 py-1.5 rounded-sm transition-colors ${
                            sort === s.value ? 'bg-primary/15 text-primary font-semibold' : 'text-muted-foreground hover:text-foreground hover:bg-muted/40'
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </FilterSection>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>

          {/* Product Grid */}
          <div className="flex-1">
            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {Array(12).fill(0).map((_, i) => (
                  <div key={i} className="aspect-[3/4] bg-muted rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-2xl font-medium">No products found</p>
                <button onClick={clearAll} className="mt-4 text-primary underline">Clear filters</button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {filtered.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}