import React from 'react';

interface Props {
  instanceId: string;
  config: {
    closingText?: string;
    signOff?: string;
    closingRemarks?: string;
    signatureName?: string;
    signatureDesignation?: string;
    showDivider?: boolean;
  };
  onUpdate: (config: any) => void;
  isEditing?: boolean;
}

export const Footer: React.FC<Props> = ({ config, onUpdate, isEditing = true }) => {
  const signOffParts = (config.signOff || '').split('\n');
  const signatureName = config.signatureName ?? signOffParts[0] ?? '';
  const signatureDesignation = config.signatureDesignation ?? signOffParts.slice(1).join('\n');
  const updateSignature = (name: string, designation: string) => {
    onUpdate({
      ...config,
      signatureName: name,
      signatureDesignation: designation,
      signOff: [name, designation].filter(Boolean).join('\n'),
    });
  };

  return (
    <div className="pt-12 pb-16 animate-in">
      {config.showDivider && <div className="h-px bg-slate-100 w-full mb-12" />}
      
      <div className="space-y-8">
        <div>
           <textarea
            className="w-full bg-transparent outline-none resize-none overflow-hidden text-sm text-slate-600 leading-relaxed placeholder:text-slate-300"
            value={config.closingRemarks ?? config.closingText ?? ''}
            onChange={(e) => onUpdate({ ...config, closingRemarks: e.target.value, closingText: e.target.value })}
            placeholder="Closing remarks..."
            disabled={!isEditing}
            rows={Math.max(2, (config.closingRemarks ?? config.closingText ?? '').split('\n').length)}
          />
        </div>

        <div className="w-[200px] border-t-2 border-slate-900 pt-3">
          <input 
            type="text" 
            className="w-full font-black text-slate-900 uppercase tracking-widest text-sm bg-transparent outline-none"
            value={signatureName}
            onChange={(e) => updateSignature(e.target.value, signatureDesignation)}
            placeholder="SIGNATURE NAME"
            disabled={!isEditing}
          />
          <textarea
            className="w-full font-bold text-slate-400 uppercase tracking-widest text-[10px] mt-1 bg-transparent outline-none"
            value={signatureDesignation}
            onChange={(e) => updateSignature(signatureName, e.target.value)}
            placeholder="DESIGNATION"
            disabled={!isEditing}
            rows={Math.max(1, signatureDesignation.split('\n').length)}
          />
        </div>
      </div>
    </div>
  );
};
