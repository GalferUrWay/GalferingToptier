import React from 'react';
import { CheckCircle, Package, MapPin, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';

const steps = [
  { key: 'pending',           label: 'Order Placed',       icon: ShoppingBag, desc: 'We received your order' },
  { key: 'confirmed',         label: 'Confirmed',          icon: CheckCircle,  desc: 'Order confirmed by team' },
  { key: 'ready_for_pickup',  label: 'Ready for Pickup',   icon: Package,      desc: 'Your order is at the vendor' },
  { key: 'collected',         label: 'Collected',          icon: MapPin,       desc: 'Order collected successfully' },
];

const statusIndex = { pending: 0, confirmed: 1, ready_for_pickup: 2, collected: 3 };

export default function OrderTracking({ order }) {
  if (!order) return null;
  const currentStep = statusIndex[order.status] ?? 0;

  return (
    <div className="bg-card border border-border/40 rounded-sm p-6 mt-4">
      <h3 className="font-heading font-bold text-sm uppercase tracking-wider mb-6 text-primary">Order Tracking</h3>

      {/* Stepper */}
      <div className="relative">
        {/* Line */}
        <div className="absolute top-5 left-5 right-5 h-px bg-border/50 md:block hidden" />
        <div
          className="absolute top-5 left-5 h-px bg-primary transition-all duration-700 md:block hidden"
          style={{ width: `${(currentStep / (steps.length - 1)) * (100 - 10 / steps.length)}%` }}
        />

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {steps.map((step, i) => {
            const done = i <= currentStep;
            const active = i === currentStep;
            return (
              <motion.div
                key={step.key}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex flex-col items-center text-center relative z-10"
              >
                <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center mb-3 transition-all ${
                  done
                    ? 'bg-primary border-primary text-primary-foreground'
                    : 'bg-background border-border text-muted-foreground'
                } ${active ? 'ring-2 ring-primary/30 ring-offset-2 ring-offset-background' : ''}`}>
                  <step.icon className="w-4 h-4" />
                </div>
                <p className={`text-xs font-bold uppercase tracking-wider ${done ? 'text-foreground' : 'text-muted-foreground'}`}>
                  {step.label}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">{step.desc}</p>
                {active && order.status !== 'collected' && (
                  <span className="mt-1 text-[10px] font-bold text-primary uppercase tracking-wider animate-pulse">Current</span>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Pickup info */}
      {order.pickup_vendor_name && (
        <div className="mt-6 pt-4 border-t border-border/30 flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="w-4 h-4 text-primary shrink-0" />
          <span>Pickup location: <span className="text-foreground font-medium">{order.pickup_vendor_name}</span></span>
        </div>
      )}
      {order.collection_code && (
        <div className="mt-3 bg-primary/10 border border-primary/20 rounded-sm px-4 py-3 flex items-center justify-between">
          <span className="text-xs text-muted-foreground uppercase tracking-wider">Collection Code</span>
          <span className="font-heading font-bold text-primary text-lg tracking-widest">{order.collection_code}</span>
        </div>
      )}
    </div>
  );
}