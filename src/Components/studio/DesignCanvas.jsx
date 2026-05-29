import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef } from 'react';

export const CANVAS_W = 500;
export const CANVAS_H = 600;

const SAFE_X = 100, SAFE_Y = 100, SAFE_W = 300, SAFE_H = 380;
const BLEED_X = 80, BLEED_Y = 80, BLEED_W = 340, BLEED_H = 420;
const GRID_SIZE = 20;
const HANDLE_SIZE = 9;

let _idCounter = 0;
const uid = () => `el_${++_idCounter}_${Date.now()}`;

export default forwardRef(function DesignCanvas({
  baseColor, baseType, side, locked = false,
  snapToGrid = false, showGrid = false,
  onElementsChange,
}, ref) {
  const canvasRef = useRef();
  const [elements, setElements] = useState([]);
  const [selected, setSelected] = useState(null);
  const [qualityWarning, setQualityWarning] = useState(null);
  const [outOfBoundsWarning, setOutOfBoundsWarning] = useState(false);
  const dragState = useRef(null);

  // Undo/redo stacks
  const undoStack = useRef([]);
  const redoStack = useRef([]);

  const pushUndo = (els) => {
    undoStack.current.push(JSON.stringify(els));
    if (undoStack.current.length > 40) undoStack.current.shift();
    redoStack.current = [];
  };

  const snapVal = (v) => snapToGrid ? Math.round(v / GRID_SIZE) * GRID_SIZE : v;

  const isOutsideSafeZone = (el) => {
    const left = el.x - el.w / 2, right = el.x + el.w / 2;
    const top = el.y - el.h / 2, bottom = el.y + el.h / 2;
    return left < SAFE_X || right > SAFE_X + SAFE_W || top < SAFE_Y || bottom > SAFE_Y + SAFE_H;
  };

  const updateElements = (newEls) => {
    setElements(newEls);
    if (onElementsChange) onElementsChange(newEls);
    const anyOut = newEls.some(isOutsideSafeZone);
    setOutOfBoundsWarning(anyOut);
  };

  useImperativeHandle(ref, () => ({
    addText: () => {
      if (locked) return;
      const el = {
        id: uid(), type: 'text', text: 'YOUR TEXT',
        x: CANVAS_W / 2, y: CANVAS_H / 2,
        w: 160, h: 36,
        fontSize: 28, color: '#b8962e', bold: false, italic: false,
        rotation: 0, side, locked: false, hidden: false,
      };
      setElements(prev => { pushUndo(prev); const next = [...prev, el]; updateElements(next); return next; });
      setSelected(el.id);
    },
    addImage: (dataUrl, originalFile, isAI = false) => {
      if (locked) return;
      if (!isAI) checkImageQuality(originalFile, (w) => setQualityWarning(w));
      const img = new Image();
      img.onload = () => {
        const maxSize = 200;
        const ratio = img.width / img.height;
        const h = ratio >= 1 ? maxSize / ratio : maxSize;
        const w = h * ratio;
        const el = {
          id: uid(), type: 'image', src: dataUrl,
          x: CANVAS_W / 2, y: CANVAS_H / 2,
          w, h, rotation: 0, side,
          originalWidth: img.width, originalHeight: img.height,
          locked: false, hidden: false, isAI,
        };
        setElements(prev => {
          pushUndo(prev);
          const next = [...prev, el];
          updateElements(next);
          return next;
        });
        setSelected(el.id);
      };
      img.src = dataUrl;
    },
    deleteSelected: () => {
      if (locked) return;
      setElements(prev => {
        const el = prev.find(e => e.id === selected);
        if (el?.locked) return prev;
        pushUndo(prev);
        const next = prev.filter(e => e.id !== selected);
        updateElements(next);
        return next;
      });
      setSelected(null);
    },
    duplicateSelected: () => {
      if (locked) return;
      setElements(prev => {
        const el = prev.find(e => e.id === selected);
        if (!el) return prev;
        pushUndo(prev);
        const copy = { ...el, id: uid(), x: el.x + 20, y: el.y + 20 };
        const next = [...prev, copy];
        updateElements(next);
        return next;
      });
    },
    bringForward: () => {
      if (locked) return;
      setElements(prev => {
        const idx = prev.findIndex(e => e.id === selected);
        if (idx < prev.length - 1) {
          pushUndo(prev);
          const next = [...prev];
          [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
          updateElements(next);
          return next;
        }
        return prev;
      });
    },
    sendBackward: () => {
      if (locked) return;
      setElements(prev => {
        const idx = prev.findIndex(e => e.id === selected);
        if (idx > 0) {
          pushUndo(prev);
          const next = [...prev];
          [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
          updateElements(next);
          return next;
        }
        return prev;
      });
    },
    toggleLockElement: (id) => {
      setElements(prev => {
        const next = prev.map(e => e.id === id ? { ...e, locked: !e.locked } : e);
        updateElements(next);
        return next;
      });
    },
    toggleHideElement: (id) => {
      setElements(prev => {
        const next = prev.map(e => e.id === id ? { ...e, hidden: !e.hidden } : e);
        updateElements(next);
        return next;
      });
    },
    changeFontSize: (delta) => {
      if (locked) return;
      setElements(prev => {
        const next = prev.map(e =>
          e.id === selected && e.type === 'text'
            ? { ...e, fontSize: Math.max(10, (e.fontSize || 24) + delta), h: Math.max(10, (e.fontSize || 24) + delta) + 8 }
            : e
        );
        updateElements(next);
        return next;
      });
    },
    toggleBold: () => {
      if (locked) return;
      setElements(prev => { const next = prev.map(e => e.id === selected && e.type === 'text' ? { ...e, bold: !e.bold } : e); updateElements(next); return next; });
    },
    toggleItalic: () => {
      if (locked) return;
      setElements(prev => { const next = prev.map(e => e.id === selected && e.type === 'text' ? { ...e, italic: !e.italic } : e); updateElements(next); return next; });
    },
    setTextColor: (color) => {
      if (locked) return;
      setElements(prev => { const next = prev.map(e => e.id === selected && e.type === 'text' ? { ...e, color } : e); updateElements(next); return next; });
    },
    updateSelected: (patch) => {
      if (locked) return;
      setElements(prev => { const next = prev.map(e => e.id === selected ? { ...e, ...patch } : e); updateElements(next); return next; });
    },
    undo: () => {
      if (undoStack.current.length === 0) return;
      const prev = JSON.parse(undoStack.current.pop());
      redoStack.current.push(JSON.stringify(elements));
      setElements(prev);
      updateElements(prev);
      setSelected(null);
    },
    redo: () => {
      if (redoStack.current.length === 0) return;
      const next = JSON.parse(redoStack.current.pop());
      undoStack.current.push(JSON.stringify(elements));
      setElements(next);
      updateElements(next);
    },
    canUndo: () => undoStack.current.length > 0,
    canRedo: () => redoStack.current.length > 0,
    selectElement: (id) => setSelected(id),
    getSelected: () => elements.find(e => e.id === selected) || null,
    getElements: () => elements,
    setElements: (els) => { setElements(els); updateElements(els); setSelected(null); },
    clearWarning: () => setQualityWarning(null),
    toDataURL: (scale = 1, exportClean = false) => {
      const offscreen = document.createElement('canvas');
      offscreen.width = CANVAS_W * scale;
      offscreen.height = CANVAS_H * scale;
      const ctx = offscreen.getContext('2d');
      ctx.scale(scale, scale);
      renderToContext(ctx, elements, baseColor, baseType, null, false, exportClean);
      return offscreen.toDataURL('image/png', 1.0);
    },
    toVendorJSON: () => elements.map(el => ({
      id: el.id, type: el.type,
      x: Math.round(el.x), y: Math.round(el.y),
      w: Math.round(el.w), h: Math.round(el.h),
      rotation: Math.round(el.rotation || 0), side: el.side,
      outsideSafeZone: isOutsideSafeZone(el),
      ...(el.type === 'text' ? { text: el.text, fontSize: el.fontSize, color: el.color } : {}),
    })),
    qualityWarning,
    outOfBoundsWarning,
  }), [elements, selected, locked, snapToGrid, baseColor, baseType, qualityWarning, outOfBoundsWarning]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    renderToContext(ctx, elements, baseColor, baseType, selected, showGrid);
  }, [elements, selected, baseColor, baseType, showGrid]);

  // Preload images
  useEffect(() => {
    setElements(prev => prev.map(el => {
      if (el.type === 'image' && el.src && !el._imgEl) {
        const img = new Image();
        img.src = el.src;
        img.onload = () => setElements(p => p.map(e => e.id === el.id ? { ...e, _imgEl: img } : e));
        return { ...el, _imgEl: null };
      }
      return el;
    }));
  }, [elements.length]);

  const getPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
  };

  const getElementBounds = (el) => ({
    left: el.x - el.w / 2, top: el.y - el.h / 2,
    right: el.x + el.w / 2, bottom: el.y + el.h / 2,
  });

  const hitTestHandle = (pos, el) => {
    if (!el) return null;
    const b = getElementBounds(el);
    const hs = HANDLE_SIZE + 4;
    const handles = [
      { name: 'tl', x: b.left, y: b.top }, { name: 'tr', x: b.right, y: b.top },
      { name: 'br', x: b.right, y: b.bottom }, { name: 'bl', x: b.left, y: b.bottom },
      { name: 'rotate', x: el.x, y: b.top - 20 },
    ];
    for (const h of handles) {
      if (Math.abs(pos.x - h.x) < hs && Math.abs(pos.y - h.y) < hs) return h.name;
    }
    return null;
  };

  const hitTest = (pos) => {
    for (let i = elements.length - 1; i >= 0; i--) {
      const el = elements[i];
      if (el.hidden) continue;
      const b = getElementBounds(el);
      if (pos.x >= b.left - 6 && pos.x <= b.right + 6 && pos.y >= b.top - 6 && pos.y <= b.bottom + 6) return el;
    }
    return null;
  };

  const onMouseDown = (e) => {
    if (locked) return;
    e.preventDefault();
    const pos = getPos(e);
    const selEl = elements.find(el => el.id === selected);
    if (selEl) {
      const handle = hitTestHandle(pos, selEl);
      if (handle) {
        pushUndo(elements);
        dragState.current = { mode: handle, id: selEl.id, startPos: pos, startEl: { ...selEl } };
        return;
      }
    }
    const hit = hitTest(pos);
    if (hit) {
      if (hit.locked) { setSelected(hit.id); return; }
      pushUndo(elements);
      setSelected(hit.id);
      dragState.current = { mode: 'move', id: hit.id, startPos: pos, startEl: { ...hit } };
    } else {
      setSelected(null);
      dragState.current = null;
    }
  };

  const onMouseMove = (e) => {
    if (!dragState.current || locked) return;
    e.preventDefault();
    const pos = getPos(e);
    const { mode, id, startPos, startEl } = dragState.current;
    const dx = pos.x - startPos.x;
    const dy = pos.y - startPos.y;

    setElements(prev => {
      const next = prev.map(el => {
        if (el.id !== id) return el;
        if (mode === 'move') return { ...el, x: snapVal(startEl.x + dx), y: snapVal(startEl.y + dy) };
        if (mode === 'rotate') {
          const angle = Math.atan2(pos.y - startEl.y, pos.x - startEl.x) * (180 / Math.PI) + 90;
          return { ...el, rotation: angle };
        }
        let newW = startEl.w, newH = startEl.h, newX = startEl.x, newY = startEl.y;
        if (mode === 'br') { newW = Math.max(20, startEl.w + dx); newH = Math.max(20, startEl.h + dy); }
        else if (mode === 'tl') { newW = Math.max(20, startEl.w - dx); newH = Math.max(20, startEl.h - dy); newX = startEl.x + dx / 2; newY = startEl.y + dy / 2; }
        else if (mode === 'tr') { newW = Math.max(20, startEl.w + dx); newH = Math.max(20, startEl.h - dy); newY = startEl.y + dy / 2; }
        else if (mode === 'bl') { newW = Math.max(20, startEl.w - dx); newH = Math.max(20, startEl.h + dy); newX = startEl.x + dx / 2; }
        return { ...el, w: newW, h: newH, x: newX, y: newY };
      });
      updateElements(next);
      return next;
    });
  };

  const onMouseUp = () => { dragState.current = null; };

  const onDblClick = (e) => {
    if (locked) return;
    const pos = getPos(e);
    const hit = hitTest(pos);
    if (hit?.type === 'text' && !hit.locked) {
      const newText = prompt('Edit text:', hit.text);
      if (newText !== null) {
        setElements(prev => {
          const next = prev.map(el => el.id === hit.id ? { ...el, text: newText } : el);
          updateElements(next);
          return next;
        });
      }
    }
  };

  return (
    <div className="relative">
      {qualityWarning && (
        <div className="absolute top-2 left-2 right-2 z-10 bg-yellow-900/90 border border-yellow-500/60 rounded-sm px-3 py-2 flex items-start justify-between gap-2">
          <p className="text-yellow-200 text-xs leading-relaxed">⚠️ {qualityWarning}</p>
          <button onClick={() => setQualityWarning(null)} className="text-yellow-400 hover:text-yellow-200 text-xs shrink-0">✕</button>
        </div>
      )}
      {outOfBoundsWarning && (
        <div className="absolute bottom-2 left-2 right-2 z-10 bg-red-900/80 border border-red-500/60 rounded-sm px-3 py-1.5 text-center">
          <p className="text-red-200 text-xs">⚠️ Element outside safe zone — may be cut off in print</p>
        </div>
      )}
      <canvas
        ref={canvasRef}
        width={CANVAS_W}
        height={CANVAS_H}
        className={`w-full max-w-[500px] mx-auto rounded-sm border border-border/30 select-none touch-none ${locked ? 'cursor-not-allowed opacity-75' : 'cursor-crosshair'}`}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        onTouchStart={onMouseDown}
        onTouchMove={onMouseMove}
        onTouchEnd={onMouseUp}
        onDoubleClick={onDblClick}
      />
    </div>
  );
});

