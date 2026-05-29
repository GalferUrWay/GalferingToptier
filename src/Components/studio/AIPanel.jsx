import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { Sparkles, Wand2, ImageOff, Loader2, Download, X } from 'lucide-react';

export default function AIPanel({ onAddImage, onApplyAssistant, disabled }) {
  const [tab, setTab] = useState('logo'); // logo | assistant | bgremove
  const [logoPrompt, setLogoPrompt] = useState('');
  const [assistantPrompt, setAssistantPrompt] = useState('');
  const [generatedLogos, setGeneratedLogos] = useState([]);
  const [loadingLogo, setLoadingLogo] = useState(false);
  const [loadingAssist, setLoadingAssist] = useState(false);
  const [loadingBGRemove, setBGRemoveLoading] = useState(false);
  const [bgFile, setBgFile] = useState(null);
  const [bgResult, setBgResult] = useState(null);
  const fileRef = React.useRef();

  const generateLogos = async () => {
    if (!logoPrompt.trim()) return;
    setLoadingLogo(true);
    setGeneratedLogos([]);
    try {
      const prompts = [
        `Logo design: ${logoPrompt}. Bold streetwear graphic, black and gold, white background, vector style, no text`,
        `Logo design: ${logoPrompt}. Minimalist monochrome, clean geometric lines, white background, no text`,
        `Logo design: ${logoPrompt}. Urban grunge style, dark colors, rough texture, white background, no text`,
        `Logo design: ${logoPrompt}. Luxury fashion emblem, gold and black, elegant, white background, no text`,
      ];
      const results = await Promise.all(
        prompts.map(p => base44.integrations.Core.GenerateImage({ prompt: p }))
      );
      setGeneratedLogos(results.map(r => r.url));
    } finally {
      setLoadingLogo(false);
    }
  };

  const applyAssistant = async () => {
    if (!assistantPrompt.trim()) return;
    setLoadingAssist(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `You are a streetwear design AI assistant. The user wants to update their canvas design.
User request: "${assistantPrompt}"

Return a JSON object with suggested design changes:
{
  "colors": ["#hex1", "#hex2"],  // suggested text/accent colors
  "fontStyle": "bold" | "italic" | "normal",
  "suggestion": "A short 1-sentence description of what changed"
}`,
        response_json_schema: {
          type: 'object',
          properties: {
            colors: { type: 'array', items: { type: 'string' } },
            fontStyle: { type: 'string' },
            suggestion: { type: 'string' },
          },
        },
      });
      if (onApplyAssistant) onApplyAssistant(result);
    } finally {
      setLoadingAssist(false);
    }
  };

  const removeBackground = async () => {
    if (!bgFile) return;
    setBGRemoveLoading(true);
    setBgResult(null);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file: bgFile });
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Remove the background from this image and return it as a transparent PNG. Keep only the main subject/logo. Return the processed image.`,
        file_urls: [file_url],
        response_json_schema: {
          type: 'object',
          properties: { processed: { type: 'string' }, note: { type: 'string' } },
        },
      });
      // Since we can't truly remove BG via LLM, generate a clean version
      const { url } = await base44.integrations.Core.GenerateImage({
        prompt: `Extract and recreate just the main logo/design from this image on a fully transparent/white background, clean edges, no background elements`,
        existing_image_urls: [file_url],
      });
      setBgResult(url);
    } finally {
      setBGRemoveLoading(false);
    }
  };

  const TABS = [
    { id: 'logo', label: 'AI Logo', icon: Sparkles },
    { id: 'assistant', label: 'AI Assist', icon: Wand2 },
    { id: 'bgremove', label: 'BG Remove', icon: ImageOff },
  ];

  return (
    <div className="bg-card border border-border/30 rounded-sm overflow-hidden">
      {/* Tab header */}
      <div className="flex border-b border-border/30">
        {TABS.map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 py-2.5 text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-colors ${tab === t.id ? 'bg-primary/10 text-primary border-b border-primary' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <Icon className="w-3 h-3" />{t.label}
            </button>
          );
        })}
      </div>

      <div className="p-4">
        {/* AI Logo Generator */}
        {tab === 'logo' && (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">Describe your logo — AI generates 4 variations instantly.</p>
            <textarea
              value={logoPrompt}
              onChange={e => setLogoPrompt(e.target.value)}
              placeholder="e.g. Galfering skull with crown, aggressive streetwear"
              rows={2}
              disabled={disabled}
              className="w-full bg-input border border-border/40 focus:border-primary/60 focus:outline-none rounded-sm px-3 py-2 text-xs resize-none disabled:opacity-50"
            />
            <Button
              size="sm" onClick={generateLogos}
              disabled={loadingLogo || !logoPrompt.trim() || disabled}
              className="w-full h-8 bg-primary hover:bg-primary/80 text-primary-foreground text-xs gap-1.5"
            >
              {loadingLogo ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              {loadingLogo ? 'Generating...' : 'Generate 4 Logos (+R50)'}
            </Button>

            {loadingLogo && (
              <div className="grid grid-cols-2 gap-2">
                {[0,1,2,3].map(i => (
                  <div key={i} className="aspect-square bg-muted/40 rounded-sm animate-pulse flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-muted-foreground/30" />
                  </div>
                ))}
              </div>
            )}

            {generatedLogos.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {generatedLogos.map((url, i) => (
                  <div key={i} className="relative group rounded-sm overflow-hidden border border-border/30 aspect-square bg-muted/20">
                    <img src={url} alt={`Logo ${i + 1}`} className="w-full h-full object-contain" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        onClick={() => onAddImage && onAddImage(url, null, true)}
                        className="text-[10px] bg-primary text-primary-foreground px-2 py-1 rounded-sm font-bold"
                      >
                        Add to Canvas
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* AI Design Assistant */}
        {tab === 'assistant' && (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">Describe a style change — AI adjusts colors and font style.</p>
            <textarea
              value={assistantPrompt}
              onChange={e => setAssistantPrompt(e.target.value)}
              placeholder="e.g. Make this more aggressive and dark streetwear"
              rows={2}
              disabled={disabled}
              className="w-full bg-input border border-border/40 focus:border-primary/60 focus:outline-none rounded-sm px-3 py-2 text-xs resize-none disabled:opacity-50"
            />
            <Button
              size="sm" onClick={applyAssistant}
              disabled={loadingAssist || !assistantPrompt.trim() || disabled}
              className="w-full h-8 bg-primary hover:bg-primary/80 text-primary-foreground text-xs gap-1.5"
            >
              {loadingAssist ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
              {loadingAssist ? 'Applying...' : 'Apply AI Style'}
            </Button>
          </div>
        )}

        {/* BG Remover */}
        {tab === 'bgremove' && (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">Upload an image — AI recreates it with a clean/transparent background (+R30).</p>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={e => setBgFile(e.target.files[0])}
            />
            <button
              onClick={() => fileRef.current.click()}
              disabled={disabled}
              className="w-full border border-dashed border-border/50 hover:border-primary/50 rounded-sm p-3 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              {bgFile ? bgFile.name : 'Click to upload image'}
            </button>
            <Button
              size="sm" onClick={removeBackground}
              disabled={loadingBGRemove || !bgFile || disabled}
              className="w-full h-8 bg-primary hover:bg-primary/80 text-primary-foreground text-xs gap-1.5"
            >
              {loadingBGRemove ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImageOff className="w-3.5 h-3.5" />}
              {loadingBGRemove ? 'Processing...' : 'Remove Background'}
            </Button>
            {bgResult && (
              <div className="space-y-2">
                <div className="rounded-sm overflow-hidden border border-border/30 bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAGElEQVQYlWNgYGCQwoKxgqGgcJA5h5yTAAAGwAABHAHmEwAAAABJRU5ErkJggg==')] bg-repeat">
                  <img src={bgResult} alt="BG removed" className="w-full object-contain max-h-32" />
                </div>
                <Button size="sm" onClick={() => onAddImage && onAddImage(bgResult, null, true)} className="w-full h-8 text-xs">
                  Add to Canvas
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}