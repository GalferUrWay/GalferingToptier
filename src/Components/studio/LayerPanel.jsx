import React from 'react';
import { Eye, EyeOff, Lock, Unlock, ChevronUp, ChevronDown, Trash2 } from 'lucide-react';

export default function LayerPanel({ elements, selectedId, onSelect, onToggleLock, onToggleHide, onBringForward, onSendBackward, onDelete, disabled }) {
  if (!elements || elements.length === 0) {
    return <p className="text-xs text-muted-foreground text-center py-4">No elements on canvas</p>;
  }

  const reversed = [...elements].reverse();

  return (
    <div className="space-y-1">
      {reversed.map((el, i) => {
        const realIdx = elements.length - 1 - i;
        const isSelected = el.id === selectedId;
        return (
          <div
            key={el.id}
            onClick={() => !disabled && onSelect(el.id)}
            className={`flex items-center gap-2 px-2 py-1.5 rounded-sm cursor-pointer transition-colors text-xs ${
              isSelected ? 'bg-primary/10 border border-primary/30' : 'hover:bg-muted/30 border border-transparent'
            } ${el.hidden ? 'opacity-40' : ''}`}
          >
            {/* Layer number */}
            <span className="text-[10px] text-muted-foreground/40 w-3 shrink-0">{realIdx + 1}</span>

            {/* Type icon + label */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1">
                <span className={`text-[10px] px-1 py-0.5 rounded-sm ${el.type === 'text' ? 'bg-blue-900/40 text-blue-300' : el.isAI ? 'bg-purple-900/40 text-purple-300' : 'bg-muted text-muted-foreground'}`}>
                  {el.type === 'text' ? 'T' : el.isAI ? 'AI' : 'IMG'}
                </span>
                <span className="truncate text-foreground/80">
                  {el.type === 'text' ? `"${el.text}"` : `Image ${realIdx + 1}`}
                </span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-0.5 shrink-0" onClick={e => e.stopPropagation()}>
              <button
                onClick={() => onToggleHide(el.id)}
                disabled={disabled}
                className="w-5 h-5 flex items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-30"
                title={el.hidden ? 'Show' : 'Hide'}
              >
                {el.hidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              </button>
              <button
                onClick={() => onToggleLock(el.id)}
                disabled={disabled}
                className="w-5 h-5 flex items-center justify-center text-muted-foreground hover:text-primary disabled:opacity-30"
                title={el.locked ? 'Unlock' : 'Lock'}
              >
                {el.locked ? <Lock className="w-3 h-3 text-primary/70" /> : <Unlock className="w-3 h-3" />}
              </button>
              <button
                onClick={() => { onSelect(el.id); onBringForward(); }}
                disabled={disabled || realIdx === elements.length - 1}
                className="w-5 h-5 flex items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-20"
                title="Bring Forward"
              >
                <ChevronUp className="w-3 h-3" />
              </button>
              <button
                onClick={() => { onSelect(el.id); onSendBackward(); }}
                disabled={disabled || realIdx === 0}
                className="w-5 h-5 flex items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-20"
                title="Send Backward"
              >
                <ChevronDown className="w-3 h-3" />
              </button>
              <button
                onClick={() => { onSelect(el.id); onDelete(); }}
                disabled={disabled || el.locked}
                className="w-5 h-5 flex items-center justify-center text-muted-foreground hover:text-destructive disabled:opacity-20"
                title="Delete"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}