import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Type, ImagePlus, Trash2, Copy, Bold, Italic, ChevronUp, ChevronDown, Minus, Plus } from 'lucide-react';

const TEXT_COLORS = ['#b8962e', '#ffffff', '#000000', '#ef4444', '#22c55e', '#3b82f6', '#a855f7', '#f97316'];

export default function CanvasToolbar({
  onAddText, onUploadImage, onDelete, onDuplicate,
  onBringForward, onSendBackward, selectedType,
  fontSize, onFontSizeChange, onBold, onItalic,
  onTextColor, selectedColor, disabled = false,
}) {
  const fileRef = useRef();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) onUploadImage(file);
    e.target.value = '';
  };

  return (
    <div className={`flex flex-wrap items-center gap-2 p-3 bg-card border border-border/40 rounded-sm ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
      {/* Add tools */}
      <div className="flex items-center gap-1.5 pr-3 border-r border-border/30">
        <Button size="sm" variant="outline" className="gap-1.5 h-8 text-xs border-border/50 hover:border-primary/50 hover:text-primary" onClick={onAddText}>
          <Type className="w-3.5 h-3.5" /> Text
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 h-8 text-xs border-border/50 hover:border-primary/50 hover:text-primary" onClick={() => fileRef.current.click()}>
          <ImagePlus className="w-3.5 h-3.5" /> Logo / Image
        </Button>
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/jpg,image/svg+xml" className="hidden" onChange={handleFileChange} />
      </div>

      {/* Text formatting */}
      {selectedType === 'text' && (
        <div className="flex items-center gap-1.5 pr-3 border-r border-border/30 flex-wrap">
          <Button size="sm" variant="outline" className="h-8 w-8 p-0 border-border/50 hover:border-primary/50" onClick={onBold}>
            <Bold className="w-3.5 h-3.5" />
          </Button>
          <Button size="sm" variant="outline" className="h-8 w-8 p-0 border-border/50 hover:border-primary/50" onClick={onItalic}>
            <Italic className="w-3.5 h-3.5" />
          </Button>
          <div className="flex items-center gap-1">
            <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => onFontSizeChange(-2)}>
              <Minus className="w-3 h-3" />
            </Button>
            <span className="text-xs font-mono w-7 text-center">{fontSize}</span>
            <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => onFontSizeChange(2)}>
              <Plus className="w-3 h-3" />
            </Button>
          </div>
          {/* Text color swatches */}
          <div className="flex items-center gap-1 pl-1 border-l border-border/30">
            {TEXT_COLORS.map(c => (
              <button
                key={c}
                onClick={() => onTextColor(c)}
                title={c}
                style={{ background: c }}
                className={`w-5 h-5 rounded-full border-2 transition-transform hover:scale-110 ${selectedColor === c ? 'border-white scale-110' : 'border-transparent'}`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Layer controls */}
      <div className="flex items-center gap-1.5 pr-3 border-r border-border/30">
        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-primary" onClick={onBringForward} title="Bring Forward">
          <ChevronUp className="w-3.5 h-3.5" />
        </Button>
        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-primary" onClick={onSendBackward} title="Send Backward">
          <ChevronDown className="w-3.5 h-3.5" />
        </Button>
        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-primary" onClick={onDuplicate} title="Duplicate">
          <Copy className="w-3.5 h-3.5" />
        </Button>
      </div>

      <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive" onClick={onDelete} title="Delete selected">
        <Trash2 className="w-3.5 h-3.5" />
      </Button>
    </div>
  );
}