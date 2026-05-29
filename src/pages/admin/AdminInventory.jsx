import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Search, ArrowRight, Boxes, Package } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import StatCard from '@/components/shared/StatCard';

const statusColors = {
  warehouse: 'bg-secondary text-secondary-foreground',
  assigned: 'bg-primary/10 text-primary',
  sold: 'bg-green-500/10 text-green-600',
  returned: 'bg-accent/10 text-accent',
  voided: 'bg-destructive/10 text-destructive',
};

export default function AdminInventory() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [assignDialog, setAssignDialog] = useState(false);
  const [createDialog, setCreateDialog] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [assignVendor, setAssignVendor] = useState('');

  const [newItem, setNewItem] = useState({
    product_id: '',
    barcode: '',
    size: '',
    color: '',
    sale_price: '',
    // Fields stored/used for visibility and future-proofing
    name: '',
    description: '',
    category: '',
  });
  const [bulkCount, setBulkCount] = useState(1);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['admin-inventory', statusFilter],
    queryFn: () => {
      if (statusFilter === 'all') return base44.entities.ProductItem.list('-created_date', 500);
      return base44.entities.ProductItem.filter({ status: statusFilter }, '-created_date', 500);
    },
  });

  const { data: vendors = [] } = useQuery({
    queryKey: ['vendors-list'],
    queryFn: () => base44.entities.Vendor.filter({ is_active: true }),
  });

  const { data: products = [] } = useQuery({
    queryKey: ['products-list'],
    queryFn: () => base44.entities.Product.filter({ is_active: true }),
  });

  const assignMutation = useMutation({
    mutationFn: async () => {
      const vendor = vendors.find(v => v.id === assignVendor);
      for (const itemId of selectedItems) {
        await base44.entities.ProductItem.update(itemId, {
          status: 'assigned',
          vendor_id: assignVendor,
          vendor_name: vendor?.name || '',
          assigned_date: new Date().toISOString().split('T')[0],
        });
      }
    },
    onSuccess: () => {
      toast({ title: `${selectedItems.length} items assigned` });
      setAssignDialog(false);
      setSelectedItems([]);
      queryClient.invalidateQueries({ queryKey: ['admin-inventory'] });
    },
    onError: (e) => {
      toast({
        title: 'Assign failed',
        description: String(e?.message || e),
        variant: 'destructive',
      });
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const product = products.find(p => p.id === newItem.product_id);
      const itemsToCreate = [];

      for (let i = 0; i < bulkCount; i++) {
        const description = product?.description || '';
        const name = product?.name || '';

        const size = newItem.size;
        const color = newItem.color;

        const barcode = bulkCount > 1
          ? `${newItem.barcode}-${String(i + 1).padStart(3, '0')}`
          : newItem.barcode;

        itemsToCreate.push({
          product_id: newItem.product_id,
          product_name: name,
          barcode,
          size,
          color,
          sale_price: parseFloat(newItem.sale_price) || product?.price || 0,
          status: 'warehouse',
          description,
        });
      }

      if (newItem.product_id) {
        await base44.entities.Product.update(newItem.product_id, {
          description: newItem.description || product?.description || '',
          name: newItem.name || product?.name || '',
        });
      }

      return base44.entities.ProductItem.bulkCreate(itemsToCreate);
    },
    onSuccess: () => {
      toast({ title: `${bulkCount} item(s) created` });
      setCreateDialog(false);
      setNewItem({
        product_id: '',
        barcode: '',
        size: '',
        color: '',
        sale_price: '',
        name: '',
        description: '',
        category: '',
      });
      setBulkCount(1);
      queryClient.invalidateQueries({ queryKey: ['admin-inventory'] });
    },
    onError: (e) => {
      toast({
        title: 'Create failed',
        description: String(e?.message || e),
        variant: 'destructive',
      });
    },
  });

  const toggleSelect = (id) => {
    setSelectedItems(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  const filtered = items.filter(item =>
    !search ||
    item.product_name?.toLowerCase().includes(search.toLowerCase()) ||
    item.barcode?.includes(search)
  );

  const warehouseCount = items.filter(i => i.status === 'warehouse').length;
  const assignedCount = items.filter(i => i.status === 'assigned').length;
  const soldCount = items.filter(i => i.status === 'sold').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold">Inventory</h1>
          <p className="text-muted-foreground text-sm">{items.length} total items</p>
        </div>

        <div className="flex gap-2">
          {selectedItems.length > 0 && (
            <Button variant="outline" onClick={() => setAssignDialog(true)}>
              <ArrowRight className="w-4 h-4 mr-2" /> Assign ({selectedItems.length})
            </Button>
          )}
          <Button onClick={() => setCreateDialog(true)}>
            <Plus className="w-4 h-4 mr-2" /> Add Items
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard title="Warehouse" value={warehouseCount} icon={Boxes} />
        <StatCard title="Assigned" value={assignedCount} icon={Package} />
        <StatCard title="Sold" value={soldCount} icon={Package} />
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or barcode..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v)}>
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="warehouse">Warehouse</SelectItem>
            <SelectItem value="assigned">Assigned</SelectItem>
            <SelectItem value="sold">Sold</SelectItem>
            <SelectItem value="returned">Returned</SelectItem>
            <SelectItem value="voided">Voided</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10"></TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Barcode</TableHead>
              <TableHead>Size/Color</TableHead>
              <TableHead>Vendor</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Price</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filtered.slice(0, 100).map(item => (
              <TableRow key={item.id} className={selectedItems.includes(item.id) ? 'bg-primary/5' : ''}>
                <TableCell>
                  {item.status === 'warehouse' && (
                    <input
                      type="checkbox"
                      checked={selectedItems.includes(item.id)}
                      onChange={() => toggleSelect(item.id)}
                      className="rounded"
                    />
                  )}
                </TableCell>

                <TableCell className="text-sm font-medium">{item.product_name}</TableCell>
                <TableCell className="text-xs font-mono">{item.barcode}</TableCell>
                <TableCell className="text-xs">
                  {[item.size, item.color].filter(Boolean).join(' / ') || '-'}
                </TableCell>
                <TableCell className="text-xs">{item.vendor_name || '-'}</TableCell>

                <TableCell>
                  <Badge className={`text-xs capitalize ${statusColors[item.status] || ''}`}>{item.status}</Badge>
                </TableCell>

                <TableCell className="text-sm font-semibold">R{item.sale_price?.toFixed(2) || '0.00'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Assign Dialog */}
      <Dialog open={assignDialog} onOpenChange={setAssignDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign {selectedItems.length} Items to Vendor</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Select Vendor</label>
              <Select value={assignVendor} onValueChange={(v) => setAssignVendor(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose vendor" />
                </SelectTrigger>
                <SelectContent>
                  {vendors.map(v => (
                    <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setAssignDialog(false)}>
                Cancel
              </Button>
              <Button
                disabled={!assignVendor || assignMutation.isPending}
                onClick={() => assignMutation.mutate()}
              >
                {assignMutation.isPending ? 'Assigning...' : 'Assign'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Dialog (minimal UI; backend handles bulkCount) */}
      <Dialog open={createDialog} onOpenChange={setCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Inventory Items</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Product</label>
              <Select
                value={newItem.product_id}
                onValueChange={(v) => setNewItem(prev => ({ ...prev, product_id: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose product" />
                </SelectTrigger>
                <SelectContent>
                  {products.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium mb-1 block">Base Barcode</label>
                <Input
                  value={newItem.barcode}
                  onChange={(e) => setNewItem(prev => ({ ...prev, barcode: e.target.value }))}
                  placeholder="e.g. 123456"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Bulk Count</label>
                <Input
                  type="number"
                  min={1}
                  value={bulkCount}
                  onChange={(e) => setBulkCount(Math.max(1, Number(e.target.value || 1)))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium mb-1 block">Size</label>
                <Input
                  value={newItem.size}
                  onChange={(e) => setNewItem(prev => ({ ...prev, size: e.target.value }))}
                  placeholder="e.g. M"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Color</label>
                <Input
                  value={newItem.color}
                  onChange={(e) => setNewItem(prev => ({ ...prev, color: e.target.value }))}
                  placeholder="e.g. Black"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Sale Price</label>
              <Input
                value={newItem.sale_price}
                onChange={(e) => setNewItem(prev => ({ ...prev, sale_price: e.target.value }))}
                placeholder="Auto from product if empty"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setCreateDialog(false)}>
                Cancel
              </Button>
              <Button
                disabled={!newItem.product_id || !newItem.barcode || createMutation.isPending}
                onClick={() => createMutation.mutate()}
              >
                {createMutation.isPending ? 'Creating...' : 'Create'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

