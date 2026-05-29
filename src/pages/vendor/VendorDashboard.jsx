import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import StatCard from '@/components/shared/StatCard';
import { Card } from '@/components/ui/card';
import { Package, DollarSign, TrendingUp, ShoppingCart } from 'lucide-react';
import { format } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';

export default function VendorDashboard() {
  const { data: user } = useQuery({
    queryKey: ['me'],
    queryFn: () => base44.auth.me(),
  });

  const { data: vendor } = useQuery({
    queryKey: ['my-vendor', user?.email],
    queryFn: async () => {
      const vendors = await base44.entities.Vendor.filter({ user_email: user.email });
      return vendors[0];
    },
    enabled: !!user?.email,
  });

  const { data: inventory = [] } = useQuery({
    queryKey: ['vendor-inventory', vendor?.id],
    queryFn: () => base44.entities.ProductItem.filter({ vendor_id: vendor.id, status: 'assigned' }),
    enabled: !!vendor?.id,
  });

  const { data: todaySales = [] } = useQuery({
    queryKey: ['vendor-today-sales', vendor?.id],
    queryFn: () => base44.entities.SaleTransaction.filter({ vendor_id: vendor.id, is_voided: false }, '-created_date', 100),
    enabled: !!vendor?.id,
  });

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todayOnlySales = todaySales.filter(s => s.created_date?.startsWith(todayStr));
  const todayRevenue = todayOnlySales.reduce((sum, s) => sum + (s.sale_price || 0), 0);
  const totalRevenue = todaySales.reduce((sum, s) => sum + (s.sale_price || 0), 0);

  // Simple chart data from last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = format(d, 'yyyy-MM-dd');
    const daySales = todaySales.filter(s => s.created_date?.startsWith(dateStr));
    return {
      day: format(d, 'EEE'),
      sales: daySales.length,
      revenue: daySales.reduce((sum, s) => sum + (s.sale_price || 0), 0),
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Welcome back{vendor?.name ? `, ${vendor.name}` : ''}</h1>
        <p className="text-sm text-muted-foreground">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <StatCard title="Today's Sales" value={todayOnlySales.length} icon={ShoppingCart} />
        <StatCard title="Today's Revenue" value={`R${todayRevenue.toFixed(0)}`} icon={DollarSign} />
        <StatCard title="Stock Count" value={inventory.length} icon={Package} />
        <StatCard title="Total Revenue" value={`R${totalRevenue.toFixed(0)}`} icon={TrendingUp} />
      </div>

      <Card className="p-4">
        <h3 className="font-heading font-semibold mb-4">Sales This Week</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={last7Days}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
              <Tooltip
                contentStyle={{
                  background: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
              />
              <Bar dataKey="sales" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Recent Sales */}
      <Card className="p-4">
        <h3 className="font-heading font-semibold mb-4">Recent Sales</h3>
        {todayOnlySales.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">No sales today yet</p>
        ) : (
          <div className="space-y-3">
            {todayOnlySales.slice(0, 5).map(sale => (
              <div key={sale.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div>
                  <p className="text-sm font-medium">{sale.product_name}</p>
                  <p className="text-xs text-muted-foreground">{sale.barcode} · {sale.size}</p>
                </div>
                <p className="font-heading font-bold text-sm">R{sale.sale_price?.toFixed(2)}</p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}