import { Template, ComponentInstance } from '../../types';
import { SEED_COMPONENTS } from './seedComponents';

const getInstance = (presetId: string, order: number, overrideTitle?: string): ComponentInstance => {
    const preset = SEED_COMPONENTS.find(c => c.id === presetId);
    if (!preset) {
        console.warn(`Missing preset: ${presetId}`);
        return {
            id: `inst-fallback-${Date.now()}-${order}`,
            type: 'composite-preset',
            title: 'Missing Preset',
            order,
            config: { blocks: [] }
        };
    }
    
    // Deep clone blocks so they stay isolated
    const blocks = JSON.parse(JSON.stringify(preset.blocks || []));
    
    return {
        id: `inst-${presetId}-${Date.now()}-${order}`,
        type: 'composite-preset',
        title: overrideTitle || preset.name,
        order,
        config: {
            blocks
        }
    };
};

export const MARCH_UP_CENTRAL_TEMPLATE: Template = {
  id: 'tpl-march-up-central',
  name: 'March UP Central Reference Template',
  description: 'First reference template using composite reusable blocks for March UP.',
  sections: [
    getInstance('cdef-letter-header',    0,  'Letter Header'),
    getInstance('cdef-intro',            1,  'Intro / Greetings'),
    getInstance('cdef-inbill-emulsions', 2,  'In-Bill – Emulsions & Textures'),
    getInstance('cdef-inbill-enamels',   3,  'In-Bill – Enamels & Undercoats'),
    getInstance('cdef-inbill-allwood',   4,  'In-Bill – Allwood & AllDry'),
    getInstance('cdef-value-slabs',      5,  'Value Slabs'),
    getInstance('cdef-early-bird',       6,  'Early Bird'),
    getInstance('cdef-bonanza',          7,  'Holi Bonanza'),
    getInstance('cdef-luxury',           8,  'Luxury Scheme'),
    getInstance('cdef-premium',          9,  'Premium Scheme'),
    getInstance('cdef-volume-slabs',     10, 'Volume Slabs Scheme'),
    getInstance('cdef-allwood',          11, 'Allwood Schemes'),
    getInstance('cdef-promo-poster',     12, 'Special Campaigns / Promo'),
    getInstance('cdef-note-block',       13, 'Notes & Conditions'),
    getInstance('cdef-final-notes',      14, 'Footer / Sign-off')
  ]
};

// Map ALL_ZONE_TEMPLATE mapping to our new central template to avoid app breaking
export const ALL_ZONE_TEMPLATE: Template = {
  ...MARCH_UP_CENTRAL_TEMPLATE,
  id: 'tpl-all-zone',
  name: 'Master Zone Reference (March UP Style)'
};
