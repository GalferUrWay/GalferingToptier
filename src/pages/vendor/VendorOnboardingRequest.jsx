import React, { useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/components/ui/use-toast';
import { AlertCircle } from 'lucide-react';

export default function VendorOnboardingRequest() {
  const { toast } = useToast();

  const [form, setForm] = useState({
    email: '',
    password: '',
    passwordConfirm: '',
    name: '',
    ownerName: '',
    storeLocation: '',
    taxNumber: '',
    csd: '',
    address: '',
    bankAccount: '',
    documentIdUrl: '',
    documentCipcUrl: '',
    documentBankUrl: '',
    agreeToTerms: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const passwordValid = useMemo(() => {
    if (!form.password) return false;
    if (form.password.length < 8) return false;
    if (form.password !== form.passwordConfirm) return false;
    return true;
  }, [form.password, form.passwordConfirm]);

  const onChange = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };




  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.agreeToTerms) {
      setError('You must agree to the terms and services.');
      return;
    }
    if (!passwordValid) {
      setError('Password must be at least 8 characters and match the confirmation.');
      return;
    }
    if (!form.name || !form.ownerName || !form.storeLocation || !form.taxNumber || !form.email) {
      setError('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        email: form.email,
        password: form.password,
        name: form.name,
        owner_name: form.ownerName,
        store_location: form.storeLocation,
        tax_number: form.taxNumber,
        csd: form.csd || undefined,
        address: form.address || undefined,
        business_bank_account: form.bankAccount || undefined,
        document_id_url: form.documentIdUrl || undefined,
        document_cipc_url: form.documentCipcUrl || undefined,
        document_bank_url: form.documentBankUrl || undefined,
        agree_to_terms: form.agreeToTerms,
        status: 'pending',
      };

      let created;
      try {
        created = await base44.entities.VendorApplication.create(payload);
      } catch {
        created = await base44.entities.VendorOnboarding.create(payload);
      }

      toast({ title: 'Request submitted', description: 'An admin will review your vendor onboarding request.' });
      setForm(prev => ({
        ...prev,
        password: '',
        passwordConfirm: '',
        agreeToTerms: false,
      }));
      return created;
    } catch (err) {
      const msg = (err && typeof err === 'object' && 'message' in err && err.message) ? err.message : 'Failed to submit request.';
      setError(msg);
      toast({ title: 'Submission failed', description: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold">Vendor Onboarding Request</h1>
        <p className="text-muted-foreground mt-1">Submit your business details and documents. Admin will review and respond.</p>
      </div>

      <Card className="p-6">
        <form onSubmit={onSubmit} className="space-y-6">
          {error && (
            <div className="flex items-start gap-2 text-destructive text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5" />
              <p>{error}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email (for account)</Label>
              <Input id="email" value={form.email} type="email" onChange={(e) => onChange('email', e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" value={form.password} type="password" onChange={(e) => onChange('password', e.target.value)} required />
              <p className="text-xs text-muted-foreground">Must be at least 8 characters.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="passwordConfirm">Confirm Password</Label>
              <Input id="passwordConfirm" value={form.passwordConfirm} type="password" onChange={(e) => onChange('passwordConfirm', e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Business store name *</Label>
              <Input id="name" value={form.name} onChange={(e) => onChange('name', e.target.value)} required />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ownerName">Owner name *</Label>
              <Input id="ownerName" value={form.ownerName} onChange={(e) => onChange('ownerName', e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="storeLocation">Business store location *</Label>
              <Input id="storeLocation" value={form.storeLocation} onChange={(e) => onChange('storeLocation', e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="taxNumber">Tax number (required) *</Label>
              <Input id="taxNumber" value={form.taxNumber} onChange={(e) => onChange('taxNumber', e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="csd">CSD (optional)</Label>
              <Input id="csd" value={form.csd} onChange={(e) => onChange('csd', e.target.value)} placeholder="Optional" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="address">Business address (optional)</Label>
              <Textarea id="address" value={form.address} onChange={(e) => onChange('address', e.target.value)} placeholder="Street, suburb, city" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="bankAccount">Business bank account (required for verification) *</Label>
              <Input id="bankAccount" value={form.bankAccount} onChange={(e) => onChange('bankAccount', e.target.value)} required />
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-heading font-semibold">Documents verification (paste URLs or backend-provided IDs)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="documentIdUrl">ID document</Label>
                <Input id="documentIdUrl" value={form.documentIdUrl} onChange={(e) => onChange('documentIdUrl', e.target.value)} placeholder="https://..." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="documentCipcUrl">CIPC document</Label>
                <Input id="documentCipcUrl" value={form.documentCipcUrl} onChange={(e) => onChange('documentCipcUrl', e.target.value)} placeholder="https://..." />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="documentBankUrl">Business bank account proof</Label>
                <Input id="documentBankUrl" value={form.documentBankUrl} onChange={(e) => onChange('documentBankUrl', e.target.value)} placeholder="https://..." />
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Checkbox
              id="agree"
              checked={form.agreeToTerms}
              onCheckedChange={(v) => onChange('agreeToTerms', !!v)}
            />
            <div className="space-y-1">
              <Label htmlFor="agree" className="cursor-pointer">I agree to the terms and services</Label>
              <p className="text-xs text-muted-foreground">By submitting, you agree to Galfering’s terms and vendor services.</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button type="submit" disabled={submitting || !passwordValid} className="px-6">
              {submitting ? 'Submitting...' : 'Submit Request'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}


