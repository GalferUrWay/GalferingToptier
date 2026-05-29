import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';

const GARMENT_PRICES = {
  't-shirt': 299,
  'hoodie': 449,
  'cap': 199,
  'jacket': 599,
};

const PRINT_SIZE_PRICES = {
  A5: 100,
  A4: 150,
  A3: 220,
};

export default function PricingPanel({
  baseType, printSize, elementCount,
  aiLogoUsed, bgRemoveUsed,
  onAddToCart, disabled,
}) {
  const base = GARMENT_PRICES[baseType] || 299;
  const printCost = PRINT_SIZE_PRICES[printSize] || 150;
  const elementsCost = elementCount * 20;
  const aiLogoCost = aiLogoUsed ? 50 : 0;
  const bgRemoveCost = bgRemoveUsed ? 30 : 0;
  const extras = elementsCost + aiLogoCost + bgRemoveCost;
  const total = base + printCost + extras;

  const rows = [
    { label: `Base (${baseType})`, value: base },
    { label: `Print (${printSize})`, value: printCost },
    { label: `Elements (×${elementCount})`, value: elementsCost },
    ...(aiLogoUsed ? [{ label: 'AI Logo', value: aiLogoCost }] : []),
    ...(bgRemoveUsed ? [{ label: 'BG Remove', value: bgRemoveCost }] : []),
  ];

  return (
    <div className="bg-card border border-border/30 rounded-sm p-4 space-y-2">
      <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-semibold mb-3">Live Pricing</p>
      {rows.map((r, i) => (
        <div key={i} className="flex justify-between text-xs">
          <span className="text-muted-foreground">{r.label}</span>
          <span>R{r.value}</span>
        </div>
      ))}
      <div className="h-px bg-border/30 my-1" />
      <div className="flex justify-between font-heading font-bold text-base">
        <span>Total</span>
        <span className="text-primary">R{total}</span>
      </div>
      <Button
        onClick={() => onAddToCart(total)}
        disabled={disabled}
        className="w-full h-9 mt-2 bg-primary hover:bg-primary/80 text-primary-foreground font-heading tracking-wider text-xs gap-2"
      >
        <ShoppingBag className="w-3.5 h-3.5" /> Add to Cart
      </Button>
    </div>
  );
}