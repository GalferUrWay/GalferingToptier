import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { Sparkles, Loader2, ImagePlus, Eraser } from 'lucide-react';

export default function AILogoPanel({ onImportToCanvas, disabled }) {
  const [prompt, setPrompt] = useState('');
  const [logos, setLogos] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [removingBg, setRemovingBg] = useState(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setGenerating(true);
    setLogos([]);
    const variants = [
      `${prompt} — bold streetwear logo, black and gold, transparent background, vector style`,
      `${prompt} — minimal geometric logo, white on dark, clean lines, transparent background`,
      `${prompt} — aggressive urban brand logo, red and black, grunge style, transparent background`,
      `${prompt} — luxury fashion emblem, gold metallic, serif typography, transparent background`,
    ];
    const results = await Promise.all(
      variants.map(v =>
        base44.integrations.Core.GenerateImage({ prompt: v })
          .then(r => ({ url: r.url, prompt: v }))
          .catch(() => null)
      )
    );
    setLogos(results.filter(Boolean));
    setGenerating(false);
  };

  const handleRemoveBg = async (logo, idx) => {
    setRemovingBg(idx);
    // Use AI to regenerate with explicit transparent bg
    const result = await base44.integrations.Core.GenerateImage({
      prompt: `${logo.prompt}, pure transparent PNG background, isolated subject only, no background whatsoever`,
      existing_image_urls: [logo.url],
    });
    setLogos(prev => prev.map((l, i) => i === idx ? { ...l, url: result.url } : l));
    setRemovingBg(null);
  };

  return (
    <div className="space-y-3">
      <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-semibold flex items-center gap-1.5">
        <Sparkles className="w-3 h-3 text-primary" /> AI Logo Generator
      </p>

      <div className="flex gap-2">
        <input
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleGenerate()}
          placeholder="e.g. Dragon skull streetwear..."
          disabled={disabled || generating}
          className="flex-1 bg-input border border-border/40 focus:border-primary/60 focus:outline-none rounded-sm px-3 py-2 text-xs disabled:opacity-50"
        />
        <Button
          size="sm"
          className="h-9 px-3 bg-primary hover:bg-primary/80 gap-1.5 text-xs shrink-0"
          onClick={handleGenerate}
          disabled={disabled || generating || !prompt.trim()}
        >
          {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
          {generating ? 'Generating...' : 'Generate 4'}
        </Button>
      </div>

      {generating && (
        <div className="grid grid-cols-2 gap-2">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="aspect-square bg-muted/40 rounded-sm border border-border/30 flex items-center justify-center">
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ))}
        </div>
      )}

      {logos.length > 0 && !generating && (
        <div className="grid grid-cols-2 gap-2">
          {logos.map((logo, idx) => (
            <div key={idx} className="relative group rounded-sm overflow-hidden border border-border/30 bg-muted/20">
              <img src={logo.url} alt={`Logo ${idx + 1}`} className="w-full aspect-square object-contain" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5">
                <Button
                  size="sm"
                  className="h-7 text-[10px] gap-1 bg-primary hover:bg-primary/80 px-2"
                  onClick={() => onImportToCanvas(logo.url)}
                >
                  <ImagePlus className="w-3 h-3" /> Use This
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-[10px] gap-1 border-white/30 text-white hover:bg-white/20 px-2"
                  onClick={() => handleRemoveBg(logo, idx)}
                  disabled={removingBg === idx}
                >
                  {removingBg === idx ? <Loader2 className="w-3 h-3 animate-spin" /> : <Eraser className="w-3 h-3" />}
                  {removingBg === idx ? 'Processing...' : 'Remove BG'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {logos.length === 0 && !generating && (
        <p className="text-[10px] text-muted-foreground/60 text-center py-4">
          Describe your logo concept → AI generates 4 variants
        </p>
      )}
    </div>
  );
}