import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { ZoomIn, ZoomOut, RotateCcw, X, Plus, Minus, Search } from 'lucide-react';

export const ZoomController: React.FC = () => {
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();

  const [zoomLevel, setZoomLevel] = useState<number>(() => {
    const saved = localStorage.getItem('app_zoom_level');
    return saved ? parseInt(saved, 10) : 100;
  });

  const [isOpen, setIsOpen] = useState<boolean>(false);

  const zoomPresets = [80, 90, 100, 110, 120, 130, 140, 150];

  useEffect(() => {
    applyZoom(zoomLevel);
    localStorage.setItem('app_zoom_level', zoomLevel.toString());
  }, [zoomLevel]);

  const applyZoom = (level: number) => {
    const scale = level / 100;
    document.documentElement.style.setProperty('--app-scale', scale.toString());
    
    // Apply CSS zoom property to body & html
    const body = document.body as any;
    if (body) {
      body.style.zoom = scale;
    }
  };

  const handleDecrease = () => {
    setZoomLevel(prev => Math.max(80, prev - 10));
  };

  const handleIncrease = () => {
    setZoomLevel(prev => Math.min(150, prev + 10));
  };

  const handleReset = () => {
    setZoomLevel(100);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans no-print">
      {/* Zoom Popup Dialog */}
      {isOpen && (
        <div className={`mb-3 w-64 p-4 rounded-2xl border ${themeClasses.card} shadow-2xl space-y-4 animate-fade-in backdrop-blur-xl`}>
          <div className="flex items-center justify-between border-b border-slate-700/50 pb-2">
            <div className="flex items-center space-x-1.5 font-bold text-xs">
              <Search className="w-4 h-4 text-indigo-400" />
              <span>Application Zoom</span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Presets List */}
          <div className="grid grid-cols-4 gap-1.5 text-xs">
            {zoomPresets.map(preset => (
              <button
                key={preset}
                onClick={() => setZoomLevel(preset)}
                className={`py-1 rounded-lg font-bold transition-all text-[11px] ${
                  zoomLevel === preset
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-slate-900/60 border border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {preset}% {preset === 100 ? '' : ''}
              </button>
            ))}
          </div>

          {/* Slider Controls */}
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between opacity-80 text-[11px]">
              <span>Scale Level:</span>
              <span className="font-mono font-bold text-indigo-400">{zoomLevel}%</span>
            </div>

            <input
              type="range"
              min={80}
              max={150}
              step={10}
              value={zoomLevel}
              onChange={(e) => setZoomLevel(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />

            {/* Stepper controls [-] 100% [+] */}
            <div className="flex items-center justify-between pt-1">
              <button
                onClick={handleDecrease}
                disabled={zoomLevel <= 80}
                className="p-1.5 rounded-lg border border-slate-700 bg-slate-900/60 hover:bg-slate-800 disabled:opacity-30"
                title="Decrease UI Scale"
              >
                <Minus className="w-4 h-4" />
              </button>

              <button
                onClick={handleReset}
                className="px-3 py-1 rounded-lg border border-slate-700 text-[10px] font-bold uppercase opacity-80 hover:opacity-100 flex items-center space-x-1"
                title="Reset to 100%"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>

              <button
                onClick={handleIncrease}
                disabled={zoomLevel >= 150}
                className="p-1.5 rounded-lg border border-slate-700 bg-slate-900/60 hover:bg-slate-800 disabled:opacity-30"
                title="Increase UI Scale"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`p-3.5 rounded-full ${themeClasses.accent} shadow-2xl flex items-center justify-center space-x-1.5 group hover:scale-110 transition-all border border-indigo-400/30`}
        title="Application Zoom Controller"
      >
        <Search className="w-5 h-5 group-hover:rotate-12 transition-transform" />
        <span className="text-xs font-bold font-mono px-1">{zoomLevel}%</span>
      </button>
    </div>
  );
};