function renderToContext(ctx, elements, baseColor, baseType, selected = null, showGrid = false, exportClean = false) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = baseColor || '#0a0a0a';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawGarment(ctx, baseType, baseColor);

  if (showGrid && !exportClean) {
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 0.5;
    for (let x = 0; x <= CANVAS_W; x += GRID_SIZE) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, CANVAS_H); ctx.stroke();
    }
    for (let y = 0; y <= CANVAS_H; y += GRID_SIZE) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CANVAS_W, y); ctx.stroke();
    }
  }

  if (!exportClean) {
    ctx.strokeStyle = 'rgba(255,100,100,0.2)';
    ctx.setLineDash([3, 6]);
    ctx.lineWidth = 1;
    ctx.strokeRect(BLEED_X, BLEED_Y, BLEED_W, BLEED_H);
    ctx.strokeStyle = 'rgba(184,150,46,0.4)';
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(SAFE_X, SAFE_Y, SAFE_W, SAFE_H);
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(184,150,46,0.45)';
    ctx.font = '9px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SAFE ZONE', SAFE_X + 4, SAFE_Y + 10);
  }

  elements.forEach(el => {
    if (el.hidden) return;
    ctx.save();
    ctx.translate(el.x, el.y);
    if (el.rotation) ctx.rotate((el.rotation * Math.PI) / 180);

    if (!exportClean && el.id !== selected) {
      const out = isElOutside(el);
      if (out) {
        ctx.shadowColor = 'rgba(255,60,60,0.6)';
        ctx.shadowBlur = 10;
      }
    }

    if (el.type === 'text') {
      const weight = el.bold ? 'bold ' : '';
      const style = el.italic ? 'italic ' : '';
      ctx.font = `${style}${weight}${el.fontSize || 24}px 'Space Grotesk', sans-serif`;
      ctx.fillStyle = el.color || '#b8962e';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(el.text, 0, 0);
    } else if (el.type === 'image' && el._imgEl) {
      ctx.drawImage(el._imgEl, -el.w / 2, -el.h / 2, el.w, el.h);
    }

    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    if (el.id === selected && !exportClean) drawSelectionHandles(ctx, el);
    if (el.locked && !exportClean) drawLockBadge(ctx, el);
    ctx.restore();
  });
}

