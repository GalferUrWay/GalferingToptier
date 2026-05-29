import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Package, Search } from 'lucide-react';

const statusColors = {
  assigned: 'bg-primary/10 text-primary',
  sold: 'bg-green-500/10 text-green-600',
  returned: 'bg-accent/10 text-accent',
  voided: 'bg-destructive/10 text-destructive',
};

export default function VendorInventory() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('assigned');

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

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['vendor-all-items', vendor?.id, statusFilter],
    queryFn: () => {
      const filter = { vendor_id: vendor.id };
      if (statusFilter !== 'all') filter.status = statusFilter;
      return base44.entities.ProductItem.filter(filter, '-created_date', 200);
    },
    enabled: !!vendor?.id,
  });

  const filtered = items.filter(item =>
    !search || item.product_name?.toLowerCase().includes(search.toLowerCase()) || item.barcode?.includes(search)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Inventory</h1>
        <p className="text-sm text-muted-foreground">{filtered.length} items</p>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search by name or barcode..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="assigned">In Stock</SelectItem>
            <SelectItem value="sold">Sold</SelectItem>
            <SelectItem value="voided">Voided</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array(5).fill(0).map((_, i) => (
            <div key={i} className="h-20 bg-muted rounded-lg animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          <Package className="w-10 h-10 mx-auto mb-3 opacity-50" />
          <p>No items found</p>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map(item => (
            <Card key={item.id} className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">{item.product_name}</p>
                  <p className="text-xs text-muted-foreground font-mono">{item.barcode}</p>
                  <div className="flex gap-2 mt-1">
                    {item.size && <span className="text-xs text-muted-foreground">Size: {item.size}</span>}
                    {item.color && <span className="text-xs text-muted-foreground">Color: {item.color}</span>}
                  </div>
                </div>
                <div className="text-right">
                  <Badge className={`text-xs capitalize ${statusColors[item.status] || ''}`}>
                    {item.status}
                  </Badge>
                  {item.sale_price && (
                    <p className="text-xs font-semibold mt-1">R{item.sale_price?.toFixed(2)}</p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}