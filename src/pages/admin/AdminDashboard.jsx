import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import StatCard from '@/components/shared/StatCard';
import { Card } from '@/components/ui/card';
import { DollarSign, Package, Store, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['hsl(263,70%,55%)', 'hsl(36,95%,55%)', 'hsl(160,60%,45%)', 'hsl(340,75%,55%)', 'hsl(200,70%,50%)'];

export default function AdminDashboard() {
  const { data: products = [] } = useQuery({
    queryKey: ['all-products'],
    queryFn: () => base44.entities.Product.list('-created_date', 500),
  });

  const { data: vendors = [] } = useQuery({
    queryKey: ['all-vendors'],
    queryFn: () => base44.entities.Vendor.list('-created_date', 100),
  });

  const { data: sales = [] } = useQuery({
    queryKey: ['all-sales'],
    queryFn: () => base44.entities.SaleTransaction.filter({ is_voided: false }, '-created_date', 1000),
  });

  const { data: orders = [] } = useQuery({
    queryKey: ['all-orders'],
    queryFn: () => base44.entities.Order.list('-created_date', 500),
  });

  const { data: items = [] } = useQuery({
    queryKey: ['all-items'],
    queryFn: () => base44.entities.ProductItem.list('-created_date', 2000),
  });

  const totalRevenue = sales.reduce((sum, s) => sum + (s.sale_price || 0), 0);
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todaySales = sales.filter(s => s.created_date?.startsWith(todayStr));
  const todayRevenue = todaySales.reduce((sum, s) => sum + (s.sale_price || 0), 0);

  // Revenue chart - last 14 days
  const revenueChart = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    const dateStr = format(d, 'yyyy-MM-dd');
    const daySales = sales.filter(s => s.created_date?.startsWith(dateStr));
    return {
      date: format(d, 'MMM d'),
      revenue: daySales.reduce((sum, s) => sum + (s.sale_price || 0), 0),
      count: daySales.length,
    };
  });

  // Vendor performance
  const vendorPerf = vendors.map(v => {
    const vendorSales = sales.filter(s => s.vendor_id === v.id);
    return {
      name: v.name?.slice(0, 12) || 'Unknown',
      revenue: vendorSales.reduce((sum, s) => sum + (s.sale_price || 0), 0),
      count: vendorSales.length,
    };
  }).sort((a, b) => b.revenue - a.revenue).slice(0, 5);

  // Stock distribution
  const stockDist = [
    { name: 'Warehouse', value: items.filter(i => i.status === 'warehouse').length },
    { name: 'Assigned', value: items.filter(i => i.status === 'assigned').length },
    { name: 'Sold', value: items.filter(i => i.status === 'sold').length },
    { name: 'Returned', value: items.filter(i => i.status === 'returned').length },
    { name: 'Voided', value: items.filter(i => i.status === 'voided').length },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground text-sm">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Revenue" value={`R${totalRevenue.toFixed(0)}`} icon={DollarSign} trend="up" trendValue="All time" />
        <StatCard title="Today's Revenue" value={`R${todayRevenue.toFixed(0)}`} icon={TrendingUp} />
        <StatCard title="Total Products" value={products.length} icon={Package} />
        <StatCard title="Active Vendors" value={vendors.filter(v => v.is_active).length} icon={Store} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Trend */}
        <Card className="p-5 lg:col-span-2">
          <h3 className="font-heading font-semibold mb-4">Revenue Trend (14 Days)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueChart}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(263,70%,55%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(263,70%,55%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="revenue" stroke="hsl(263,70%,55%)" fill="url(#revGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Stock Distribution */}
        <Card className="p-5">
          <h3 className="font-heading font-semibold mb-4">Stock Distribution</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={stockDist} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                  {stockDist.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-3 justify-center mt-2">
            {stockDist.map((d, i) => (
              <div key={d.name} className="flex items-center gap-1.5 text-xs">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                <span>{d.name} ({d.value})</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Vendor Performance */}
      <Card className="p-5">
        <h3 className="font-heading font-semibold mb-4">Top Vendors by Revenue</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={vendorPerf}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
              <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
              <Bar dataKey="revenue" fill="hsl(263,70%,55%)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Recent Sales */}
      <Card className="p-5">
        <h3 className="font-heading font-semibold mb-4">Recent Sales</h3>
        <div className="space-y-3">
          {todaySales.slice(0, 8).map(sale => (
            <div key={sale.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
              <div>
                <p className="text-sm font-medium">{sale.product_name}</p>
                <p className="text-xs text-muted-foreground">{sale.vendor_name} · {sale.barcode}</p>
              </div>
              <p className="font-heading font-bold text-sm">R{sale.sale_price?.toFixed(2)}</p>
            </div>
          ))}
          {todaySales.length === 0 && (
            <p className="text-center text-muted-foreground text-sm py-4">No sales today yet</p>
          )}
        </div>
      </Card>
    </div>
  );
}