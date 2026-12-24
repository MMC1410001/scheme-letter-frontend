import React from 'react';
import { X, UploadCloud, AlignLeft, AlignCenter, AlignRight, Scaling } from 'lucide-react';
import { clsx } from 'clsx';

interface Props {
  instanceId: string;
  config: {
    url?: string;
    caption?: string;
    width?: string;
    height?: string;
    align?: 'left' | 'center' | 'right';
  };
  onUpdate: (config: any) => void;
  isEditing?: boolean;
}

export const ImageComponent: React.FC<Props> = ({ config, onUpdate, isEditing = true }) => {
  const stopBubble = (e: React.SyntheticEvent) => e.stopPropagation();
  const alignClasses = {
    left: 'items-start',
    center: 'items-center',
    right: 'items-end'
  };

  const currentAlign = config.align || 'center';

  return (
    <div className={clsx("flex flex-col gap-3 group animate-in relative w-full", alignClasses[currentAlign])} onPointerDown={stopBubble} onMouseDown={stopBubble} onClick={stopBubble}>
      
      {/* Settings Toolbar (Hover) */}
      {isEditing && config.url && (
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-white border border-slate-200 shadow-md rounded-lg p-1.5 opacity-0 group-hover:opacity-100 transition-opacity z-10 w-max">
          <button 
            type="button"
            onClick={() => onUpdate({ ...config, align: 'left' })}
            className={clsx("p-1.5 rounded hover:bg-slate-100 transition-colors", currentAlign === 'left' && "bg-brand-purple/10 text-brand-purple")}
            title="Align Left"
          >
            <AlignLeft size={16} />
          </button>
          <button 
            type="button"
            onClick={() => onUpdate({ ...config, align: 'center' })}
            className={clsx("p-1.5 rounded hover:bg-slate-100 transition-colors", currentAlign === 'center' && "bg-brand-purple/10 text-brand-purple")}
            title="Align Center"
          >
            <AlignCenter size={16} />
          </button>
          <button 
            type="button"
            onClick={() => onUpdate({ ...config, align: 'right' })}
            className={clsx("p-1.5 rounded hover:bg-slate-100 transition-colors", currentAlign === 'right' && "bg-brand-purple/10 text-brand-purple")}
            title="Align Right"
          >
            <AlignRight size={16} />
          </button>
          
          <div className="w-px h-4 bg-slate-200 mx-1" />

          {/* Width Control */}
          <div className="flex items-center gap-1 bg-slate-50 px-2 py-0.5 rounded" title="Image Size">
              <Scaling size={14} className="text-slate-400" />
              <select 
                className="text-xs font-bold bg-transparent outline-none h-6 text-slate-600"
                value={config.width || '200px'}
                onChange={(e) => onUpdate({ ...config, width: e.target.value })}
              >
                <option value="100px">Small</option>
                <option value="200px">Medium</option>
                <option value="400px">Large</option>
                <option value="100%">Full Width</option>
              </select>
          </div>
        </div>
      )}

      {config.url ? (
        <div className="relative inline-block overflow-hidden rounded-2xl shadow-lg border border-slate-200 bg-white">
          <img 
            src={config.url} 
            alt={config.caption} 
            style={{ width: config.width || '200px', height: 'auto', maxHeight: '500px', objectFit: 'contain' }}
            className="block"
          />
          {isEditing && (
            <button 
              type="button"
              onClick={() => onUpdate({ ...config, url: '' })}
              className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-red-500 transition-all opacity-0 group-hover:opacity-100"
              title="Remove Image"
            >
              <X size={14} />
            </button>
          )}
        </div>
      ) : (
        <div className="w-full h-48 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center gap-3 text-slate-400 hover:bg-slate-100 hover:border-slate-300 transition-all">
          <UploadCloud size={32} />
          <div className="flex flex-col items-center gap-2">
            <span className="font-bold text-xs uppercase tracking-widest text-slate-500">Add Promotional Banner</span>
            <div className="flex items-center gap-2 mt-1">
              <label className="bg-[#7030a0] text-white px-3 py-1.5 rounded cursor-pointer hover:bg-opacity-90 transition-colors text-[10px] font-bold tracking-wider">
                SELECT FROM COMPUTER
                <input 
                  type="file" 
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (ev) => {
                        onUpdate({ ...config, url: ev.target?.result as string });
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
              </label>
              <span className="text-[10px] text-slate-400 font-bold">OR</span>
              <input 
                type="text" 
                className="bg-white border border-slate-200 rounded px-2 py-1.5 text-[10px] w-48 outline-none focus:ring-1 focus:ring-[#7030a0]"
                placeholder="Paste image URL here..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onUpdate({ ...config, url: (e.currentTarget as HTMLInputElement).value });
                }}
              />
            </div>
          </div>
        </div>
      )}
      
      {config.url && (
         <input 
            type="text" 
            className="w-full bg-transparent outline-none text-center text-[11px] text-slate-400 font-medium italic mt-1"
            value={config.caption || ''}
            onChange={(e) => onUpdate({ ...config, caption: e.target.value })}
            placeholder="Add a caption..."
            disabled={!isEditing}
            style={{ textAlign: config.align || 'center' }}
          />
      )}
    </div>
  );
};
