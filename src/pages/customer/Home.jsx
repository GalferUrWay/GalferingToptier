import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  ArrowRight,
  Zap,
  Shield,
  Truck,
  Star,
  Flame,
  Palette,
  Share2,
  QrCode,
  FileText,
  BarChart,
  Smartphone,
  ShoppingBag,
  Sparkles,
  Instagram,
  Twitter,
  Facebook,
  ChevronRight,
  Globe,
  Layers,
  Image as ImageIcon,
  Send,
  Eye
} from 'lucide-react';
import ProductCard from '@/components/shared/ProductCard';
import GalferingLogo from '@/components/shared/GalferingLogo';
import { motion } from 'framer-motion';

// -----------------------------------------------------------------------------
// Animation variants (consistent with original)
// -----------------------------------------------------------------------------
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 40 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay },
});

const inView = (delay = 0) => ({
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-50px" },
  transition: { duration: 0.6, delay },
});

// -----------------------------------------------------------------------------
// Header Component
// -----------------------------------------------------------------------------
const Header = () => {
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-background/90 backdrop-blur-lg border-b border-primary/10 py-3"
          : "bg-transparent py-5"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <GalferingLogo size={40} className="group-hover:scale-105 transition-transform" />
          <span className="font-heading font-bold text-xl tracking-tight text-white hidden sm:inline-block">
            GALFERING
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {['Shop', 'New Drops', 'Studio', 'Stories', 'Community'].map((item) => (
            <Link
              key={item}
              to={item === 'Shop' ? '/shop' : item === 'New Drops' ? '/new-drops' : item === 'Studio' ? '/studio' : item === 'Stories' ? '/stories' : '/community'}
              className="text-sm font-medium text-white/70 hover:text-primary transition-colors uppercase tracking-wider"
            >
              {item}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <Link to="/account">
            <Button variant="ghost" size="sm" className="text-white/70 hover:text-primary">
              Account
            </Button>
          </Link>
          <Link to="/cart">
            <Button size="sm" className="bg-primary hover:bg-primary/80 text-primary-foreground">
              Cart (0)
            </Button>
          </Link>
        </div>
      </div>
    </motion.header>
  );
};

// -----------------------------------------------------------------------------
// Footer Component
// -----------------------------------------------------------------------------
const Footer = () => {
  return (
    <footer className="border-t border-primary/10 bg-black/40 backdrop-blur-sm pt-16 pb-8 mt-20">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          <div className="lg:col-span-1">
            <GalferingLogo size={56} className="mb-4" />
            <p className="text-sm text-muted-foreground leading-relaxed">
              Built different. Premium streetwear for the bold. Limited drops, unmatched quality.
            </p>
            <div className="flex gap-3 mt-4">
              <a href="#" className="text-white/40 hover:text-primary transition-colors"><Instagram size={18} /></a>
              <a href="#" className="text-white/40 hover:text-primary transition-colors"><Twitter size={18} /></a>
              <a href="#" className="text-white/40 hover:text-primary transition-colors"><Facebook size={18} /></a>
            </div>
          </div>

          <div>
            <h4 className="font-heading font-bold text-sm uppercase tracking-wider mb-4">Shop</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/shop" className="hover:text-primary transition-colors">All Products</Link></li>
              <li><Link to="/new-drops" className="hover:text-primary transition-colors">New Drops</Link></li>
              <li><Link to="/trending" className="hover:text-primary transition-colors">Trending</Link></li>
              <li><Link to="/limited" className="hover:text-primary transition-colors">Limited Edition</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-bold text-sm uppercase tracking-wider mb-4">Studio</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/studio" className="hover:text-primary transition-colors">Design Your Own</Link></li>
              <li><Link to="/gallery" className="hover:text-primary transition-colors">Community Gallery</Link></li>
              <li><Link to="/custom" className="hover:text-primary transition-colors">Custom Orders</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-bold text-sm uppercase tracking-wider mb-4">Resources</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/stories" className="hover:text-primary transition-colors">Stories</Link></li>
              <li><Link to="/faq" className="hover:text-primary transition-colors">FAQ</Link></li>
              <li><Link to="/shipping" className="hover:text-primary transition-colors">Shipping</Link></li>
              <li><Link to="/returns" className="hover:text-primary transition-colors">Returns</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-bold text-sm uppercase tracking-wider mb-4">Newsletter</h4>
            <p className="text-xs text-muted-foreground mb-3">Get early access to drops & exclusive releases.</p>
            <div className="flex">
              <input type="email" placeholder="Email" className="bg-black/50 border border-primary/20 rounded-l-sm px-3 py-2 text-sm w-full focus:outline-none focus:border-primary" />
              <Button size="sm" className="rounded-l-none bg-primary hover:bg-primary/80"><Send size={14} /></Button>
            </div>
          </div>
        </div>

        <div className="border-t border-primary/10 pt-8 text-center text-xs text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Galfering. Built Different. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

// -----------------------------------------------------------------------------
// Section: System Workflow (Master Flow)
// -----------------------------------------------------------------------------


// -----------------------------------------------------------------------------
// Section: System Workflow (Master Flow)
// -----------------------------------------------------------------------------
const SystemWorkflowSection = () => {
  const steps = [
    { icon: Layers, title: "Admin/Vendor", desc: "Create products with images, price, description" },
    { icon: ImageIcon, title: "Auto-Generate", desc: "Product page, share image with QR, social links" },
    { icon: Sparkles, title: "Content Blocks", desc: "Story / Trending / Drop appear dynamically" },
    { icon: ShoppingBag, title: "Customer Flow", desc: "Discover, buy, design, or read stories" },
  ];

  return (
    <section className="py-20 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
      <div className="max-w-7xl mx-auto px-4">
        <motion.div {...inView()} className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-3">
            <div className="w-8 h-px bg-primary" />
            <span className="text-xs font-bold text-primary uppercase tracking-[0.3em]">Master System Flow</span>
            <div className="w-8 h-px bg-primary" />
          </div>
          <h2 className="font-heading text-4xl md:text-5xl font-bold tracking-tight">From Creation to Conversion</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto mt-4">
            Full control from admin to customer — automated product pages, hidden links, and seamless checkout.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, idx) => (
            <motion.div
              key={step.title}
              {...inView(idx * 0.1)}
              className="relative bg-card/40 backdrop-blur-sm border border-primary/10 rounded-sm p-6 text-center group hover:border-primary/30 transition-all"
            >
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                {idx + 1}
              </div>
              <step.icon className="w-10 h-10 text-primary mx-auto mb-4 mt-2" />
              <h3 className="font-heading font-bold text-lg mb-2">{step.title}</h3>
              <p className="text-sm text-muted-foreground">{step.desc}</p>
              {idx < steps.length - 1 && (
                <ChevronRight className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary/30" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// -----------------------------------------------------------------------------
// Section: Social Pipeline (Hidden Links + QR)
// -----------------------------------------------------------------------------
const SocialPipelineSection = () => {
  return (
    <section className="py-20 bg-card/20 border-y border-primary/10">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div {...inView()}>
            <div className="flex items-center gap-3 mb-4">
              <Share2 className="w-5 h-5 text-primary" />
              <span className="text-xs font-bold text-primary uppercase tracking-[0.3em]">Social Pipeline</span>
            </div>
            <h2 className="font-heading text-4xl font-bold tracking-tight mb-4">
              Hidden Link Technology
            </h2>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              Every product automatically generates a share image with embedded QR and hidden redirect. 
              Post on Instagram, WhatsApp, Pinterest — users always land directly on your product page.
              No raw links. Maximum conversion.
            </p>
            <ul className="space-y-3 mb-8">
              {[
                { icon: Instagram, text: "Auto post to Instagram story with product preview" },
                { icon: QrCode, text: "QR code embedded — scan & buy instantly" },
                { icon: Smartphone, text: "WhatsApp share — hidden link cloaking" },
              ].map((item) => (
                <li key={item.text} className="flex items-center gap-3 text-sm">
                  <item.icon className="w-4 h-4 text-primary" />
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
            <Button variant="outline" className="border-primary/30 hover:bg-primary/10">
              Learn Social Pipeline <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </motion.div>

          <motion.div {...inView(0.2)} className="relative">
            <div className="bg-black/40 border border-primary/20 rounded-sm p-6 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                    <Globe className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-xs font-mono text-primary">galfering.com/p/limited-001</span>
                </div>
                <Share2 className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="flex gap-4">
                <div className="w-24 h-24 bg-white/5 border border-primary/20 rounded-sm flex items-center justify-center">
                  <QrCode className="w-12 h-12 text-primary/60" />
                </div>
                <div>
                  <p className="text-sm font-medium">Limited Edition 001</p>
                  <p className="text-xs text-muted-foreground">Scan to shop → hidden redirect</p>
                  <div className="flex gap-2 mt-2">
                    <span className="text-[10px] bg-primary/10 px-2 py-0.5 rounded-full">Instagram</span>
                    <span className="text-[10px] bg-primary/10 px-2 py-0.5 rounded-full">WhatsApp</span>
                    <span className="text-[10px] bg-primary/10 px-2 py-0.5 rounded-full">Pinterest</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

// -----------------------------------------------------------------------------
// Section: Content Stories (Article + Product Linking)
// -----------------------------------------------------------------------------
const ContentStoriesSection = () => {
  const stories = [
    {
      title: "The Making of 'Built Different'",
      excerpt: "How our embroidery process redefines streetwear culture.",
      productLink: "/product/sample",
      image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=600&q=80",
      tag: "Behind the Brand"
    },
    {
      title: "Why Limited Drops Matter",
      excerpt: "Scarcity creates desire — inside our drop philosophy.",
      productLink: "/product/sample2",
      image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&q=80",
      tag: "Culture"
    },
    {
      title: "From Street to Studio",
      excerpt: "Design your own: the AI-powered custom studio.",
      productLink: "/studio",
      image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&q=80",
      tag: "Innovation"
    }
  ];

  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-4">
        <motion.div {...inView()} className="flex items-end justify-between mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <FileText className="w-4 h-4 text-primary" />
              <p className="text-xs font-bold text-primary uppercase tracking-[0.3em]">Content / Article Flow</p>
            </div>
            <h2 className="font-heading text-4xl font-bold tracking-tight">Stories That Convert</h2>
            <p className="text-muted-foreground max-w-2xl mt-2">Every article links to products — turning readers into buyers.</p>
          </div>
          <Link to="/stories" className="text-sm font-medium text-primary hover:underline flex items-center gap-1">
            All Stories <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stories.map((story, idx) => (
            <motion.div key={story.title} {...inView(idx * 0.1)} className="group cursor-pointer">
              <Link to={story.productLink}>
                <div className="relative overflow-hidden rounded-sm border border-primary/10 group-hover:border-primary/30 transition-all">
                  <div className="aspect-[4/3] overflow-hidden">
                    <img src={story.image} alt={story.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-sm px-2 py-0.5 rounded-sm text-[10px] text-primary uppercase tracking-wider">
                    {story.tag}
                  </div>
                  <div className="p-5 bg-card/40">
                    <h3 className="font-heading font-bold text-lg mb-2 group-hover:text-primary transition-colors">{story.title}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{story.excerpt}</p>
                    <div className="flex items-center text-xs text-primary font-medium">
                      Shop Featured Product <ArrowRight className="w-3 h-3 ml-1" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// -----------------------------------------------------------------------------
// Section: Design Studio (AI Flow)
// -----------------------------------------------------------------------------
const DesignStudioSection = () => {
  return (
    <section className="py-20 bg-gradient-to-r from-primary/5 via-transparent to-accent/5">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div {...inView()} className="order-2 md:order-1">
            <div className="flex items-center gap-3 mb-4">
              <Palette className="w-5 h-5 text-primary" />
              <span className="text-xs font-bold text-primary uppercase tracking-[0.3em]">AI Design Studio</span>
            </div>
            <h2 className="font-heading text-4xl font-bold tracking-tight mb-4">
              Design Your Own. <br />Share. Order.
            </h2>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              Step into the studio: create custom embroidery, upload artwork, or use AI templates.
              Save your design, share a link, or order instantly. Your vision, manufactured.
            </p>
            <ul className="space-y-2 mb-8">
              <li className="flex items-center gap-2 text-sm"><Sparkles className="w-4 h-4 text-primary" /> AI-powered design suggestions</li>
              <li className="flex items-center gap-2 text-sm"><Share2 className="w-4 h-4 text-primary" /> Share design links — friends can order too</li>
              <li className="flex items-center gap-2 text-sm"><ShoppingBag className="w-4 h-4 text-primary" /> Direct checkout from studio</li>
            </ul>
            <Link to="/studio">
              <Button size="lg" className="bg-primary hover:bg-primary/80">
                Launch Studio <Palette className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </motion.div>
          <motion.div {...inView(0.2)} className="order-1 md:order-2">
            <div className="relative">
              <div className="absolute -inset-4 bg-primary/20 blur-3xl rounded-full" />
              <div className="relative bg-black/60 border border-primary/20 rounded-sm p-6 backdrop-blur-sm">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs text-primary">Live Preview</span>
                  <div className="flex gap-1">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    <div className="w-2 h-2 rounded-full bg-yellow-500" />
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                  </div>
                </div>
                <div className="bg-white/5 rounded-sm p-4 text-center">
                  <GalferingLogo size={80} className="mx-auto mb-3 opacity-70" />
                  <p className="text-xs font-mono">Your custom design here</p>
                  <div className="mt-3 flex justify-center gap-2">
                    <Button size="sm" variant="outline" className="text-xs">Save</Button>
                    <Button size="sm" className="text-xs bg-primary">Order</Button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

// -----------------------------------------------------------------------------
// Section: Data Flow & Trending Score
// -----------------------------------------------------------------------------
const DataFlowSection = () => {
  return (
    <section className="py-20 border-y border-primary/10">
      <div className="max-w-7xl mx-auto px-4">
        <motion.div {...inView()} className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-3">
            <BarChart className="w-4 h-4 text-primary" />
            <span className="text-xs font-bold text-primary uppercase tracking-[0.3em]">Data Flow Intelligence</span>
          </div>
          <h2 className="font-heading text-4xl font-bold tracking-tight">Trending Score Algorithm</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto mt-2">
            Every click, order, and share powers our trending section — fully automated.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          <motion.div {...inView(0)} className="bg-card/40 border border-primary/10 rounded-sm p-6 text-center">
            <Eye className="w-8 h-8 text-primary mx-auto mb-3" />
            <div className="text-3xl font-bold text-white">1x</div>
            <p className="text-xs text-muted-foreground mt-1">Click</p>
          </motion.div>
          <motion.div {...inView(0.1)} className="bg-card/40 border border-primary/10 rounded-sm p-6 text-center relative">
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-primary/20 px-2 py-0.5 rounded-full text-[10px] text-primary font-bold">Weighted</div>
            <ShoppingBag className="w-8 h-8 text-primary mx-auto mb-3" />
            <div className="text-3xl font-bold text-white">3x</div>
            <p className="text-xs text-muted-foreground mt-1">Order</p>
          </motion.div>
          <motion.div {...inView(0.2)} className="bg-card/40 border border-primary/10 rounded-sm p-6 text-center">
            <Share2 className="w-8 h-8 text-primary mx-auto mb-3" />
            <div className="text-3xl font-bold text-white">2x</div>
            <p className="text-xs text-muted-foreground mt-1">Share</p>
          </motion.div>
        </div>

        <motion.div {...inView(0.3)} className="mt-8 bg-black/30 border border-primary/10 rounded-sm p-5 text-center">
          <p className="text-sm font-mono text-primary">Trending Score = (clicks × 1) + (orders × 3) + (shares × 2)</p>
          <p className="text-xs text-muted-foreground mt-2">Automatically sorts your homepage & discover sections</p>
        </motion.div>
      </div>
    </section>
  );
};

// -----------------------------------------------------------------------------
// MAIN HOME COMPONENT
// -----------------------------------------------------------------------------
export default function Home() {
  const { data: featuredDrops = [] } = useQuery({
    queryKey: ['products-featured'],
    queryFn: () => base44.entities.Product.filter({ is_featured: true, is_active: true }, '-created_date', 8),
  });

  const { data: newDrops = [] } = useQuery({
    queryKey: ['products-new-drops'],
    queryFn: () => base44.entities.Product.filter({ is_new_drop: true, is_active: true }, '-created_date', 4),
  });

  const { data: trendingCandidates = [] } = useQuery({
    queryKey: ['products-trending-home'],
    queryFn: () => base44.entities.Product.filter({ is_active: true }, '-created_date', 24),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories-home'],
    queryFn: () => base44.entities.Category.filter({ is_active: true }),
  });

  const featuredDropPrimary = newDrops[0] || featuredDrops[0] || null;

  const trendingProducts = (trendingCandidates || [])
    .slice()
    .sort((a, b) => {
      const aScore = (a?.is_featured ? 10 : 0) + (a?.is_new_drop ? 3 : 0);
      const bScore = (b?.is_featured ? 10 : 0) + (b?.is_new_drop ? 3 : 0);
      return bScore - aScore;
    })
    .slice(0, 6);

  return (
    <div className="bg-background overflow-x-hidden relative">
      {/* BACKGROUND ANIMATED LOGO (centered) */}
      <motion.div
        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] max-w-[800px] max-h-[800px] pointer-events-none z-0 opacity-[0.04]"
        animate={{ rotate: 360, scale: [0.98, 1, 0.98] }}
        transition={{ repeat: Infinity, duration: 25, ease: "linear" }}
      >
        <GalferingLogo size="100%" className="w-full h-full" />
      </motion.div>

      {/* MAIN CONTENT - HIGHER Z-INDEX */}
      <div className="relative z-10">
        <Header />

        {/* HERO SECTION (original style + enhanced) */}
        <section className="relative min-h-screen flex items-center overflow-hidden pt-28">
          <div className="absolute inset-0">


            <img
              src="https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=1800&q=90"
              alt="Hero"
              className="w-full h-full object-cover opacity-25"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/50 to-background" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 w-full py-32">
            <div className="grid md:grid-cols-2 gap-10 items-center">
              <div className="flex flex-col items-center text-center">
                <div className="absolute inset-0 pointer-events-none rounded-[24px] bg-gradient-to-r from-primary/20 via-white/5 to-accent/20 opacity-30 blur-2xl" />
                <motion.div {...fadeUp(0)} className="flex items-center justify-center gap-3 mb-6">
                  <div className="h-px w-10 bg-primary" />
                  <span className="text-primary text-xs font-medium uppercase tracking-[0.35em]">Limited Edition 001</span>
                </motion.div>

                <motion.div {...fadeUp(0.1)} className="flex justify-center">
                  <GalferingLogo size={72} className="mb-6 drop-shadow-2xl" />
                </motion.div>

                <motion.h1
                  {...fadeUp(0.2)}
                  className="font-heading text-6xl md:text-8xl font-bold text-white leading-[0.9] mb-6 tracking-tight"
                >
                  BUILT<br />
                  <span className="text-primary">DIFFERENT</span>
                </motion.h1>

                <motion.p {...fadeUp(0.3)} className="text-white/60 text-sm mb-3 uppercase tracking-[0.2em]">
                  Made to stand out
                </motion.p>

                <motion.p {...fadeUp(0.35)} className="text-white/45 text-sm mb-10 max-w-sm leading-relaxed">
                  Premium embroidery. 100% cotton. Oversized fit. Each piece is a statement.
                </motion.p>

                <motion.div {...fadeUp(0.45)} className="flex flex-wrap gap-4 justify-center">
                  <Link to="/shop">
                    <Button size="lg" className="bg-primary hover:bg-primary/80 text-primary-foreground px-10 font-heading tracking-widest uppercase text-sm h-12">
                      Shop Now <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                  <Link to="/new-drops">
                    <Button size="lg" variant="outline" className="border-primary/40 text-primary hover:bg-primary/10 px-10 font-heading tracking-widest uppercase text-sm h-12">
                      <Zap className="w-4 h-4 mr-2" /> New Drops
                    </Button>
                  </Link>
                </motion.div>
              </div>

              {newDrops[0] && (
                <motion.div {...fadeUp(0.4)} className="hidden md:block text-left">
                  <div className="relative">
                    <div className="absolute -inset-4 bg-primary/5 blur-2xl rounded-full" />
                    <Link to={`/product/${newDrops[0].id}`} className="block relative">
                      <div className="aspect-[3/4] max-w-xs ml-auto overflow-hidden rounded-sm border border-primary/20">
                        <img src={newDrops[0].images?.[0]} alt={newDrops[0].name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
                      </div>
                      <div className="absolute bottom-4 left-4 right-4 bg-black/80 backdrop-blur-sm border border-primary/20 rounded-sm p-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-[10px] text-primary uppercase tracking-widest">New Drop</p>
                            <p className="font-heading font-bold text-sm">{newDrops[0].name}</p>
                          </div>
                          <p className="font-heading font-bold text-primary">R{newDrops[0].price?.toFixed(2)}</p>
                        </div>
                      </div>
                    </Link>
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          <motion.div animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/30">
            <div className="w-px h-10 bg-gradient-to-b from-white/30 to-transparent" />
            <p className="text-xs tracking-widest uppercase">Scroll</p>
          </motion.div>
        </section>

        {/* ADDITIONAL SCOPE SECTIONS (LONGER PAGE, FULL EXPRESSION) */}
        <section className="max-w-7xl mx-auto px-4">
          <SystemWorkflowSection />
          <SocialPipelineSection />
          <ContentStoriesSection />
          <DesignStudioSection />
          <DataFlowSection />
        </section>

        {/* ORIGINAL PRODUCT SECTIONS (PRESERVED) */}
        {featuredDropPrimary && (
          <section className="max-w-7xl mx-auto px-4 py-20">
            <div className="grid md:grid-cols-2 gap-10 items-center">
              <div className="relative overflow-hidden rounded-sm border border-primary/20 bg-card">
                <div className="aspect-[4/3]">
                  <img src={featuredDropPrimary.images?.[0]} alt={featuredDropPrimary.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-6">
                  <p className="text-xs text-primary uppercase tracking-widest">Featured Drop</p>
                  <h3 className="font-heading text-3xl font-bold mt-2">{featuredDropPrimary.name}</h3>
                  <p className="text-sm text-muted-foreground mt-2 max-w-md">{featuredDropPrimary.description || 'Limited edition design. Reserve now.'}</p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link to={`/product/${featuredDropPrimary.id}`}>
                      <Button size="lg" className="bg-primary hover:bg-primary/80">Shop Now <ArrowRight className="w-4 h-4 ml-2" /></Button>
                    </Link>
                  </div>
                </div>
              </div>
              <div className="flex flex-col justify-center">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-1 h-10 bg-primary rounded-full" />
                  <div>
                    <p className="text-xs font-bold text-primary uppercase tracking-[0.3em]">The Story</p>
                    <p className="text-sm text-muted-foreground">Built for the ones who stand apart.</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  {[
                    { icon: Star, label: '100% Cotton', sub: 'Premium quality' },
                    { icon: Shield, label: 'Limited Edition', sub: 'Exclusive drops' },

                  ].map(({ icon: Icon, label, sub }) => (
                    <div key={label} className="flex items-center gap-3 px-4 py-4 rounded-sm border border-border/40 bg-card/40">
                      <Icon className="w-4 h-4 text-primary shrink-0" />
                      <div><p className="text-xs font-bold uppercase tracking-wider">{label}</p><p className="text-[11px] text-muted-foreground">{sub}</p></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {trendingProducts.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 py-20">
            <div className="flex items-end justify-between mb-10">
              <div><div className="flex items-center gap-3 mb-2"><Flame className="w-4 h-4 text-primary" /><p className="text-xs font-bold text-primary uppercase tracking-[0.3em]">Trending Now</p></div><h2 className="font-heading text-4xl font-bold tracking-tight">Most People Want</h2></div>
              <Link to="/shop" className="text-sm font-medium text-primary hover:underline flex items-center gap-1">Shop All <ArrowRight className="w-4 h-4" /></Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4">
              {trendingProducts.map((p) => (<ProductCard key={p.id} product={p} />))}
            </div>
          </section>
        )}

        {newDrops.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 py-20">
            <div className="flex items-end justify-between mb-10">
              <div><div className="flex items-center gap-3 mb-2"><Flame className="w-4 h-4 text-primary" /><p className="text-xs font-bold text-primary uppercase tracking-[0.3em]">Just Arrived</p></div><h2 className="font-heading text-4xl font-bold tracking-tight">New Drops</h2></div>
              <Link to="/new-drops" className="text-sm font-medium text-primary hover:underline flex items-center gap-1">View All <ArrowRight className="w-4 h-4" /></Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {newDrops.map((p) => (<ProductCard key={p.id} product={p} />))}
            </div>
          </section>
        )}

        {categories.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 pb-20">
            <div className="mb-10"><div className="flex items-center gap-3 mb-2"><div className="w-1 h-7 bg-accent rounded-full" /><p className="text-xs font-bold text-muted-foreground uppercase tracking-[0.3em]">Browse by</p></div><h2 className="font-heading text-4xl font-bold tracking-tight">Categories</h2></div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {categories.slice(0, 8).map((cat) => (
                <Link key={cat.id} to="/shop" className="group block">
                  <div className="relative aspect-square overflow-hidden rounded-sm border border-border/30 group-hover:border-primary/40 transition-colors bg-card">
                    {cat.image_url ? <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-all" /> : <div className="w-full h-full bg-gradient-to-br from-primary/5 to-primary/15 flex items-center justify-center"><GalferingLogo size={48} className="opacity-30" /></div>}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4"><p className="font-heading font-bold text-sm text-white uppercase tracking-wider">{cat.name}</p><p className="text-[10px] text-primary mt-0.5 flex items-center gap-1">Shop Now <ArrowRight className="w-3 h-3" /></p></div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="border-y border-primary/20 bg-card/30 py-14">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-10"><p className="text-xs text-primary uppercase tracking-[0.3em] font-medium mb-2">Community</p><h2 className="font-heading text-3xl font-bold">Worn by the Bold</h2></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { quote: '"Hands down the best streetwear I\'ve owned. Quality is unmatched."', name: 'Sipho M.', location: 'Johannesburg' },
                { quote: '"The embroidery on the hoodie is insane. Gets compliments everywhere."', name: 'Lerato K.', location: 'Cape Town' },
                { quote: '"Finally a local brand that competes globally. Galfering is different."', name: 'Kabelo T.', location: 'Pretoria' },
              ].map((r) => (
                <div key={r.name} className="bg-card border border-border/40 rounded-sm p-6">
                  <div className="flex gap-0.5 mb-4">{Array(5).fill(0).map((_, j) => (<Star key={j} className="w-3.5 h-3.5 text-primary fill-primary" />))}</div>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4 italic">{r.quote}</p>
                  <div><p className="font-heading font-bold text-sm">{r.name}</p><p className="text-xs text-muted-foreground">{r.location}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="relative py-20 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/5" />
          <div className="relative z-10 max-w-3xl mx-auto px-4 text-center">
            <GalferingLogo size={56} className="mx-auto mb-6 opacity-90" />
            <p className="text-xs text-primary uppercase tracking-[0.4em] font-medium mb-3">Exclusive Access</p>
            <h2 className="font-heading text-4xl md:text-5xl font-bold mb-4 tracking-tight">Be Chosen.<br />Reserve Today.</h2>
            <p className="text-muted-foreground text-sm mb-8 max-w-md mx-auto leading-relaxed">Reserve your pieces online and collect from your nearest Galfering vendor. No waiting. No queues.</p>
            <div className="flex justify-center flex-wrap gap-4">
              <Link to="/shop"><Button size="lg" className="bg-primary hover:bg-primary/80">Shop the Collection</Button></Link>
              <Link to="/account"><Button size="lg" variant="outline">My Account</Button></Link>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </div>
  );
}