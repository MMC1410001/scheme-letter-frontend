import { ComponentDefinition } from '../../types';

export const SEED_COMPONENTS: ComponentDefinition[] = [
  {
    id: 'cdef-letter-header',
    key: 'letter-header',
    name: 'Letter Header (Logo & No.)',
    blockFamily: 'Intro',
    type: 'composite-preset',
    description: 'Header text with Logo for opening scheme letters.',
    isActive: true,
    isBase: false,
    blocks: [
      { id: 'block-0', type: 'rich-text', config: { alignment: 'right', content: '<p style="font-size: 11px; font-weight: bold;">[Letter No Placeholder]</p>' } },
      { id: 'block-1', type: 'image', config: { url: '', align: 'center', width: '200px' } },
      { id: 'block-2', type: 'rich-text', config: { alignment: 'right', content: '<p style="font-size: 11px; font-weight: bold; font-style: italic; margin-bottom: 20px;">For [Region] region.</p>' } }
    ],
    defaultConfig: {}
  },
  {
    id: 'cdef-intro',
    key: 'greetings-intro',
    name: 'Intro / Greetings Block',
    blockFamily: 'Intro',
    type: 'composite-preset',
    description: 'Header text for opening scheme letters.',
    isActive: true,
    isBase: false,
    blocks: [
      { id: 'block-1', type: 'section-title', config: { title: 'Dear [Business Partner Name],', alignment: 'left' } },
      { id: 'block-2', type: 'rich-text', config: { 
          alignment: 'left', 
          isSmall: false, 
          isItalic: false,
          content: `<p>As we near the close of the financial year, we would like to express our sincere gratitude for your continued partnership. In keeping with our promise of simplicity and maximum value, we are pleased to present the scheme offer for <strong>March 2026</strong>. Please take a moment to review the details in the scheme letter, and don't hesitate to reach out to our team for any further clarification.</p><p><br/><strong>Happy selling!</strong></p>`
      } }
    ],
    defaultConfig: {}
  },
  {
    id: 'cdef-inbill-emulsions',
    key: 'inbill-emulsions',
    name: 'In-Bill Section - Emulsions',
    blockFamily: 'In-Bill',
    type: 'composite-preset',
    description: 'Single column table layout for Emulsions and Textures.',
    isActive: true,
    isBase: false,
    blocks: [
      { id: 'block-1', type: 'section-title', config: { title: 'In-Bill Offer - Emulsions & Textures', alignment: 'left' } },
      { id: 'block-2', type: 'date-range', config: { label: 'Offer Period' } },
      { 
        id: 'block-3', type: 'table', 
        config: { 
          columns: [
            { id: 'col-1', label: 'Category', dataType: 'category-selector', required: true },
            { id: 'col-2', label: 'Subtype', dataType: 'subtype-selector', required: true },
            { id: 'col-3', label: 'Products', dataType: 'product-multi-select', required: true },
            { id: 'col-4', label: 'Inbill', dataType: 'percentage', required: true },
            { id: 'col-5', label: 'Applicability', dataType: 'applicability-selector', required: false }
          ]
        } 
      },
      { id: 'block-4', type: 'note', config: { prefix: 'Note:', bulletMode: true, isSmall: true, isItalic: true } }
    ],
    defaultConfig: {}
  },
  {
    id: 'cdef-inbill-enamels',
    key: 'inbill-enamels',
    name: 'In-Bill Section - Enamels',
    blockFamily: 'In-Bill',
    type: 'composite-preset',
    description: 'Single column table layout for Enamels & Distempers.',
    isActive: true,
    isBase: false,
    blocks: [
      { id: 'block-1', type: 'section-title', config: { title: 'In-Bill Offer - Enamels, Distempers & Undercoats', alignment: 'left' } },
      { id: 'block-2', type: 'date-range', config: { label: 'Offer Period' } },
      { 
        id: 'block-3', type: 'table', 
        config: { 
          columns: [
            { id: 'col-1', label: 'Category', dataType: 'category-selector', required: true },
            { id: 'col-2', label: 'Subtype', dataType: 'subtype-selector', required: true },
            { id: 'col-3', label: 'Products', dataType: 'product-multi-select', required: true },
            { id: 'col-4', label: 'Inbill', dataType: 'percentage', required: true },
            { id: 'col-5', label: 'Applicability', dataType: 'applicability-selector', required: false }
          ]
        } 
      },
      { id: 'block-4', type: 'note', config: { prefix: 'Note:', bulletMode: true, isSmall: true, isItalic: true } }
    ],
    defaultConfig: {}
  },
  {
    id: 'cdef-inbill-allwood',
    key: 'inbill-allwood',
    name: 'In-Bill Section - Allwood',
    blockFamily: 'In-Bill',
    type: 'composite-preset',
    description: 'Single column table layout for Allwood / AllDry.',
    isActive: true,
    isBase: false,
    blocks: [
      { id: 'block-1', type: 'section-title', config: { title: 'In-Bill Offer - Allwood & AllDry', alignment: 'left' } },
      { id: 'block-2', type: 'date-range', config: { label: 'Offer Period' } },
      { 
        id: 'block-3', type: 'table', 
        config: { 
          columns: [
            { id: 'col-1', label: 'Category', dataType: 'category-selector', required: true },
            { id: 'col-2', label: 'Subtype', dataType: 'subtype-selector', required: true },
            { id: 'col-3', label: 'Products', dataType: 'product-multi-select', required: true },
            { id: 'col-4', label: 'Inbill', dataType: 'percentage', required: true },
            { id: 'col-5', label: 'Applicability', dataType: 'applicability-selector', required: false }
          ]
        } 
      },
      { id: 'block-4', type: 'note', config: { prefix: 'Note:', bulletMode: true, isSmall: true, isItalic: true } }
    ],
    defaultConfig: {}
  },
  {
    id: 'cdef-note-block',
    key: 'standalone-note',
    name: 'Note Block',
    blockFamily: 'Text',
    type: 'composite-preset',
    description: 'Standalone note / bullet exclusion info.',
    isActive: true,
    isBase: false,
    blocks: [
      { id: 'block-1', type: 'note', config: { prefix: 'Note:', bulletMode: true, isSmall: true, isItalic: true } }
    ],
    defaultConfig: {}
  },
  {
    id: 'cdef-value-slabs',
    key: 'value-slabs-dual',
    name: 'Value Slabs - Dual Table',
    blockFamily: 'Value Slabs',
    type: 'composite-preset',
    description: 'Dual table section for value slabs (Page 3).',
    isActive: true,
    isBase: false,
    blocks: [
      { id: 'block-1', type: 'section-title', config: { title: 'Value Slabs', alignment: 'center' } },
      { id: 'block-2', type: 'date-range', config: { label: 'Valid Period' } },
      { id: 'block-3', type: 'rich-text', config: { alignment: 'left', isSmall: true, isItalic: true } },
      { 
        id: 'block-4', type: 'horizontal-row', 
        config: {
          columns: 2,
          children: [
            { id: 'ib1', type: 'table', config: { columns: [{ id: 'c1', label: 'GSR Range', dataType: 'range' }, { id: 'c2', label: 'CN (₹)', dataType: 'currency' }] } },
            { id: 'ib2', type: 'table', config: { columns: [{ id: 'c1', label: 'GSR Range', dataType: 'range' }, { id: 'c2', label: 'CN %', dataType: 'percentage' }] } }
          ]
        }
      }
    ],
    defaultConfig: {}
  },
  {
    id: 'cdef-early-bird',
    key: 'early-bird-3',
    name: 'Early Bird - 3 Table Section',
    blockFamily: 'Value Slabs',
    type: 'composite-preset',
    description: 'Parallel mini-tables for time-sensitive benefits.',
    isActive: true,
    isBase: false,
    blocks: [
      { id: 'block-1', type: 'section-title', config: { title: 'Early Bird Bonanza', alignment: 'center' } },
      { id: 'block-2', type: 'rich-text', config: { alignment: 'left', isSmall: false } },
      { 
        id: 'block-3', type: 'horizontal-row', 
        config: {
          columns: 3,
          children: [
            { id: 'ib1', type: 'table', config: { columns: [{ id: 'c1', label: '1 - 9th', dataType: 'range' }, { id: 'c2', label: 'CN %', dataType: 'percentage' }] } },
            { id: 'ib2', type: 'table', config: { columns: [{ id: 'c1', label: '10 - 20th', dataType: 'range' }, { id: 'c2', label: 'CN %', dataType: 'percentage' }] } },
            { id: 'ib3', type: 'table', config: { columns: [{ id: 'c1', label: '21 - 30th', dataType: 'range' }, { id: 'c2', label: 'CN %', dataType: 'percentage' }] } }
          ]
        }
      },
      { id: 'block-4', type: 'note', config: { prefix: 'Rules:', bulletMode: true, isItalic: true, isSmall: true } }
    ],
    defaultConfig: {}
  },
  {
    id: 'cdef-bonanza',
    key: 'bonanza-gift',
    name: 'Bonanza / Gift Section',
    blockFamily: 'Gift / Reward',
    type: 'composite-preset',
    description: 'Holi Bonanza gifts tracker.',
    isActive: true,
    isBase: false,
    blocks: [
      { id: 'block-1', type: 'section-title', config: { title: 'Holi Dhamaka Bonanza', alignment: 'center' } },
      { id: 'block-2', type: 'date-range', config: { label: 'Validation Period' } },
      { id: 'block-3', type: 'rich-text', config: { alignment: 'left' } },
      { 
        id: 'block-4', type: 'table', 
        config: { 
          columns: [
            { id: 'c1', label: 'Value GSR', dataType: 'range' },
            { id: 'c2', label: 'Gift Benefit', dataType: 'gift-text' }
          ]
        } 
      }
    ],
    defaultConfig: {}
  },
  {
    id: 'cdef-luxury',
    key: 'luxury-scheme-3',
    name: 'Luxury Scheme - 3 Table Section',
    blockFamily: 'Product Schemes',
    type: 'composite-preset',
    description: '3 Tables horizontal row.',
    isActive: true,
    isBase: false,
    blocks: [
      { id: 'block-1', type: 'section-title', config: { title: 'Luxury Scheme', alignment: 'center' } },
      { id: 'block-2', type: 'date-range', config: { label: 'Valid Period' } },
      { id: 'block-3', type: 'rich-text', config: { alignment: 'left' } },
      { 
        id: 'block-4', type: 'horizontal-row', 
        config: {
          columns: 3,
          children: [
            { id: 'ib1', type: 'table', config: { columns: [{ id: 'c1', label: 'Vol (L)', dataType: 'range' }, { id: 'c2', label: 'CN %', dataType: 'percentage' }] } },
            { id: 'ib2', type: 'table', config: { columns: [{ id: 'c1', label: 'Vol (L)', dataType: 'range' }, { id: 'c2', label: 'CN %', dataType: 'percentage' }] } },
            { id: 'ib3', type: 'table', config: { columns: [{ id: 'c1', label: 'Vol (L)', dataType: 'range' }, { id: 'c2', label: 'CN %', dataType: 'percentage' }] } }
          ]
        }
      }
    ],
    defaultConfig: {}
  },
  {
    id: 'cdef-premium',
    key: 'premium-scheme-multi',
    name: 'Premium Scheme - Multi Table',
    blockFamily: 'Product Schemes',
    type: 'composite-preset',
    description: 'Multi-table setup for Neo Floor & Tile.',
    isActive: true,
    isBase: false,
    blocks: [
      { id: 'block-1', type: 'section-title', config: { title: 'Premium Scheme', alignment: 'center' } },
      { id: 'block-2', type: 'date-range', config: { label: 'Period' } },
      { id: 'block-3', type: 'rich-text', config: { alignment: 'left' } },
      { 
        id: 'block-4', type: 'horizontal-row', 
        config: {
          columns: 3,
          children: [
            { id: 'ib1', type: 'table', config: { columns: [{ id: 'c1', label: 'Vol (L)', dataType: 'range' }, { id: 'c2', label: 'CN %', dataType: 'percentage' }] } },
            { id: 'ib2', type: 'table', config: { columns: [{ id: 'c1', label: 'Vol (L)', dataType: 'range' }, { id: 'c2', label: 'CN %', dataType: 'percentage' }] } },
            { id: 'ib3', type: 'table', config: { columns: [{ id: 'c1', label: 'Vol (L)', dataType: 'range' }, { id: 'c2', label: 'CN %', dataType: 'percentage' }] } }
          ]
        }
      },
      { id: 'block-5', type: 'section-title', config: { title: 'Neo Floor Shade & Neo Tile', alignment: 'center' } },
      { 
        id: 'block-6', type: 'horizontal-row', 
        config: {
          columns: 3,
          children: [
            { id: 'ib4', type: 'table', config: { columns: [{ id: 'c1', label: 'Vol (L)', dataType: 'range' }, { id: 'c2', label: 'CN %', dataType: 'percentage' }] } },
            { id: 'ib5', type: 'table', config: { columns: [{ id: 'c1', label: 'Vol (L)', dataType: 'range' }, { id: 'c2', label: 'CN %', dataType: 'percentage' }] } },
            { id: 'ib6', type: 'table', config: { columns: [{ id: 'c1', label: 'Vol (L)', dataType: 'range' }, { id: 'c2', label: 'CN %', dataType: 'percentage' }] } }
          ]
        }
      }
    ],
    defaultConfig: {}
  },
  {
    id: 'cdef-volume-slabs',
    key: 'volume-slabs-composite',
    name: 'Volume Slabs - Composite',
    blockFamily: 'Volume Slabs',
    type: 'composite-preset',
    description: 'Numbered components and parallel tables.',
    isActive: true,
    isBase: false,
    blocks: [
      { id: 'block-1', type: 'section-title', config: { title: 'Volume Slabs Scheme', alignment: 'center' } },
      { id: 'block-2', type: 'date-range', config: { label: 'Period' } },
      { id: 'block-3', type: 'section-title', config: { title: '1st Component', alignment: 'left' } },
      { 
        id: 'block-4', type: 'horizontal-row', 
        config: {
          columns: 2,
          children: [
            { id: 't1', type: 'table', config: { columns: [{ id: 'c1', label: 'Vol (L)', dataType: 'range' }, { id: 'c2', label: 'One Time CN (₹)', dataType: 'currency' }, { id: 'c3', label: 'CN %', dataType: 'percentage' }] } },
            { id: 't2', type: 'table', config: { columns: [{ id: 'c1', label: 'Vol (L)', dataType: 'range' }, { id: 'c2', label: 'One Time CN (₹)', dataType: 'currency' }, { id: 'c3', label: 'CN %', dataType: 'percentage' }] } }
          ]
        }
      },
      { id: 'block-5', type: 'section-title', config: { title: '2nd Component', alignment: 'left' } },
      { 
        id: 'block-6', type: 'horizontal-row', 
        config: {
          columns: 2,
          children: [
            { id: 't3', type: 'table', config: { columns: [{ id: 'c1', label: 'Vol (L)', dataType: 'range' }, { id: 'c2', label: 'PCP / PWP / PHP', dataType: 'percentage' }] } },
            { id: 't4', type: 'table', config: { columns: [{ id: 'c1', label: 'Vol (L)', dataType: 'range' }, { id: 'c2', label: 'PFP / PSP / Salt Seal', dataType: 'percentage' }] } }
          ]
        }
      }
    ],
    defaultConfig: {}
  },
  {
    id: 'cdef-allwood',
    key: 'allwood-composite',
    name: 'Allwood Schemes - Composite',
    blockFamily: 'Product Schemes',
    type: 'composite-preset',
    description: 'Softtouch, Melamine, NC Sandbox structure.',
    isActive: true,
    isBase: false,
    blocks: [
      { id: 'block-1', type: 'section-title', config: { title: 'Allwood Schemes', alignment: 'center' } },
      { id: 'block-2', type: 'section-title', config: { title: 'Softtouch Scheme', alignment: 'left' } },
      { id: 'block-3', type: 'table', config: { columns: [{ id: 'c1', label: 'Vol (L)', dataType: 'range' }, { id: 'c2', label: 'Gift Text', dataType: 'gift-text' }] } },
      { id: 'block-4', type: 'section-title', config: { title: 'Melamine Scheme', alignment: 'left' } },
      { id: 'block-5', type: 'table', config: { columns: [{ id: 'c1', label: 'Vol (L)', dataType: 'range' }, { id: 'c2', label: 'Gift Text', dataType: 'gift-text' }] } }
    ],
    defaultConfig: {}
  },
  {
    id: 'cdef-promo-poster',
    key: 'promo-poster',
    name: 'Promo Poster / Image',
    blockFamily: 'Image / Poster',
    type: 'composite-preset',
    description: 'Promo image section.',
    isActive: true,
    isBase: false,
    blocks: [
      { id: 'block-1', type: 'image', config: { alignment: 'center' } },
      { id: 'block-2', type: 'rich-text', config: { alignment: 'center', isItalic: true } },
      { id: 'block-3', type: 'table', config: { columns: [{ id: 'c1', label: 'Conditions', dataType: 'text' }] } }
    ],
    defaultConfig: {}
  },
  {
    id: 'cdef-final-notes',
    key: 'final-notes',
    name: 'Final Notes / Sign-off',
    blockFamily: 'Footer',
    type: 'composite-preset',
    description: 'Document termination notes and sign-off.',
    isActive: true,
    isBase: false,
    blocks: [
      { id: 'block-1', type: 'section-title', config: { title: 'Final Exclusions & Applicability', alignment: 'left' } },
      { id: 'block-2', type: 'note', config: { prefix: 'Applicability:', bulletMode: true, isSmall: true, isItalic: false } },
      { id: 'block-3', type: 'rich-text', config: { alignment: 'left', isSmall: false, isItalic: true } },
      { id: 'block-4', type: 'footer', config: { closingText: 'Warm Regards,', signOff: 'Acme Paints Management Team' } }
    ],
    defaultConfig: {}
  }
];
