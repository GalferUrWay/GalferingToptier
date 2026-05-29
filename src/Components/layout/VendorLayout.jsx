import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ScanLine, Package, Receipt, History, LogOut } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/vendor' },
  { label: 'Scan & Sell', icon: ScanLine, path: '/vendor/scan' },
  { label: 'Inventory', icon: Package, path: '/vendor/inventory' },
  { label: 'Cash Up', icon: Receipt, path: '/vendor/cashup' },
  { label: 'History', icon: History, path: '/vendor/history' },
];

export default function VendorLayout() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-card border-b border-border px-4 py-3 flex items-center justify-between">
        <h1 className="font-heading text-lg font-bold tracking-tight">GALFERING</h1>
        <button
          onClick={() => base44.auth.logout()}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 p-4 pb-24">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border px-2 py-2 z-50">
        <div className="flex items-center justify-around">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-lg transition-all text-xs font-medium
                  ${isActive
                    ? 'text-primary'
                    : 'text-muted-foreground'
                  }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? 'text-primary' : ''}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}