import React from 'react';
import { Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, Type, Palette } from 'lucide-react';
import { clsx } from 'clsx';
import ContentEditable from 'react-contenteditable';

interface Props {
  instanceId: string;
  config: {
    content?: string;
    fontSize?: string;
    fontWeight?: string;
    textAlign?: 'left' | 'center' | 'right';
    alignment?: 'left' | 'center' | 'right'; // compatibility
    color?: string;
    fontStyle?: string;
    textDecoration?: string;
    isSmall?: boolean; // compatibility
    isItalic?: boolean; // compatibility
  };
  onUpdate: (config: any) => void;
  isEditing?: boolean;
}

export const RichText: React.FC<Props> = ({ config, onUpdate, isEditing = true }) => {
  const contentEditableRef = React.useRef<HTMLElement>(null);
  const stopBubble = (e: React.SyntheticEvent) => e.stopPropagation();
  
  // Compatibility mappings from older seeds
  const textAlign = config.textAlign || config.alignment || 'left';
  const fontSize = config.fontSize || (config.isSmall ? '12px' : '16px');
  const fontWeight = config.fontWeight || 'normal';
  const fontStyle = config.fontStyle || (config.isItalic ? 'italic' : 'normal');
  const textDecoration = config.textDecoration || 'none';
  const color = config.color || '#1e293b';

  return (
    <div className="group relative bg-white rounded-2xl p-6 transition-all border border-transparent hover:border-slate-100 hover:shadow-sm animate-in" onPointerDown={stopBubble} onMouseDown={stopBubble} onClick={stopBubble}>
      {isEditing && (
        <div className="mb-4 flex flex-wrap items-center gap-2 pb-3 border-b border-slate-50 opacity-0 group-hover:opacity-100 transition-opacity">
          {/* Font Styles */}
          <button 
            type="button"
            onClick={() => onUpdate({ ...config, fontWeight: fontWeight === 'bold' ? 'normal' : 'bold' })}
            className={clsx("p-1.5 rounded hover:bg-slate-100 transition-colors", fontWeight === 'bold' && "bg-brand-purple/10 text-brand-purple")}
            title="Bold"
          >
            <Bold size={16} />
          </button>
          <button 
            type="button"
            onClick={() => onUpdate({ ...config, fontStyle: fontStyle === 'italic' ? 'normal' : 'italic' })}
            className={clsx("p-1.5 rounded hover:bg-slate-100 transition-colors", fontStyle === 'italic' && "bg-brand-purple/10 text-brand-purple")}
            title="Italic"
          >
            <Italic size={16} />
          </button>
          <button 
            type="button"
            onClick={() => onUpdate({ ...config, textDecoration: textDecoration === 'underline' ? 'none' : 'underline' })}
            className={clsx("p-1.5 rounded hover:bg-slate-100 transition-colors", textDecoration === 'underline' && "bg-brand-purple/10 text-brand-purple")}
            title="Underline"
          >
            <Underline size={16} />
          </button>
          
          <div className="w-px h-4 bg-slate-200 mx-1" />
          
          {/* Alignment */}
          <button 
            type="button"
            onClick={() => onUpdate({ ...config, alignment: 'left', textAlign: 'left' })}
            className={clsx("p-1.5 rounded hover:bg-slate-100 transition-colors", textAlign === 'left' && "bg-brand-purple/10 text-brand-purple")}
            title="Align Left"
          >
            <AlignLeft size={16} />
          </button>
          <button 
            type="button"
            onClick={() => onUpdate({ ...config, alignment: 'center', textAlign: 'center' })}
            className={clsx("p-1.5 rounded hover:bg-slate-100 transition-colors", textAlign === 'center' && "bg-brand-purple/10 text-brand-purple")}
            title="Align Center"
          >
            <AlignCenter size={16} />
          </button>
          <button 
            type="button"
            onClick={() => onUpdate({ ...config, alignment: 'right', textAlign: 'right' })}
            className={clsx("p-1.5 rounded hover:bg-slate-100 transition-colors", textAlign === 'right' && "bg-brand-purple/10 text-brand-purple")}
            title="Align Right"
          >
            <AlignRight size={16} />
          </button>
          
          <div className="w-px h-4 bg-slate-200 mx-1" />
          
          {/* Font Size */}
          <div className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded">
              <Type size={14} className="text-slate-400" />
              <select 
                className="text-xs font-bold bg-transparent outline-none h-6 px-1 text-slate-600"
                value={fontSize}
                onChange={(e) => onUpdate({ ...config, fontSize: e.target.value, isSmall: e.target.value === '12px' })}
                title="Font Size"
              >
                <option value="11px">Micro (11px)</option>
                <option value="12px">Small (12px)</option>
                <option value="14px">Base (14px)</option>
                <option value="16px">Normal (16px)</option>
                <option value="20px">Medium (20px)</option>
                <option value="24px">Large (24px)</option>
                <option value="32px">Title (32px)</option>
              </select>
          </div>

          <div className="w-px h-4 bg-slate-200 mx-1" />

          {/* Color Picker */}
          <div className="flex items-center gap-2 relative">
             <div className="relative">
                 <input 
                    type="color" 
                    value={color}
                    onChange={(e) => onUpdate({ ...config, color: e.target.value })}
                    className="w-6 h-6 p-0 border-0 rounded cursor-pointer opacity-0 absolute inset-0"
                    title="Text Color"
                 />
                 <div className="w-6 h-6 rounded flex items-center justify-center border border-slate-200 shadow-sm" style={{ backgroundColor: color }}>
                    <Palette size={12} className={color === '#ffffff' ? 'text-slate-400' : 'text-white mix-blend-difference'} />
                 </div>
             </div>
          </div>

        </div>
      )}
      
      <div className={clsx(
          "w-full bg-transparent outline-none min-h-[40px] leading-relaxed transition-all",
          !isEditing && "pointer-events-none"
      )}
       style={{ 
          fontSize,
          fontWeight,
          textAlign,
          color,
          fontStyle,
          textDecoration
        }}
      >
        <ContentEditable
            innerRef={contentEditableRef as any}
            html={config.content || ''}
            disabled={!isEditing}
            onChange={(e) => onUpdate({ ...config, content: e.target.value })}
            tagName="div"
            placeholder="Type your formatted text here..."
        />
      </div>
    </div>
  );
};
