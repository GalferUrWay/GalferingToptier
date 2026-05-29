import React, { useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2, Store, MapPin, Mail, Phone, Check, X } from 'lucide-react';

import { useToast } from '@/components/ui/use-toast';


const emptyVendor = { name: '', contact_person: '', email: '', phone: '', location: '', address: '', is_active: true, user_email: '' };

export default function AdminVendors() {
  const [dialog, setDialog] = useState(null);
  const [form, setForm] = useState(emptyVendor);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: vendors = [] } = useQuery({
    queryKey: ['admin-vendors'],
    queryFn: () => base44.entities.Vendor.list('-created_date', 100),
  });

  const { data: sales = [] } = useQuery({
    queryKey: ['all-sales-vendors'],
    queryFn: () => base44.entities.SaleTransaction.filter({ is_voided: false }, '-created_date', 2000),
  });

  const { data: items = [] } = useQuery({
    queryKey: ['all-items-vendors'],
    queryFn: () => base44.entities.ProductItem.filter({ status: 'assigned' }, '-created_date', 2000),
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (dialog === 'new') {
        return base44.entities.Vendor.create(form);
      }
      if (!dialog || typeof dialog !== 'object' || !('id' in dialog)) {
        throw new Error('No vendor selected');
      }
      return base44.entities.Vendor.update(dialog.id, form);
    },
    onSuccess: () => {
      toast({ title: dialog === 'new' ? 'Vendor created' : 'Vendor updated' });
      setDialog(null);
      queryClient.invalidateQueries({ queryKey: ['admin-vendors'] });
    },
  });


  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Vendor.delete(id),
    onSuccess: () => {
      toast({ title: 'Vendor deleted' });
      queryClient.invalidateQueries({ queryKey: ['admin-vendors'] });
    },
  });

  const [reviewDialog, setReviewDialog] = useState(null);

  const { data: pendingApplications = [] } = useQuery({
    queryKey: ['vendor-applications-pending'],
    queryFn: () => base44.entities.VendorApplication.filter({ status: 'pending' }, '-created_date', 100),
  });

  const { data: pendingOnboardings = [] } = useQuery({
    queryKey: ['vendor-onboardings-pending'],
    queryFn: () => base44.entities.VendorOnboarding.filter({ status: 'pending' }, '-created_date', 100),
  });

  const pendingRequests = useMemo(() => {
    const appRequests = (pendingApplications || []).map(a => ({
      type: 'application',
      id: a.id,
      created_date: a.created_date,
      raw: a,
      email: a.email,
      name: a.name,
      owner_name: a.owner_name,
      store_location: a.store_location,
      tax_number: a.tax_number,
      csd: a.csd,
      address: a.address,
      business_bank_account: a.business_bank_account,
      document_id_url: a.document_id_url,
      document_cipc_url: a.document_cipc_url,
      document_bank_url: a.document_bank_url,
    }));

    const onboardRequests = (pendingOnboardings || []).map(o => ({
      type: 'onboarding',
      id: o.id,
      created_date: o.created_date,
      raw: o,
      email: o.email,
      name: o.name,
      owner_name: o.owner_name,
      store_location: o.store_location,
      tax_number: o.tax_number,
      csd: o.csd,
      address: o.address,
      business_bank_account: o.business_bank_account,
      document_id_url: o.document_id_url,
      document_cipc_url: o.document_cipc_url,
      document_bank_url: o.document_bank_url,
    }));

    return [...appRequests, ...onboardRequests].sort((a, b) => (b.created_date || 0) - (a.created_date || 0));
  }, [pendingApplications, pendingOnboardings]);

  const acceptMutation = useMutation({
    mutationFn: async (request) => {
      const vendorPayload = {
        name: request.name,
        contact_person: request.owner_name,
        email: request.email,
        location: request.store_location,
        address: request.address,
        is_active: true,
        user_email: request.email,
      };

      let createdVendor;
      try {
        createdVendor = await base44.entities.Vendor.create(vendorPayload);
      } catch {
        createdVendor = await base44.entities.Vendor.filter({ user_email: request.email }, '-created_date', 1);
        createdVendor = Array.isArray(createdVendor) ? createdVendor[0] : createdVendor;
        if (!createdVendor) throw new Error('Vendor already exists but could not be resolved');
      }

      if (request.type === 'application') {
        if (base44.entities.VendorApplication?.update) {
          await base44.entities.VendorApplication.update(request.id, { status: 'accepted' });
        } else {
          await base44.entities.VendorApplication.delete(request.id);
        }
      } else {
        if (base44.entities.VendorOnboarding?.update) {
          await base44.entities.VendorOnboarding.update(request.id, { status: 'accepted' });
        } else {
          await base44.entities.VendorOnboarding.delete(request.id);
        }
      }

      return createdVendor;
    },
    onSuccess: () => {
      toast({ title: 'Vendor accepted' });
      setReviewDialog(null);
      queryClient.invalidateQueries({ queryKey: ['admin-vendors'] });
      queryClient.invalidateQueries({ queryKey: ['vendor-applications-pending'] });
      queryClient.invalidateQueries({ queryKey: ['vendor-onboardings-pending'] });
    },
    onError: (e) => {
      const msg = (e && typeof e === 'object' && 'message' in e && e.message) ? e.message : 'Failed to accept vendor';
      toast({ title: 'Accept failed', description: msg });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (request) => {
      if (request.type === 'application') {
        if (base44.entities.VendorApplication?.update) {
          await base44.entities.VendorApplication.update(request.id, { status: 'rejected' });
        } else {
          await base44.entities.VendorApplication.delete(request.id);
        }
      } else {
        if (base44.entities.VendorOnboarding?.update) {
          await base44.entities.VendorOnboarding.update(request.id, { status: 'rejected' });
        } else {
          await base44.entities.VendorOnboarding.delete(request.id);
        }
      }
    },
    onSuccess: () => {
      toast({ title: 'Vendor rejected' });
      setReviewDialog(null);
      queryClient.invalidateQueries({ queryKey: ['vendor-applications-pending'] });
      queryClient.invalidateQueries({ queryKey: ['vendor-onboardings-pending'] });
    },
    onError: (e) => {
      const msg = (e && typeof e === 'object' && 'message' in e && e.message) ? e.message : 'Failed to reject vendor';
      toast({ title: 'Reject failed', description: msg });
    },
  });

  const openEdit = (vendor) => { setForm(vendor); setDialog(vendor); };
  const openNew = () => { setForm(emptyVendor); setDialog('new'); };


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">

        <div>
          <h1 className="font-heading text-3xl font-bold">Vendors</h1>
          <p className="text-muted-foreground text-sm">{vendors.length} vendors</p>
        </div>
        <Button onClick={openNew}>
          <Plus className="w-4 h-4 mr-2" /> Add Vendor
        </Button>

      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {vendors.map(vendor => {
          const vendorSales = sales.filter(s => s.vendor_id === vendor.id);
          const vendorStock = items.filter(i => i.vendor_id === vendor.id);
          const revenue = vendorSales.reduce((sum, s) => sum + (s.sale_price || 0), 0);


          return (
            <Card key={vendor.id} className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Store className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold">{vendor.name}</h3>
                    <Badge variant={vendor.is_active ? 'secondary' : 'destructive'} className="text-xs">
                      {vendor.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(vendor)}>
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => deleteMutation.mutate(vendor.id)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-muted-foreground mb-4">
                {vendor.contact_person && <p>{vendor.contact_person}</p>}
                {vendor.location && <p className="flex items-center gap-1"><MapPin className="w-3 h-3" />{vendor.location}</p>}
                {vendor.email && <p className="flex items-center gap-1"><Mail className="w-3 h-3" />{vendor.email}</p>}
                {vendor.phone && <p className="flex items-center gap-1"><Phone className="w-3 h-3" />{vendor.phone}</p>}
              </div>

              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-border text-center">
                <div>
                  <p className="font-heading font-bold text-lg">{vendorSales.length}</p>
                  <p className="text-xs text-muted-foreground">Sales</p>
                </div>
                <div>
                  <p className="font-heading font-bold text-lg">{vendorStock.length}</p>
                  <p className="text-xs text-muted-foreground">Stock</p>
                </div>
                <div>
                  <p className="font-heading font-bold text-lg text-primary">R{(revenue / 1000).toFixed(1)}k</p>
                  <p className="text-xs text-muted-foreground">Revenue</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Dialog open={!!dialog} onOpenChange={() => setDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dialog === 'new' ? 'New Vendor' : 'Edit Vendor'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Name *</label>
              <Input value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">Contact Person</label>
              <Input value={form.contact_person || ''} onChange={(e) => setForm({ ...form, contact_person: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Email</label>
                <Input value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <label className="text-sm font-medium">Phone</label>
                <Input value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Location</label>
              <Input value={form.location || ''} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">Address</label>
              <Input value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">Linked User Email</label>
              <Input value={form.user_email || ''} onChange={(e) => setForm({ ...form, user_email: e.target.value })} placeholder="vendor@email.com" />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Active</label>
              <Switch checked={form.is_active} onCheckedChange={(v) => setForm({ ...form, is_active: v })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>Cancel</Button>
            <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending || !form.name}>
              {saveMutation.isPending ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}