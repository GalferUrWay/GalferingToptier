import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { History, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/components/ui/use-toast';

export default function VendorHistory() {
  const [voidDialog, setVoidDialog] = useState(null);
  const [voidReason, setVoidReason] = useState('');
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

  const { data: sales = [] } = useQuery({
    queryKey: ['vendor-sales-history', vendor?.id],
    queryFn: () => base44.entities.SaleTransaction.filter({ vendor_id: vendor.id }, '-created_date', 100),
    enabled: !!vendor?.id,
  });

  const voidMutation = useMutation({
    mutationFn: async () => {
      await base44.entities.SaleTransaction.update(voidDialog.id, {
        is_voided: true,
        void_reason: voidReason,
        voided_at: new Date().toISOString(),
      });
      if (voidDialog.product_item_id) {
        await base44.entities.ProductItem.update(voidDialog.product_item_id, {
          status: 'voided',
        });
      }
    },
    onSuccess: () => {
      toast({ title: 'Transaction voided', description: 'The sale has been reversed.' });
      setVoidDialog(null);
      setVoidReason('');
      queryClient.invalidateQueries({ queryKey: ['vendor-sales-history'] });
    },
  });

  const todayStr = format(new Date(), 'yyyy-MM-dd');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Sales History</h1>
        <p className="text-sm text-muted-foreground">{sales.length} transactions</p>
      </div>

      {sales.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          <History className="w-10 h-10 mx-auto mb-3 opacity-50" />
          <p>No transactions yet</p>
        </Card>
      ) : (
        <div className="space-y-2">
          {sales.map(sale => {
            const isToday = sale.created_date?.startsWith(todayStr);
            const canVoid = isToday && !sale.is_voided;

            return (
              <Card key={sale.id} className={`p-4 ${sale.is_voided ? 'opacity-60' : ''}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-sm">{sale.product_name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{sale.barcode}</p>
                    <div className="flex gap-2 mt-1 flex-wrap">
                      {sale.size && <span className="text-xs text-muted-foreground">Size: {sale.size}</span>}
                      {sale.payment_method && <span className="text-xs text-muted-foreground capitalize">{sale.payment_method}</span>}
                      {sale.customer_name && <span className="text-xs text-muted-foreground">{sale.customer_name}</span>}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {sale.created_date ? format(new Date(sale.created_date), 'MMM d, h:mm a') : ''}
                    </p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className={`font-heading font-bold ${sale.is_voided ? 'line-through text-muted-foreground' : ''}`}>
                      R{sale.sale_price?.toFixed(2)}
                    </p>
                    {sale.is_voided ? (
                      <Badge variant="destructive" className="text-xs">Voided</Badge>
                    ) : canVoid ? (
                      <Button variant="ghost" size="sm" className="text-xs text-destructive h-7" onClick={() => setVoidDialog(sale)}>
                        <XCircle className="w-3 h-3 mr-1" /> Void
                      </Button>
                    ) : null}
                  </div>
                </div>
                {sale.is_voided && sale.void_reason && (
                  <p className="text-xs text-destructive mt-2 pt-2 border-t border-border">
                    Reason: {sale.void_reason}
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Void Dialog */}
      <Dialog open={!!voidDialog} onOpenChange={() => setVoidDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Void Transaction</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Are you sure you want to void the sale of <strong>{voidDialog?.product_name}</strong>?
            </p>
            <div>
              <label className="text-sm font-medium mb-1 block">Reason for void *</label>
              <Textarea
                placeholder="Enter reason..."
                value={voidReason}
                onChange={(e) => setVoidReason(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setVoidDialog(null)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={() => voidMutation.mutate()}
              disabled={!voidReason.trim() || voidMutation.isPending}
            >
              {voidMutation.isPending ? 'Voiding...' : 'Confirm Void'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}