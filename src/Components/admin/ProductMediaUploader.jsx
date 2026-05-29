import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Upload, Trash2, GripVertical, Play, Image, Loader2, Plus } from 'lucide-react';

export default function ProductMediaUploader({ productId }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);

  const { data: media = [], isLoading } = useQuery({
    queryKey: ['product-media', productId],
    queryFn: () => base44.entities.ProductMedia.filter({ product_id: productId }, 'position', 50),
    enabled: !!productId,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.ProductMedia.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['product-media', productId] }),
  });

  const reorderMutation = useMutation({
    mutationFn: ({ id, position }) => base44.entities.ProductMedia.update(id, { position }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['product-media', productId] }),
  });

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const isVideo = file.type.startsWith('video/');
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        await base44.entities.ProductMedia.create({
          product_id: productId,
          type: isVideo ? 'video' : 'image',
          url: file_url,
          position: media.length + i + 1,
        });
      }
      queryClient.invalidateQueries({ queryKey: ['product-media', productId] });
      toast({ title: `${files.length} file(s) uploaded` });
    } catch {
      toast({ title: 'Upload failed', variant: 'destructive' });
    }
    setUploading(false);
    e.target.value = '';
  };

  const moveUp = (item) => {
    const sorted = [...media].sort((a, b) => a.position - b.position);
    const idx = sorted.findIndex(m => m.id === item.id);
    if (idx <= 0) return;
    const prev = sorted[idx - 1];
    reorderMutation.mutate({ id: item.id, position: prev.position });
    reorderMutation.mutate({ id: prev.id, position: item.position });
  };

  const sorted = [...media].sort((a, b) => a.position - b.position);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">Media ({media.length} files)</p>
        <label className={`cursor-pointer flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-sm border border-border/50 hover:border-primary/50 hover:text-primary transition-colors ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
          {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
          {uploading ? 'Uploading...' : 'Add Media'}
          <input type="file" accept="image/*,video/*" multiple className="hidden" onChange={handleFileUpload} />
        </label>
      </div>

      {isLoading ? (
        <div className="h-20 flex items-center justify-center text-muted-foreground text-xs">Loading...</div>
      ) : sorted.length === 0 ? (
        <label className="block border-2 border-dashed border-border/40 rounded-sm p-6 text-center cursor-pointer hover:border-primary/40 transition-colors">
          <Upload className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
          <p className="text-xs text-muted-foreground">Drag & drop or click to upload images/videos</p>
          <p className="text-[10px] text-muted-foreground/50 mt-1">PNG, JPG, MP4, MOV — no compression applied</p>
          <input type="file" accept="image/*,video/*" multiple className="hidden" onChange={handleFileUpload} />
        </label>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {sorted.map((item, i) => (
            <div key={item.id} className="relative group aspect-square rounded-sm overflow-hidden bg-muted border border-border/30">
              {item.type === 'video' ? (
                <div className="w-full h-full flex items-center justify-center bg-black/80">
                  <Play className="w-6 h-6 text-primary" />
                  <video src={item.url} className="absolute inset-0 w-full h-full object-cover opacity-40" muted />
                </div>
              ) : (
                <img src={item.url} alt="" className="w-full h-full object-cover" loading="lazy" />
              )}

              {/* Position badge */}
              <div className="absolute top-1 left-1 bg-black/70 text-white text-[9px] px-1.5 py-0.5 rounded font-bold">
                {i === 0 ? 'MAIN' : `#${item.position}`}
              </div>

              {/* Type badge */}
              <div className="absolute top-1 right-1 bg-black/70 rounded p-0.5">
                {item.type === 'video' ? <Play className="w-2.5 h-2.5 text-primary" /> : <Image className="w-2.5 h-2.5 text-muted-foreground" />}
              </div>

              {/* Controls overlay */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                {i > 0 && (
                  <button onClick={() => moveUp(item)} className="w-7 h-7 bg-white/10 hover:bg-primary/60 rounded text-white text-xs flex items-center justify-center">
                    <GripVertical className="w-3.5 h-3.5" />
                  </button>
                )}
                <button onClick={() => deleteMutation.mutate(item.id)} className="w-7 h-7 bg-white/10 hover:bg-destructive rounded flex items-center justify-center">
                  <Trash2 className="w-3.5 h-3.5 text-white" />
                </button>
              </div>
            </div>
          ))}

          {/* Add more */}
          <label className="aspect-square rounded-sm border-2 border-dashed border-border/30 hover:border-primary/40 cursor-pointer flex items-center justify-center transition-colors">
            <Plus className="w-5 h-5 text-muted-foreground" />
            <input type="file" accept="image/*,video/*" multiple className="hidden" onChange={handleFileUpload} />
          </label>
        </div>
      )}
    </div>
  );
}