function isElOutside(el) {
  const left = el.x - el.w / 2, right = el.x + el.w / 2;
  const top = el.y - el.h / 2, bottom = el.y + el.h / 2;
  return left < SAFE_X || right > SAFE_X + SAFE_W || top < SAFE_Y || bottom > SAFE_Y + SAFE_H;
}

function drawSelectionHandles(ctx, el) {
  const hw = el.w / 2, hh = el.h / 2;
  ctx.strokeStyle = '#b8962e';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 3]);
  ctx.strokeRect(-hw - 4, -hh - 4, el.w + 8, el.h + 8);
  ctx.setLineDash([]);
  const corners = [[-hw - 4, -hh - 4], [hw + 4, -hh - 4], [hw + 4, hh + 4], [-hw - 4, hh + 4]];
  corners.forEach(([cx, cy]) => {
    ctx.fillStyle = '#b8962e';
    ctx.fillRect(cx - HANDLE_SIZE / 2, cy - HANDLE_SIZE / 2, HANDLE_SIZE, HANDLE_SIZE);
  });
  ctx.strokeStyle = '#b8962e';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, -hh - 4);
  ctx.lineTo(0, -hh - 20);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -hh - 20, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#b8962e';
  ctx.fill();
}

function drawLockBadge(ctx, el) {
  const x = el.w / 2 + 4, y = -el.h / 2 - 4;
  ctx.fillStyle = 'rgba(184,150,46,0.9)';
  ctx.fillRect(x - 4, y - 4, 10, 10);
  ctx.fillStyle = '#000';
  ctx.font = '7px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🔒', x + 1, y + 1);
}

