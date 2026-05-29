import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  User, ShoppingBag, Heart, Bell, LogOut, MapPin, CreditCard, 
  Plus, Edit2, Trash2, Truck 
} from 'lucide-react';
import GalferingLogo from '@/components/shared/GalferingLogo';
import { useWishlist } from '@/lib/WishlistContext';
// import OrderTracking from '@/pages/customer/OrderTracking';
import { motion, AnimatePresence } from 'framer-motion';

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'addresses', label: 'Addresses & Pickup', icon: MapPin },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'notifications', label: 'Notifications', icon: Bell },
];

  // const statusColors = {
  //   pending: 'bg-accent/10 text-accent',
  //   confirmed: 'bg-primary/10 text-primary',
  //   ready_for_pickup: 'bg-green-500/10 text-green-600',
  //   collected: 'bg-secondary text-secondary-foreground',
  //   cancelled: 'bg-destructive/10 text-destructive',
  // };

export default function Account() {
  const [activeTab, setActiveTab] = useState('addresses'); // Default to logistics tab
  const [trackingOrder, setTrackingOrder] = useState(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // Wishlist is provided app-wide; currently unused in this tab.
  useWishlist();


  const { data: user } = useQuery({
    queryKey: ['current-user'],
    queryFn: () => base44.auth.me(),
  });

  const { data: orders = [] } = useQuery({
    queryKey: ['my-orders', user?.email],
    queryFn: () => base44.entities.Order.filter({ customer_email: user?.email }, '-created_date', 20),
    enabled: !!user?.email,
  });

  // Logistics Data
  const [deliveryAddresses, setDeliveryAddresses] = useState([
    {
      id: 1,
      name: "John Doe",
      address: "123 Luxury Avenue, Sandton",
      city: "Johannesburg",
      postcode: "2196",
      phone: "+27 82 123 4567",
      isDefault: true,
    }
  ]);

  const [preferredPickup, setPreferredPickup] = useState({
    id: 101,
    name: "Sandton City Pickup Point",
    address: "Sandton City Mall, Lower Level",
    contact: "011 555 2389",
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Premium Header */}
      <div className="bg-gradient-to-br from-zinc-950 via-black to-black border-b border-white/10">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 flex items-center justify-center">
              <User className="w-14 h-14 text-primary" />
            </div>
            <div className="flex-1">
              <p className="uppercase tracking-[3px] text-xs text-primary font-medium">Premium Member</p>
              <h1 className="font-heading text-5xl font-bold tracking-tighter mt-2">
                {user?.full_name || 'Welcome back'}
              </h1>
              <p className="text-muted-foreground mt-1">{user?.email}</p>
            </div>
            <GalferingLogo size={80} className="opacity-10" />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid md:grid-cols-12 gap-8">
          {/* Sidebar */}
          <div className="md:col-span-3">
            <div className="sticky top-24 bg-card border border-border/80 rounded-3xl p-2 shadow-xl">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id); setTrackingOrder(null); }}
                  className={`w-full flex items-center gap-3 px-6 py-4 rounded-2xl transition-all text-left ${
                    activeTab === tab.id 
                      ? 'bg-primary text-primary-foreground shadow-lg' 
                      : 'hover:bg-muted/70 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  <span className="font-medium">{tab.label}</span>
                </button>
              ))}
              <div className="border-t border-border mx-4 my-4" />
              <button onClick={() => base44.auth.logout()} className="w-full flex items-center gap-3 px-6 py-4 text-destructive hover:bg-destructive/10 rounded-2xl">
                <LogOut className="w-5 h-5" /> Sign Out
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="md:col-span-9">
            <AnimatePresence mode="wait">
              {/* ADDRESSES & LOGISTICS TAB */}
              {activeTab === 'addresses' && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                  <h2 className="font-heading text-3xl font-bold mb-2">Addresses & Pickup</h2>
                  <p className="text-muted-foreground mb-8">Manage delivery addresses and preferred pickup locations</p>

                  {/* Delivery Addresses */}
                  <div className="mb-12">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xl font-semibold flex items-center gap-2">
                        <Truck className="w-5 h-5" /> Delivery Addresses
                      </h3>
                      <Button className="gap-2">
                        <Plus className="w-4 h-4" /> Add Delivery Address
                      </Button>
                    </div>

                    <div className="space-y-6">
                      {deliveryAddresses.map(addr => (
                        <div key={addr.id} className="bg-card border border-border rounded-3xl p-8 group hover:border-primary/50 transition-all">
                          <div className="flex justify-between">
                            <div>
                              {addr.isDefault && <Badge className="mb-3">Default Delivery</Badge>}
                              <p className="font-semibold text-lg">{addr.name}</p>
                              <p className="text-muted-foreground mt-1 leading-relaxed">
                                {addr.address}<br />
                                {addr.city} {addr.postcode}
                              </p>
                              <p className="text-sm mt-2">{addr.phone}</p>
                            </div>
                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button variant="outline" size="sm"><Edit2 className="w-4 h-4" /></Button>
                              <Button variant="outline" size="sm" className="text-destructive"><Trash2 className="w-4 h-4" /></Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Preferred Pickup Location */}
                  <div>
                    <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
                      <MapPin className="w-5 h-5" /> Preferred Pickup Point
                    </h3>
                    <div className="bg-gradient-to-br from-primary/5 to-transparent border border-primary/30 rounded-3xl p-8">
                      <div className="flex items-start gap-5">
                        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mt-1">
                          <MapPin className="w-6 h-6 text-primary" />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-lg">{preferredPickup.name}</p>
                          <p className="text-muted-foreground mt-1">{preferredPickup.address}</p>
                          <p className="text-sm text-primary mt-3">{preferredPickup.contact}</p>
                        </div>
                        <Button variant="outline">Change Pickup Point</Button>
                      </div>
                      <p className="text-xs text-muted-foreground mt-6 border-t border-border/50 pt-4">
                        This pickup location will be used by default for all future orders unless changed.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Other tabs (Profile, Orders, etc.) remain available */}
              {/* You can expand them similarly when needed */}

            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}