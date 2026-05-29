import React, { useState, useMemo } from 'react';
import { Search, Sparkles, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';


const CATEGORIES = [
  { id: 'all', label: 'All Designs', emoji: '🌟' },
  { id: 'anime', label: 'Anime', emoji: '🎌' },
  { id: 'minimal', label: 'Minimal', emoji: '⚪' },
  { id: 'vintage', label: 'Vintage', emoji: '📼' },
  { id: 'streetwear', label: 'Streetwear', emoji: '🏙️' },
  { id: 'cyberpunk', label: 'Cyberpunk', emoji: '🌃' },
  { id: 'botanical', label: 'Botanical', emoji: '🌿' },
  { id: 'typography', label: 'Typography', emoji: '𝐀' },
  { id: 'japanese', label: 'Japanese Art', emoji: '⛩️' },
];

const allDesigns = [
  // Anime
  ...Array.from({ length: 6 }, (_, i) => ({
    id: `anime-${i}`,
    category: 'anime',
    title: `Anime Series ${i + 1}`,
    image: `https://picsum.photos/id/${100 + i}/600/800`,
    style: 'Anime',
  })),
  // Minimal
  ...Array.from({ length: 6 }, (_, i) => ({
    id: `min-${i}`,
    category: 'minimal',
    title: `Minimal Mark ${i + 1}`,
    image: `https://picsum.photos/id/${200 + i}/600/800`,
    style: 'Minimal',
  })),
  // Vintage
  ...Array.from({ length: 6 }, (_, i) => ({
    id: `vin-${i}`,
    category: 'vintage',
    title: `Retro Vintage ${i + 1}`,
    image: `https://picsum.photos/id/${300 + i}/600/800`,
    style: 'Vintage',
  })),
  // Streetwear
  ...Array.from({ length: 6 }, (_, i) => ({
    id: `sw-${i}`,
    category: 'streetwear',
    title: `Street Culture ${i + 1}`,
    image: `https://picsum.photos/id/${400 + i}/600/800`,
    style: 'Streetwear',
  })),
  // Add more categories as needed...
];

export default function BrowseAllDesigns() {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredDesigns = useMemo(() => {
    let designs = allDesigns;

    // Filter by category
    if (activeCategory !== 'all') {
      designs = designs.filter(d => d.category === activeCategory);
    }

    // Filter by search
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      designs = designs.filter(d =>
        d.title.toLowerCase().includes(term) ||
        d.style.toLowerCase().includes(term)
      );
    }

    return designs;
  }, [activeCategory, searchTerm]);

  const navigate = useNavigate();

  const handleUseDesign = (design) => {
    // Navigate to studio with this design preloaded
    navigate(`/studio?inspire=${design.id}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h1 className="font-heading text-5xl font-bold tracking-tighter">Browse Designs</h1>
            <p className="text-muted-foreground mt-2 text-lg">
              High-quality ready-to-use designs • Powered by Pinterest curation
            </p>
          </div>
          <Link to="/studio">
            <Button size="lg" className="gap-2">
              Open Design Studio <Sparkles className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-2xl mb-10">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search designs, styles, anime, vintage..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-14 h-14 text-lg bg-card border-border/50 focus:border-primary"
          />
        </div>

        {/* Category Tabs */}
        <div className="flex gap-3 overflow-x-auto pb-6 scrollbar-hide mb-10">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl whitespace-nowrap font-medium transition-all ${
                activeCategory === cat.id
                  ? 'bg-primary text-primary-foreground shadow-lg'
                  : 'bg-card hover:bg-muted border border-border'
              }`}
            >
              <span>{cat.emoji}</span>
              {cat.label}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="mb-6 flex items-center justify-between">
          <p className="text-muted-foreground">
            Showing {filteredDesigns.length} designs
            {activeCategory !== 'all' && ` in ${CATEGORIES.find(c => c.id === activeCategory)?.label}`}
          </p>
        </div>

        {/* Design Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6">
          {filteredDesigns.length > 0 ? (
            filteredDesigns.map((design, index) => (
              <motion.div
                key={design.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className="group bg-card border border-border rounded-3xl overflow-hidden hover:border-primary/50 transition-all hover:shadow-xl"
              >
                <div className="relative aspect-[4/5] overflow-hidden">
                  <img
                    src={design.image}
                    alt={design.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute top-3 right-3">
                    <span className="bg-black/70 text-white text-xs px-2.5 py-1 rounded-full">
                      {design.style}
                    </span>
                  </div>
                </div>

                <div className="p-4">
                  <p className="font-medium line-clamp-2 text-sm">{design.title}</p>
                  <Button
                    onClick={() => handleUseDesign(design)}
                    className="w-full mt-4 gap-2 text-sm"
                    variant="default"
                  >
                    Use This Design
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-full text-center py-20">
              <p className="text-2xl text-muted-foreground">No designs found</p>
              <p className="text-sm mt-2">Try a different search term or category</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}