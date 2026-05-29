import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScanLine, Check, AlertCircle, ShoppingCart } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

export default function VendorScan() {
  const [barcode, setBarcode] = useState('');
  const [scannedItem, setScannedItem] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [customerName, setCustomerName] = useState('');
  const [error, setError] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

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

  const handleScan = async () => {
    if (!barcode.trim()) return;
    setError('');
    setScannedItem(null);

    const items = await base44.entities.ProductItem.filter({ barcode: barcode.trim() });
    if (items.length === 0) {
      setError('Product not found. Please check the barcode.');
      return;
    }

    const item = items[0];
    if (item.status === 'sold') {
      setError('This item has already been sold.');
      return;
    }
    if (item.status !== 'assigned' || item.vendor_id !== vendor?.id) {
      setError('This item is not assigned to your inventory.');
      return;
    }

    setScannedItem(item);
  };

  const sellMutation = useMutation({
    mutationFn: async () => {
      const txId = `TX-${Date.now()}`;
      
      await base44.entities.ProductItem.update(scannedItem.id, {
        status: 'sold',
        sold_date: new Date().toISOString(),
        sale_price: scannedItem.sale_price || 0,
      });

      await base44.entities.SaleTransaction.create({
        transaction_id: txId,
        vendor_id: vendor.id,
        vendor_name: vendor.name,
        product_item_id: scannedItem.id,
        product_name: scannedItem.product_name,
        barcode: scannedItem.barcode,
        size: scannedItem.size,
        color: scannedItem.color,
        sale_price: scannedItem.sale_price || 0,
        customer_name: customerName,
        payment_method: paymentMethod,
      });

      return txId;
    },
    onSuccess: (txId) => {
      toast({ title: 'Sale Completed!', description: `Transaction ${txId} recorded successfully.` });
      setScannedItem(null);
      setBarcode('');
      setCustomerName('');
      queryClient.invalidateQueries({ queryKey: ['vendor-inventory'] });
      queryClient.invalidateQueries({ queryKey: ['vendor-today-sales'] });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Scan & Sell</h1>
        <p className="text-sm text-muted-foreground">Scan product barcode to process a sale</p>
      </div>

      {/* Scanner Input */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <ScanLine className="w-5 h-5 text-primary" />
          <h3 className="font-heading font-semibold">Barcode Scanner</h3>
        </div>
        <div className="flex gap-3">
          <Input
            placeholder="Enter or scan barcode..."
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleScan()}
            className="flex-1 text-lg font-mono"
            autoFocus
          />
          <Button onClick={handleScan} className="px-6">
            Scan
          </Button>
        </div>
        {error && (
          <div className="mt-3 flex items-center gap-2 text-destructive text-sm">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}
      </Card>

      {/* Scanned Item */}
      {scannedItem && (
        <Card className="p-6 border-primary/30">
          <div className="flex items-center gap-2 mb-4">
            <Check className="w-5 h-5 text-green-500" />
            <h3 className="font-heading font-semibold">Product Found</h3>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm mb-6">
            <div>
              <p className="text-muted-foreground text-xs">Product</p>
              <p className="font-semibold">{scannedItem.product_name}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Barcode</p>
              <p className="font-mono">{scannedItem.barcode}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Size</p>
              <p>{scannedItem.size || 'N/A'}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Color</p>
              <p>{scannedItem.color || 'N/A'}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Price</p>
              <p className="font-heading font-bold text-lg text-primary">R{scannedItem.sale_price?.toFixed(2) || '0.00'}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Status</p>
              <Badge variant="secondary" className="capitalize">{scannedItem.status}</Badge>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-border">
            <div>
              <label className="text-sm font-medium mb-1 block">Customer Name (Optional)</label>
              <Input
                placeholder="Customer name..."
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Payment Method</label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="card">Card</SelectItem>
                  <SelectItem value="mobile">Mobile Payment</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              size="lg"
              className="w-full"
              onClick={() => sellMutation.mutate()}
              disabled={sellMutation.isPending}
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              {sellMutation.isPending ? 'Processing...' : 'Complete Sale'}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}