import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Receipt, Check, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/components/ui/use-toast';

export default function VendorCashUp() {
  const [actualRevenue, setActualRevenue] = useState('');
  const [notes, setNotes] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const today = format(new Date(), 'yyyy-MM-dd');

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

  const { data: assignedItems = [] } = useQuery({
    queryKey: ['vendor-assigned', vendor?.id],
    queryFn: () => base44.entities.ProductItem.filter({ vendor_id: vendor.id, status: 'assigned' }),
    enabled: !!vendor?.id,
  });

  const { data: allSales = [] } = useQuery({
    queryKey: ['vendor-all-sales', vendor?.id],
    queryFn: () => base44.entities.SaleTransaction.filter({ vendor_id: vendor.id }, '-created_date', 500),
    enabled: !!vendor?.id,
  });

  const { data: existingCashUp } = useQuery({
    queryKey: ['vendor-cashup-today', vendor?.id, today],
    queryFn: async () => {
      const cashups = await base44.entities.CashUp.filter({ vendor_id: vendor.id, date: today });
      return cashups[0] || null;
    },
    enabled: !!vendor?.id,
  });

  const todaySales = allSales.filter(s => s.created_date?.startsWith(today) && !s.is_voided);
  const todayVoids = allSales.filter(s => s.created_date?.startsWith(today) && s.is_voided);
  const expectedRevenue = todaySales.reduce((sum, s) => sum + (s.sale_price || 0), 0);
  const openingStock = assignedItems.length + todaySales.length;

  const submitMutation = useMutation({
    mutationFn: () => {
      const actual = parseFloat(actualRevenue) || 0;
      return base44.entities.CashUp.create({
        vendor_id: vendor.id,
        vendor_name: vendor.name,
        date: today,
        opening_stock: openingStock,
        sold_count: todaySales.length,
        voided_count: todayVoids.length,
        remaining_stock: assignedItems.length,
        expected_revenue: expectedRevenue,
        actual_revenue: actual,
        variance: actual - expectedRevenue,
        status: 'submitted',
        notes,
      });
    },
    onSuccess: () => {
      toast({ title: 'Cash-up submitted!', description: 'Your daily report has been recorded.' });
      queryClient.invalidateQueries({ queryKey: ['vendor-cashup-today'] });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Daily Cash-Up</h1>
        <p className="text-sm text-muted-foreground">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
      </div>

      {existingCashUp ? (
        <Card className="p-6 border-green-500/30">
          <div className="flex items-center gap-2 mb-4">
            <Check className="w-5 h-5 text-green-500" />
            <h3 className="font-heading font-semibold">Cash-Up Submitted</h3>
            <Badge variant="secondary" className="capitalize">{existingCashUp.status}</Badge>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><p className="text-muted-foreground text-xs">Opening Stock</p><p className="font-bold">{existingCashUp.opening_stock}</p></div>
            <div><p className="text-muted-foreground text-xs">Sold</p><p className="font-bold">{existingCashUp.sold_count}</p></div>
            <div><p className="text-muted-foreground text-xs">Voided</p><p className="font-bold">{existingCashUp.voided_count}</p></div>
            <div><p className="text-muted-foreground text-xs">Remaining</p><p className="font-bold">{existingCashUp.remaining_stock}</p></div>
            <div><p className="text-muted-foreground text-xs">Expected Revenue</p><p className="font-bold">R{existingCashUp.expected_revenue?.toFixed(2)}</p></div>
            <div><p className="text-muted-foreground text-xs">Actual Revenue</p><p className="font-bold">R{existingCashUp.actual_revenue?.toFixed(2)}</p></div>
            <div className="col-span-2">
              <p className="text-muted-foreground text-xs">Variance</p>
              <p className={`font-bold ${existingCashUp.variance >= 0 ? 'text-green-500' : 'text-destructive'}`}>
                R{existingCashUp.variance?.toFixed(2)}
              </p>
            </div>
          </div>
        </Card>
      ) : (
        <>
          {/* Summary */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Receipt className="w-5 h-5 text-primary" />
              <h3 className="font-heading font-semibold">Today's Summary</h3>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-muted-foreground text-xs">Opening Stock</p><p className="font-heading font-bold text-xl">{openingStock}</p></div>
              <div><p className="text-muted-foreground text-xs">Items Sold</p><p className="font-heading font-bold text-xl">{todaySales.length}</p></div>
              <div><p className="text-muted-foreground text-xs">Items Voided</p><p className="font-heading font-bold text-xl">{todayVoids.length}</p></div>
              <div><p className="text-muted-foreground text-xs">Remaining Stock</p><p className="font-heading font-bold text-xl">{assignedItems.length}</p></div>
            </div>
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-muted-foreground text-xs">Expected Revenue</p>
              <p className="font-heading font-bold text-2xl text-primary">R{expectedRevenue.toFixed(2)}</p>
            </div>
          </Card>

          {/* Submit */}
          <Card className="p-6">
            <h3 className="font-heading font-semibold mb-4">Submit Cash-Up</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Actual Revenue (Cash Counted)</label>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={actualRevenue}
                  onChange={(e) => setActualRevenue(e.target.value)}
                  className="text-lg"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Notes (Optional)</label>
                <Textarea
                  placeholder="Any notes about today's sales..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
              {actualRevenue && Math.abs(parseFloat(actualRevenue) - expectedRevenue) > 0.01 && (
                <div className="flex items-center gap-2 text-sm text-accent">
                  <AlertTriangle className="w-4 h-4" />
                  Variance: R{(parseFloat(actualRevenue) - expectedRevenue).toFixed(2)}
                </div>
              )}
              <Button size="lg" className="w-full" onClick={() => submitMutation.mutate()} disabled={submitMutation.isPending}>
                {submitMutation.isPending ? 'Submitting...' : 'Submit Cash-Up Report'}
              </Button>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}