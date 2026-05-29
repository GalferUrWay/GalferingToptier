import React, { useMemo, useState } from 'react';

// This codebase appears to be plain JS (no TS strict typing). Avoid adding TS-specific constructs.


import { base44 } from '@/api/base44Client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import { useToast } from '@/components/ui/use-toast';
import { Plus, Pencil, Trash2, Image as ImageIcon, Search } from 'lucide-react';

const emptyCategory = {
  name: '',
  description: '',
  image_url: '',
  is_active: true,
};

export default function AdminCategories() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState('new'); // 'new' | 'edit'
  const [form, setForm] = useState(emptyCategory);
  const [editingId, setEditingId] = useState(null);

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => base44.entities.Category.list('-created_date', 500),
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((c) => {
      const name = (c.name || '').toLowerCase();
      const desc = (c.description || '').toLowerCase();
      return name.includes(q) || desc.includes(q);
    });
  }, [categories, search]);

  const openNew = () => {
    setDialogMode('new');
    setEditingId(null);
    setForm(emptyCategory);
    setDialogOpen(true);
  };

  const openEdit = (cat) => {
    setDialogMode('edit');
    setEditingId(cat.id);
    setForm({
      name: cat.name || '',
      description: cat.description || '',
      image_url: cat.image_url || '',
      is_active: cat.is_active ?? true,
    });
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name: form.name,
        description: form.description,
        image_url: form.image_url,
        is_active: !!form.is_active,
      };

      if (dialogMode === 'new') {
        return base44.entities.Category.create(payload);
      }

      if (!editingId) throw new Error('No category selected');
      return base44.entities.Category.update(editingId, payload);
    },
    onSuccess: () => {
      toast({
        title: dialogMode === 'new' ? 'Category created' : 'Category updated',
      });
      setDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    },
    onError: (e) => {
      toast({
        title: 'Save failed',
        description: String(e?.message || e),
        variant: 'destructive',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => base44.entities.Category.delete(id),
    onSuccess: () => {
      toast({ title: 'Category deleted' });
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    },
    onError: (e) => {
      toast({ title: 'Delete failed', description: String(e?.message || e), variant: 'destructive' });
    },
  });

  if (isLoading) {
    return (
      <div className="p-6">
        <p className="text-muted-foreground">Loading categories…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-heading text-3xl font-bold">Product Categories</h1>
          <p className="text-muted-foreground text-sm">Create and manage categories used on the storefront.</p>
        </div>

        <Button onClick={openNew}>
          <Plus className="w-4 h-4 mr-2" /> Add Category
        </Button>
      </div>

      <Card className="p-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories…"
              className="pl-10"
            />
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Category</TableHead>
              <TableHead className="w-48">Status</TableHead>
              <TableHead className="w-80">Media</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">
                  No categories found.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold truncate">{c.name}</span>
                      {c.description ? (
                        <span className="text-xs text-muted-foreground line-clamp-1">{c.description}</span>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </div>
                  </TableCell>

                  <TableCell>
                    <Badge variant={c.is_active === false ? 'destructive' : 'secondary'}>
                      {c.is_active === false ? 'Inactive' : 'Active'}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded bg-muted/30 border border-border/40 flex items-center justify-center overflow-hidden">
                        {c.image_url ? (
                          <img
                            src={c.image_url}
                            alt={c.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="w-4 h-4 text-muted-foreground" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-muted-foreground truncate">{c.image_url || 'No image'}</p>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(c)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        onClick={() => {
                          const ok = window.confirm(`Delete category “${c.name}”?`);
                          if (ok) deleteMutation.mutate(c.id);
                        }}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[640px]">
          <DialogHeader>
            <DialogTitle>{dialogMode === 'new' ? 'Add Category' : 'Edit Category'}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Name *</label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Hoodies"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Description</label>
              <Input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Short category description"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Image URL</label>
              <Input
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                placeholder="https://..."
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Active</label>
              <Switch
                checked={form.is_active}
                onCheckedChange={(v) => setForm({ ...form, is_active: v })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending || !form.name.trim()}
            >
              {saveMutation.isPending ? 'Saving…' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

