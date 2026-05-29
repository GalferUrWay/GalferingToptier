import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { ChevronLeft,
  Lock, Unlock, MoveHorizontal, RotateCw,
  Undo2, Redo2, Layers, Sparkles, DollarSign, Menu, X,
} from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '@/lib/CartContext';

import DesignCanvas from '@/components/studio/DesignCanvas';
import CanvasToolbar from '@/components/studio/CanvasToolbar';
import ProductSelector from '@/components/studio/ProductSelector';
import AIPanel from '@/components/studio/AIPanel';
import LayerPanel from '@/components/studio/LayerPanel';
import PricingPanel from '@/components/studio/PricingPanel';
import GalferingLogo from '@/components/shared/GalferingLogo';


const PRINT_SIZES = ['A5', 'A4', 'A3'];

export default function DesignStudio() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { addItem } = useCart();

  const [baseType, setBaseType] = useState('t-shirt');
  const [baseColor, setBaseColor] = useState('#0a0a0a');
  const [side, setSide] = useState('front');
  const [saving, setSaving] = useState(false);
  const [designTitle, setDesignTitle] = useState('My Custom Design');
  const [locked, setLocked] = useState(false);
  const [selectedEl, setSelectedEl] = useState(null);
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [printSize, setPrintSize] = useState('A4');
  const [rightTab, setRightTab] = useState('layers');
  const [aiLogoUsed, setAiLogoUsed] = useState(false);
  const [bgRemoveUsed, setBgRemoveUsed] = useState(false);
  const [frontElements, setFrontElements] = useState([]);
  const [backElements, setBackElements] = useState([]);

  // Mobile panel visibility
  const [showLeftPanel, setShowLeftPanel] = useState(false);
  const [showRightPanel, setShowRightPanel] = useState(false);

  const frontCanvasRef = useRef();
  const backCanvasRef = useRef();
  const activeRef = side === 'front' ? frontCanvasRef : backCanvasRef;
  const activeElements = side === 'front' ? frontElements : backElements;

  const refreshSelected = useCallback(() => {
    setTimeout(() => setSelectedEl(activeRef.current?.getSelected() || null), 30);
  }, [activeRef]);

  const handleAddText = () => { activeRef.current?.addText(); refreshSelected(); };

  const handleUploadImage = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => { activeRef.current?.addImage(e.target.result, file); refreshSelected(); };
    reader.readAsDataURL(file);
  };

  const handleAIImage = (url, file, isAI) => {
    activeRef.current?.addImage(url, file, isAI);
    if (isAI) setAiLogoUsed(true);
    refreshSelected();
  };

  const handleApplyAssistant = (result) => {
    if (result?.colors?.length > 0) {
      activeRef.current?.setTextColor(result.colors[0]);
    }
    if (result?.suggestion) {
      toast({ title: 'AI Applied', description: result.suggestion });
    }
    refreshSelected();
  };

  const handleDelete = () => { activeRef.current?.deleteSelected(); setSelectedEl(null); };
  const handleDuplicate = () => { activeRef.current?.duplicateSelected(); refreshSelected(); };
  const handleBringForward = () => { activeRef.current?.bringForward(); refreshSelected(); };
  const handleSendBackward = () => { activeRef.current?.sendBackward(); refreshSelected(); };
  const handleFontSize = (d) => { activeRef.current?.changeFontSize(d); refreshSelected(); };
  const handleBold = () => { activeRef.current?.toggleBold(); refreshSelected(); };
  const handleItalic = () => { activeRef.current?.toggleItalic(); refreshSelected(); };
  const handleTextColor = (c) => { activeRef.current?.setTextColor(c); refreshSelected(); };
  const handleUpdateSelected = (p) => { activeRef.current?.updateSelected(p); refreshSelected(); };
  const handleUndo = () => { activeRef.current?.undo(); setSelectedEl(null); };
  const handleRedo = () => { activeRef.current?.redo(); setSelectedEl(null); };
  const handleSelectEl = (id) => { activeRef.current?.selectElement(id); setTimeout(() => setSelectedEl(activeRef.current?.getSelected() || null), 30); };
  const handleToggleLock = (id) => { activeRef.current?.toggleLockElement(id); refreshSelected(); };
  const handleToggleHide = (id) => { activeRef.current?.toggleHideElement(id); refreshSelected(); };

  const handleElementsChange = (els) => {
    if (side === 'front') setFrontElements(els);
    else setBackElements(els);
  };

  const handleReset = () => {
    frontCanvasRef.current?.setElements([]);
    backCanvasRef.current?.setElements([]);
    setSelectedEl(null);
    setLocked(false);
    setAiLogoUsed(false);
    setBgRemoveUsed(false);
    toast({ title: 'Canvas cleared' });
  };

  const handleLockToggle = () => {
    if (!locked) toast({ title: 'Design locked', description: 'Ready for production.' });
    setLocked(p => !p);
  };

  const cleanEls = (els) => (els || []).map(({ _imgEl, ...rest }) => rest);

  const handleSave = async () => {
    setSaving(true);
    await base44.entities.Design.create({
      title: designTitle,
      base_type: baseType,
      base_color: baseColor,
      front_canvas_json: JSON.stringify(cleanEls(frontCanvasRef.current?.getElements())),
      back_canvas_json: JSON.stringify(cleanEls(backCanvasRef.current?.getElements())),
      status: 'saved',
    });
    setSaving(false);
    toast({ title: 'Design saved!' });
  };

  const handleExport = () => {
    const dl = (url, name) => {
      const a = document.createElement('a');
      a.href = url; a.download = name; a.click();
    };
    const front = frontCanvasRef.current?.toDataURL(2, true);
    const back = backCanvasRef.current?.toDataURL(2, true);
    if (front) dl(front, `${designTitle}-front-300dpi.png`);
    if (back) setTimeout(() => dl(back, `${designTitle}-back-300dpi.png`), 400);
    toast({ title: 'Exporting 2x PNG...', description: 'Print-ready files downloading.' });
  };

  const handleVendorJSON = () => {
    const data = {
      order_id: `GAL-${Date.now()}`,
      product: baseType,
      base_color: baseColor,
      print_size: printSize,
      design_title: designTitle,
      placements: [
        ...(frontCanvasRef.current?.toVendorJSON() || []).map(e => ({ ...e, side: 'front' })),
        ...(backCanvasRef.current?.toVendorJSON() || []).map(e => ({ ...e, side: 'back' })),
      ],
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${designTitle}-vendor-spec.json`;
    a.click();
    toast({ title: 'Vendor spec exported' });
  };

  const handleAddToCart = (total) => {
    if (!locked) {
      toast({ title: 'Lock your design first', variant: 'destructive' });
      return;
    }
    addItem({
      id: `custom-${Date.now()}`,
      name: designTitle,
      category: 'Custom Design',
      price: total,
      images: [],
      isCustom: true,
      baseType,
      baseColor,
    });
    toast({ title: 'Added to cart!', description: `R${total}` });
    navigate('/cart');
  };

  const totalElements = frontElements.length + backElements.length;

  const RIGHT_TABS = [
    { id: 'layers', label: 'Layers', icon: Layers },
    { id: 'inspector', label: 'Inspect', icon: MoveHorizontal },
    { id: 'ai', label: 'AI', icon: Sparkles },
    { id: 'pricing', label: 'Price', icon: DollarSign },
  ];

  // Same ids as Shop.jsx. Later: replace this mapping with backend Pinterest pin resolver output.
  const pinterestDesignsById = useMemo(() => ({
    1: { imageUrl: 'https://picsum.photos/id/1015/600/800', title: 'Vintage Streetwear' },
    2: { imageUrl: 'https://picsum.photos/id/201/600/800', title: 'Minimal Typography' },
    3: { imageUrl: 'https://picsum.photos/id/237/600/800', title: 'Japanese Wave Art' },
    4: { imageUrl: 'https://picsum.photos/id/180/600/800', title: 'Cyberpunk Neon' },
    5: { imageUrl: 'https://picsum.photos/id/251/600/800', title: 'Botanical Illustration' },
    6: { imageUrl: 'https://picsum.photos/id/133/600/800', title: 'Retro 90s Graphic' },
  }), []);

  const getInspireId = () => {
    const sp = new URLSearchParams(location.search);
    const v = sp.get('inspire');
    const n = v ? Number(v) : NaN;
    return Number.isFinite(n) ? n : null;
  };

  const dataUrlFromBlob = (blob) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

  const addPinnedToCanvas = useCallback(async (imageUrl) => {
    if (!imageUrl) return;
    if (locked) {
      toast({ title: 'Unlock to add a design', description: 'Click the lock icon to edit the canvas.' });
      return;
    }
    try {
      toast({ title: 'Loading design…' });
      const res = await fetch(imageUrl);
      if (!res.ok) throw new Error(`Failed to fetch image (${res.status})`);
      const blob = await res.blob();
      const dataUrl = await dataUrlFromBlob(blob);

      const file = new File([blob], 'pinterest-design.png', { type: blob.type || 'image/png' });
      activeRef.current?.addImage(dataUrl, file, false);
      refreshSelected();
      toast({ title: 'Design added to canvas' });
    } catch (e) {
      toast({ title: 'Could not load design', description: String(e?.message || e), variant: 'destructive' });
    }
  }, [locked, toast, refreshSelected, activeRef]);

  useEffect(() => {
    const inspireId = getInspireId();
    if (!inspireId) return;
    const hit = pinterestDesignsById[inspireId];
    if (!hit?.imageUrl) return;

    // Add to current side canvas (front/back) so user can see it immediately.
    addPinnedToCanvas(hit.imageUrl);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search, pinterestDesignsById, addPinnedToCanvas]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border/30 bg-black/80 sticky top-0 z-50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/shop" className="text-muted-foreground hover:text-primary transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <GalferingLogo size={28} />
            <div className="hidden sm:block">
              <p className="font-heading font-bold text-sm tracking-wider">DESIGN STUDIO</p>
            </div>
          </div>

          <input
            value={designTitle}
            onChange={e => setDesignTitle(e.target.value)}
            disabled={locked}
            className="flex-1 max-w-[260px] bg-transparent border-b border-border/40 focus:border-primary/60 focus:outline-none text-sm text-center font-medium disabled:opacity-50 px-2"
          />

          <div className="flex items-center gap-2">
            <button onClick={handleUndo} disabled={locked} className="p-2 text-muted-foreground hover:text-foreground">
              <Undo2 className="w-4 h-4" />
            </button>
            <button onClick={handleRedo} disabled={locked} className="p-2 text-muted-foreground hover:text-foreground">
              <Redo2 className="w-4 h-4" />
            </button>

            <Button size="sm" variant="outline" onClick={handleLockToggle}>
              {locked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-4">
        {/* Mobile Toggle Buttons */}
        <div className="lg:hidden flex gap-3 mb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowLeftPanel(!showLeftPanel)}
            className="flex-1"
          >
            {showLeftPanel ? <X className="w-4 h-4 mr-2" /> : <Menu className="w-4 h-4 mr-2" />}
            Product
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowRightPanel(!showRightPanel)}
            className="flex-1"
          >
            {showRightPanel ? <X className="w-4 h-4 mr-2" /> : <Layers className="w-4 h-4 mr-2" />}
            Panels
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr_300px] gap-6">
          {/* LEFT PANEL */}
          <div className={`${showLeftPanel ? 'block' : 'hidden'} lg:block space-y-4`}>
            <div className="bg-card border border-border/30 rounded-xl p-5">
              <ProductSelector
                selectedType={baseType}
                selectedColor={baseColor}
                onTypeChange={setBaseType}
                onColorChange={setBaseColor}
                disabled={locked}
              />
            </div>

            <div className="bg-card border border-border/30 rounded-xl p-5">
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3">Print Size</p>
              <div className="grid grid-cols-3 gap-2">
                {PRINT_SIZES.map(s => (
                  <button
                    key={s}
                    onClick={() => !locked && setPrintSize(s)}
                    disabled={locked}
                    className={`py-3 text-sm font-semibold rounded-lg border transition-all ${printSize === s
                      ? 'bg-primary border-primary text-primary-foreground'
                      : 'border-border/50 hover:border-primary/50 hover:text-foreground'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* CENTER CANVAS */}
          <div className="space-y-4">
            <CanvasToolbar
              onAddText={handleAddText}
              onUploadImage={handleUploadImage}
              onDelete={handleDelete}
              onDuplicate={handleDuplicate}
              onBringForward={handleBringForward}
              onSendBackward={handleSendBackward}
              selectedType={selectedEl?.type}
              fontSize={selectedEl?.fontSize || 24}
              onFontSizeChange={handleFontSize}
              onBold={handleBold}
              onItalic={handleItalic}
              onTextColor={handleTextColor}
              selectedColor={selectedEl?.color}
              disabled={locked}
            />

            <div className="flex rounded-xl overflow-hidden border border-border/50 w-fit mx-auto">
              {['front', 'back'].map(s => (
                <button
                  key={s}
                  onClick={() => { setSide(s); setSelectedEl(null); }}
                  className={`px-10 py-3 text-sm font-bold uppercase tracking-widest ${side === s
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <div onClick={refreshSelected} className="mx-auto">
              <div className={side === 'front' ? 'block' : 'hidden'}>
                <DesignCanvas
                  ref={frontCanvasRef}
                  baseColor={baseColor}
                  baseType={baseType}
                  side="front"
                  locked={locked}
                  snapToGrid={snapToGrid}
                  showGrid={showGrid}
                  onElementsChange={handleElementsChange}
                />
              </div>
              <div className={side === 'back' ? 'block' : 'hidden'}>
                <DesignCanvas
                  ref={backCanvasRef}
                  baseColor={baseColor}
                  baseType={baseType}
                  side="back"
                  locked={locked}
                  snapToGrid={snapToGrid}
                  showGrid={showGrid}
                  onElementsChange={handleElementsChange}
                />
              </div>
            </div>

            <p className="text-center text-xs text-muted-foreground">
              {showGrid ? 'Grid + Snap ON • ' : ''}{totalElements} elements • {printSize} print
            </p>
          </div>

          {/* RIGHT PANEL */}
          <div className={`${showRightPanel ? 'block' : 'hidden'} lg:block`}>
            <div className="flex border border-border/30 rounded-t-xl overflow-hidden bg-card">
              {RIGHT_TABS.map(t => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setRightTab(t.id)}
                    className={`flex-1 py-3.5 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 ${rightTab === t.id
                      ? 'bg-primary/10 text-primary border-b-2 border-primary'
                      : 'text-muted-foreground hover:text-foreground bg-card'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="border border-t-0 border-border/30 rounded-b-xl bg-card p-5 min-h-[500px]">
              {rightTab === 'layers' && (
                <LayerPanel
                  elements={activeElements}
                  selectedId={selectedEl?.id}
                  onSelect={handleSelectEl}
                  onToggleLock={handleToggleLock}
                  onToggleHide={handleToggleHide}
                  onBringForward={handleBringForward}
                  onSendBackward={handleSendBackward}
                  onDelete={handleDelete}
                  disabled={locked}
                />
              )}

              {rightTab === 'inspector' && (
                <div>
                  {selectedEl ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        {['x', 'y', 'w', 'h'].map(k => (
                          <div key={k}>
                            <label className="text-[10px] uppercase tracking-widest text-muted-foreground block mb-1">{k.toUpperCase()}</label>
                            <input
                              type="number"
                              value={Math.round(selectedEl[k] || 0)}
                              onChange={e => handleUpdateSelected({ [k]: parseFloat(e.target.value) || 0 })}
                              disabled={locked}
                              className="w-full bg-input border border-border rounded px-3 py-2 text-sm font-mono focus:outline-none focus:border-primary"
                            />
                          </div>
                        ))}
                      </div>

                      <div>
                        <label className="text-xs uppercase tracking-widest text-muted-foreground flex items-center gap-1 mb-1">
                          <RotateCw className="w-3.5 h-3.5" /> Rotation
                        </label>
                        <div className="flex items-center gap-3">
                          <input
                            type="range"
                            min="-180"
                            max="180"
                            value={Math.round(selectedEl.rotation || 0)}
                            onChange={e => handleUpdateSelected({ rotation: parseFloat(e.target.value) })}
                            disabled={locked}
                            className="flex-1 accent-primary"
                          />
                          <span className="font-mono text-sm w-12">{Math.round(selectedEl.rotation || 0)}°</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-12">Select an element to inspect</p>
                  )}
                </div>
              )}

              {rightTab === 'ai' && (
                <AIPanel
                  onAddImage={handleAIImage}
                  onApplyAssistant={handleApplyAssistant}
                  disabled={locked}
                />
              )}

              {rightTab === 'pricing' && (
                <PricingPanel
                  baseType={baseType}
                  printSize={printSize}
                  elementCount={totalElements}
                  aiLogoUsed={aiLogoUsed}
                  bgRemoveUsed={bgRemoveUsed}
                  onAddToCart={handleAddToCart}
                  disabled={!locked}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}