function checkImageQuality(file, onWarning) {
  if (!file) return;
  const img = new Image();
  const url = URL.createObjectURL(file);
  img.onload = () => {
    const dpiEst = Math.min(img.width, img.height) / 3;
    if (dpiEst < 150) onWarning(`Low print quality (~${Math.round(dpiEst)} DPI). Upload 300 DPI PNG/SVG for sharp prints.`);
    else if (dpiEst < 250) onWarning(`Acceptable quality (~${Math.round(dpiEst)} DPI). 300 DPI recommended for best results.`);
    URL.revokeObjectURL(url);
  };
  img.src = url;
}

function drawGarment(ctx, type, color) {
  ctx.save();
  const isDark = isColorDark(color);
  const shade = isDark ? 'rgba(0,0,0,0.28)' : 'rgba(0,0,0,0.08)';
  const outline = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.12)';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.5;

  if (type === 'hoodie') {
    ctx.beginPath();
    ctx.moveTo(150, 130); ctx.lineTo(70, 165); ctx.lineTo(60, 340); ctx.lineTo(440, 340); ctx.lineTo(430, 165); ctx.lineTo(350, 130);
    ctx.closePath(); ctx.fillStyle = shade; ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(150, 130); ctx.quadraticCurveTo(250, 50, 350, 130);
    ctx.quadraticCurveTo(300, 145, 250, 140); ctx.quadraticCurveTo(200, 145, 150, 130);
    ctx.fillStyle = shade; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(70, 165); ctx.lineTo(20, 280); ctx.lineTo(75, 300); ctx.lineTo(110, 210); ctx.closePath(); ctx.fillStyle = shade; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(430, 165); ctx.lineTo(480, 280); ctx.lineTo(425, 300); ctx.lineTo(390, 210); ctx.closePath(); ctx.fillStyle = shade; ctx.fill(); ctx.stroke();
  } else if (type === 'cap') {
    ctx.beginPath(); ctx.ellipse(250, 300, 170, 75, 0, Math.PI, 0); ctx.fillStyle = shade; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(80, 300); ctx.quadraticCurveTo(250, 180, 420, 300); ctx.fillStyle = shade; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(80, 300); ctx.lineTo(20, 340); ctx.lineTo(220, 340); ctx.quadraticCurveTo(250, 345, 80, 300); ctx.fillStyle = shade; ctx.fill(); ctx.stroke();
  } else if (type === 'jacket') {
    ctx.beginPath();
    ctx.moveTo(160, 120); ctx.lineTo(60, 160); ctx.lineTo(50, 360); ctx.lineTo(440, 360); ctx.lineTo(430, 160); ctx.lineTo(340, 120);
    ctx.quadraticCurveTo(300, 140, 250, 140); ctx.quadraticCurveTo(200, 140, 160, 120);
    ctx.closePath(); ctx.fillStyle = shade; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(250, 140); ctx.lineTo(250, 360); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(60, 160); ctx.lineTo(10, 260); ctx.lineTo(65, 280); ctx.lineTo(100, 200); ctx.closePath(); ctx.fillStyle = shade; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(430, 160); ctx.lineTo(490, 260); ctx.lineTo(435, 280); ctx.lineTo(400, 200); ctx.closePath(); ctx.fillStyle = shade; ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(160, 120); ctx.lineTo(70, 160); ctx.lineTo(60, 350); ctx.lineTo(440, 350); ctx.lineTo(430, 160); ctx.lineTo(340, 120);
    ctx.quadraticCurveTo(300, 145, 250, 145); ctx.quadraticCurveTo(200, 145, 160, 120);
    ctx.closePath(); ctx.fillStyle = shade; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(70, 160); ctx.lineTo(20, 250); ctx.lineTo(85, 270); ctx.lineTo(110, 200); ctx.closePath(); ctx.fillStyle = shade; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(430, 160); ctx.lineTo(480, 250); ctx.lineTo(415, 270); ctx.lineTo(390, 200); ctx.closePath(); ctx.fillStyle = shade; ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function isColorDark(hex) {
  if (!hex) return true;
  const h = hex.replace('#', '');
  const r = parseInt(h.substr(0, 2), 16);
  const g = parseInt(h.substr(2, 2), 16);
  const b = parseInt(h.substr(4, 2), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 < 128;
}