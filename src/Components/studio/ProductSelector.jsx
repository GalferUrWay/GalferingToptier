import React from 'react';

const BASE_PRODUCTS = [
  { id: 't-shirt', label: 'T-Shirt', icon: '👕' },
  { id: 'hoodie', label: 'Hoodie', icon: '🧥' },
  { id: 'cap', label: 'Cap', icon: '🧢' },
  { id: 'jacket', label: 'Jacket', icon: '🥼' },
];

const BASE_COLORS = [
  { label: 'Black', value: '#0a0a0a', border: '#3a3a3a' },
  { label: 'White', value: '#f5f5f5', border: '#ccc' },
  { label: 'Navy', value: '#0d1b2a', border: '#2a4a6a' },
  { label: 'Charcoal', value: '#2c2c2c', border: '#4a4a4a' },
  { label: 'Burgundy', value: '#4a0010', border: '#8a0020' },
  { label: 'Forest', value: '#0a2e0a', border: '#1a5e1a' },
];

export default function ProductSelector({ selectedType, selectedColor, onTypeChange, onColorChange }) {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-semibold mb-2">Base Product</p>
        <div className="grid grid-cols-2 gap-1.5">
          {BASE_PRODUCTS.map(p => (
            <button
              key={p.id}
              onClick={() => onTypeChange(p.id)}
              className={`flex items-center gap-2 px-2.5 py-2 rounded-sm border text-xs font-medium transition-all ${
                selectedType === p.id
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border/40 text-muted-foreground hover:border-primary/40 hover:text-foreground'
              }`}
            >
              <span className="text-base">{p.icon}</span> {p.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-semibold mb-2">Base Color</p>
        <div className="flex flex-wrap gap-2">
          {BASE_COLORS.map(c => (
            <button
              key={c.value}
              onClick={() => onColorChange(c.value)}
              title={c.label}
              className={`w-7 h-7 rounded-full transition-all ${
                selectedColor === c.value ? 'ring-2 ring-primary ring-offset-2 ring-offset-background scale-110' : 'hover:scale-105'
              }`}
              style={{ backgroundColor: c.value, border: `2px solid ${c.border}` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}