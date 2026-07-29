import React, { useState, useEffect } from 'react';
import { Minus, Plus, Search, ChevronDown, Sparkles } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const HeaderZoomControl: React.FC = () => {
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();

  const [zoomLevel, setZoomLevel] = useState<number>(() => {
    const saved = localStorage.getItem('app_zoom_level');
    return saved ? parseInt(saved, 10) : 130; // Default to 130% per prompt requirements
  });

  const [showDropdown, setShowDropdown] = useState(false);

  const zoomLevels = [80, 90, 100, 110, 120, 130, 140, 150];

  useEffect(() => {
    applyZoom(zoomLevel);
    localStorage.setItem('app_zoom_level', zoomLevel.toString());
  }, [zoomLevel]);

  const applyZoom = (level: number) => {
    const scale = level / 100;
    document.documentElement.style.setProperty('--app-scale', scale.toString());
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

  return (
    <div className="relative flex items-center space-x-1 border border-slate-700/80 rounded-xl px-2 py-1 bg-slate-900/60">
      {/* Zoom Out Button */}
      <button
        type="button"
        onClick={handleDecrease}
        disabled={zoomLevel <= 80}
        aria-label="Zoom Out"
        title="Zoom Out"
        className="p-1 rounded-lg hover:bg-slate-800 text-slate-300 disabled:opacity-30 transition-colors"
      >
        <Minus className="w-3.5 h-3.5" />
      </button>

      {/* Zoom Percentage Dropdown Trigger */}
      <button
        type="button"
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center space-x-1 px-1.5 py-0.5 text-xs font-extrabold font-mono text-indigo-400 hover:text-indigo-300"
        title="Application Zoom Level"
      >
        <Search className="w-3 h-3 mr-0.5" />
        <span>{zoomLevel}%</span>
        <ChevronDown className="w-3 h-3 opacity-60" />
      </button>

      {/* Zoom In Button */}
      <button
        type="button"
        onClick={handleIncrease}
        disabled={zoomLevel >= 150}
        aria-label="Zoom In"
        title="Zoom In"
        className="p-1 rounded-lg hover:bg-slate-800 text-slate-300 disabled:opacity-30 transition-colors"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>

      {/* Dropdown Options */}
      {showDropdown && (
        <div className="absolute right-0 top-full mt-2 w-44 py-2 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl z-50">
          <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider opacity-60 flex items-center justify-between border-b border-slate-800 pb-1.5 mb-1">
            <span>Select Zoom</span>
            <Sparkles className="w-3 h-3 text-amber-400" />
          </div>
          {zoomLevels.map(lvl => (
            <button
              key={lvl}
              type="button"
              onClick={() => {
                setZoomLevel(lvl);
                setShowDropdown(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-1.5 text-xs hover:bg-slate-800 transition-colors font-mono ${
                zoomLevel === lvl ? 'text-indigo-400 font-bold bg-indigo-500/10' : 'text-slate-300'
              }`}
            >
              <span>{lvl}%</span>
              {lvl === 130 && (
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase">
                  Default
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
