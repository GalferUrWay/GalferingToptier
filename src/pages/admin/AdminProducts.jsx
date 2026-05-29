import React, { useMemo, useState } from 'react';

import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Link2, Copy, Globe, ShoppingBag } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function AdminProducts() {
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState('');

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['admin-products-list'],
    queryFn: () => base44.entities.Product.filter({ is_active: true }, '-created_date', 500),
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(p => {
      const name = (p.name || '').toLowerCase();
      const category = (p.category || '').toLowerCase();
      const sku = (p.sku || '').toLowerCase();
      const barcode = (p.sku || '').toLowerCase();
      return name.includes(q) || category.includes(q) || sku.includes(q) || barcode.includes(q);
    });
  }, [products, search]);

  const openShare = (url) => {
    setShareUrl(url);
    setShareDialogOpen(true);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast({ title: 'Link copied', description: 'Share URL copied to clipboard.' });
      setShareDialogOpen(false);
    } catch (e) {
      toast({ title: 'Copy failed', description: String(e?.message || e), variant: 'destructive' });
    }
  };

  const getCustomerUrl = (productId) => `/product/${productId}`;

  if (isLoading) {
    return (
      <div className="p-6">
        <p className="text-muted-foreground">Loading products…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-1">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-heading text-3xl font-bold">Products</h1>
          <p className="text-muted-foreground text-sm">Share links for customers to view and reserve/buy.</p>
        </div>

        <div className="w-full md:w-[360px]">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name/category…"
          />
        </div>
      </div>

      <Card className="p-4">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead className="w-32">Price</TableHead>
              <TableHead className="w-36">Status</TableHead>
              <TableHead className="w-[240px]">Share / View</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">
                  No products found.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((p) => {
                const customerPath = getCustomerUrl(p.id);
                return (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold truncate">{p.name}</span>
                        </div>
                        <div className="text-xs text-muted-foreground">{p.category || 'Uncategorized'}</div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <span className="font-heading font-bold">R{p.price?.toFixed?.(2) ?? p.price ?? 0}</span>
                    </TableCell>

                    <TableCell>
                      <Badge variant={p.is_active === false ? 'destructive' : 'secondary'}>
                        {p.is_active === false ? 'Inactive' : 'Active'}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <div className="flex gap-2 flex-wrap">
                        <Button
                          size="sm"
                          variant="outline"
                          asChild
                        >
                          <a href={customerPath} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2">
                            <Globe className="w-4 h-4" /> View
                          </a>
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openShare(window.location.origin + customerPath)}
                          className="gap-2"
                        >
                          <Link2 className="w-4 h-4" /> Share
                        </Button>

                        <Button
                          size="sm"
                          onClick={() => openShare(window.location.origin + customerPath)}
                          className="gap-2"
                        >
                          <Copy className="w-4 h-4" /> Copy
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share product link</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="text-xs text-muted-foreground">Customer URL</div>
            <div className="break-all rounded border border-border/50 bg-muted/30 px-3 py-2 text-sm">
              {shareUrl}
            </div>

            <div className="flex gap-2 flex-wrap">
              <Button onClick={handleCopy} className="gap-2">
                <Copy className="w-4 h-4" /> Copy to clipboard
              </Button>

              <Button
                variant="outline"
                asChild
              >
                <a href={shareUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4" /> Open for customer
                </a>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

