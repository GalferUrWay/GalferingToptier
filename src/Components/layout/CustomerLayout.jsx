import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Search, User, Heart, Menu, X, Zap, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import GalferingLogo from '@/components/shared/GalferingLogo';
import { useCart } from '@/lib/CartContext';
import { useWishlist } from '@/lib/WishlistContext';
import AIAssistant from '@/components/ai/AIAssistant';

export default function CustomerLayout() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { cartCount } = useCart();
  const { wishlist } = useWishlist();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  const navLinks = [
    { to: '/shop', label: 'Shop All' },
    { to: '/new-drops', label: 'New Drops', highlight: true },
    { to: '/studio', label: 'Design Studio', icon: Palette },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">


      <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-black/95 backdrop-blur-md shadow-lg shadow-black/50 border-b border-primary/20' : 'bg-black/80 backdrop-blur-sm border-b border-white/5'}`}>
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          {/* Logo + Brand */}
          <Link to="/" className="flex items-center gap-3 group">
            <GalferingLogo size={38} className="group-hover:scale-105 transition-transform duration-300" />
            <div className="flex flex-col leading-none">
              <span className="font-heading text-lg font-bold tracking-[0.15em] text-foreground">GALFERING</span>
              <span className="text-[9px] tracking-[0.3em] text-primary uppercase font-medium">Be Chosen</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            {navLinks.map(link => {
              const NavIcon = link.icon;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`relative group transition-colors duration-200 flex items-center gap-1 ${
                    link.highlight ? 'text-primary' : 'text-foreground/80 hover:text-primary'
                  } ${location.pathname === link.to ? 'text-primary' : ''}`}
                >
                  {link.highlight && <Zap className="w-3 h-3" />}
                  {NavIcon && !link.highlight && <NavIcon className="w-3 h-3" />}
                  {link.label}
                  <span className={`absolute -bottom-1 left-0 h-px bg-primary transition-all duration-300 ${location.pathname === link.to ? 'w-full' : 'w-0 group-hover:w-full'}`} />
                </Link>
              );
            })}
          </nav>

          {/* Icons */}
          <div className="flex items-center gap-1">
            {[
              { to: '/shop', icon: Search },
              { to: '/wishlist', icon: Heart, badge: wishlist.length },
              { to: '/cart', icon: ShoppingBag, badge: cartCount },
              { to: '/account', icon: User },
            ].map(({ to, icon: Icon, badge }) => (
              <Link key={to} to={to} className="relative">
                <Button variant="ghost" size="icon" className="hover:text-primary hover:bg-primary/10 transition-colors">
                  <Icon className="w-5 h-5" />
                </Button>
                {badge > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-[9px] font-bold rounded-full flex items-center justify-center pointer-events-none">
                    {badge > 9 ? '9+' : badge}
                  </span>
                )}
              </Link>
            ))}
            <Button variant="ghost" size="icon" className="md:hidden hover:text-primary" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-border/30 px-4 py-5 space-y-4 bg-black/95 backdrop-blur-md">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`block text-sm font-medium tracking-wider uppercase ${link.highlight ? 'text-primary' : 'text-foreground/80'}`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>
      <AIAssistant />

      {/* Footer */}
      <footer className="bg-black border-t border-primary/20 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-10 mb-12">
            {/* Brand col */}
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <GalferingLogo size={44} />
                <div>
                  <p className="font-heading text-xl font-bold tracking-widest">GALFERING</p>
                  <p className="text-xs tracking-[0.3em] text-primary uppercase">Be Chosen</p>
                </div>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
                Premium quality streetwear. Built different. Made to stand out. Limited editions crafted for those who lead.
              </p>
              <div className="flex gap-3 mt-5">
                {['IG', 'TT', 'FB'].map(s => (
                  <div key={s} className="w-9 h-9 rounded-full border border-primary/40 flex items-center justify-center text-xs font-bold text-primary hover:bg-primary hover:text-primary-foreground cursor-pointer transition-colors">
                    {s}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-heading font-bold text-xs tracking-[0.2em] uppercase mb-4 text-primary">Shop</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                {['New Drops', 'All Products', 'T-Shirts', 'Hoodies', 'Accessories'].map(l => (
                  <p key={l} className="hover:text-primary cursor-pointer transition-colors">{l}</p>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-heading font-bold text-xs tracking-[0.2em] uppercase mb-4 text-primary">Support</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                {['Contact Us', 'FAQs', 'Shipping Info', 'Size Guide', 'Returns'].map(l => (
                  <p key={l} className="hover:text-primary cursor-pointer transition-colors">{l}</p>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-heading font-bold text-xs tracking-[0.2em] uppercase mb-4 text-primary">Info</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                {['About Us', 'Careers', 'Terms', 'Privacy', 'Cookie Policy'].map(l => (
                  <p key={l} className="hover:text-primary cursor-pointer transition-colors">{l}</p>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="pt-8 border-t border-border/30 flex flex-col md:flex-row items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">© 2026 Galfering. All rights reserved.</p>
            <p className="text-xs text-muted-foreground tracking-widest uppercase">WWW.GALFERING.COM</p>
          </div>
        </div>
      </footer>
    </div>
  );
}