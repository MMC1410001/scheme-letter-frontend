import { Scheme } from '../../types';

export const MOCK_UP_SCHEME: Scheme = {
  id: 'sch-up-mock-01',
  name: 'March UP Central Mockup',
  templateId: 'tpl-march-up-central',
  status: 'draft',
  month: 3,
  year: 2026,
  geographyScope: ['UP Central'],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  sections: [

    // ─────────────────────────────────────────────
    // SECTION 0 – LETTER HEADER
    // ─────────────────────────────────────────────
    {
      id: 'inst-letter-header-mock',
      type: 'composite-preset',
      title: 'Letter Header',
      order: 0,
      config: {
        blocks: [
          {
            id: 'block-0',
            type: 'rich-text',
            config: {
              alignment: 'right',
              textAlign: 'right',
              fontSize: '13px',
              content: '<strong>Letter No. IN1-280226-V01-08</strong>'
            }
          },
          {
            id: 'block-1',
            type: 'image',
            config: { url: '/logo.png', align: 'center', width: '200px' }
          },
          {
            id: 'block-2',
            type: 'rich-text',
            config: {
              alignment: 'right',
              textAlign: 'right',
              fontSize: '13px',
              content: '<p style="margin-bottom: 20px;"><em><strong>For UP Central region.</strong></em></p>'
            }
          }
        ]
      }
    },

    // ─────────────────────────────────────────────
    // SECTION 1 – INTRO / GREETINGS
    // ─────────────────────────────────────────────
    {
      id: 'inst-intro-mock',
      type: 'composite-preset',
      title: 'Intro / Greetings Block',
      order: 1,
      config: {
        blocks: [
          {
            id: 'block-1',
            type: 'section-title',
            config: { title: 'Dear Business Partner,', alignment: 'left' }
          },
          {
            id: 'block-2',
            type: 'rich-text',
            config: {
              alignment: 'left',
              textAlign: 'left',
              fontSize: '14px',
              content: `<p>As we near the close of the financial year, we would like to express our sincere gratitude for your continued partnership. In keeping with our promise of simplicity and maximum value, we are pleased to present the scheme offer for <strong>March 2026</strong>. Please take a moment to review the details in the scheme letter, and don't hesitate to reach out to our team for any further clarification.</p><p><br/><strong>Happy selling!</strong></p>`
            }
          }
        ]
      }
    },

    // ─────────────────────────────────────────────
    // SECTION 2 – IN-BILL EMULSIONS SUBTITLE
    // ─────────────────────────────────────────────
    {
      id: 'inst-subtitle-mock',
      type: 'rich-text',
      title: 'In-Bill Emulsions Subtitle',
      order: 2,
      config: {
        alignment: 'left',
        textAlign: 'left',
        fontWeight: 'bold',
        fontSize: '14px',
        content: '<p><strong><u>In-Bill Offer: (1st Mar to 31st Mar 2026)</u></strong></p><p>Get In-bill benefit on <strong><u>Emulsions, Exterior Textures and Designer finishes</u></strong> as per the table below:</p>'
      }
    },

    // ─────────────────────────────────────────────
    // SECTION 3 – IN-BILL TABLE: EMULSIONS / TEXTURES / DESIGNER
    // ─────────────────────────────────────────────
    {
      id: 'inst-inbill-up-combined-mock',
      type: 'in-bill-table',
      title: 'In-Bill Offer - Emulsions & Textures',
      order: 3,
      config: {
        title: 'In-Bill Offer: (1st Mar to 31st Mar 2026)',
        isPurpleUnderline: true,
        rows: [
          {
            id: 'row-seed-01',
            categoryId: 'luxury-emulsions',
            subtype: 'Interior',
            productIds: ['prod-1000', 'prod-1001', 'prod-1002', 'prod-1003', 'prod-1004'],
            benefits: { percentage: 14.0 },
            applicability: ['all-zone']
          },
          {
            id: 'row-seed-02',
            categoryId: 'luxury-emulsions',
            subtype: 'Exterior',
            productIds: ['prod-1005', 'prod-1006', 'prod-1007', 'prod-1008'],
            benefits: { percentage: 11.0 },
            applicability: ['all-zone']
          },
          {
            id: 'row-seed-03',
            categoryId: 'luxury-emulsions',
            subtype: 'Exterior',
            productIds: ['prod-1009'],
            benefits: { percentage: 2.0 },
            applicability: ['all-zone']
          },
          {
            id: 'row-seed-04',
            categoryId: 'premium-emulsions',
            subtype: 'Interior',
            productIds: ['prod-1010'],
            benefits: { percentage: 10.0 },
            applicability: ['all-zone']
          },
          {
            id: 'row-seed-05',
            categoryId: 'premium-emulsions',
            subtype: 'Interior',
            productIds: ['prod-1011', 'prod-1012'],
            benefits: { percentage: 9.0 },
            applicability: ['all-zone']
          },
          {
            id: 'row-seed-06',
            categoryId: 'premium-emulsions',
            subtype: 'Interior',
            productIds: ['prod-1013'],
            benefits: { percentage: 5.0 },
            applicability: ['all-zone']
          },
          {
            id: 'row-seed-07',
            categoryId: 'premium-emulsions',
            subtype: 'Interior',
            productIds: ['prod-1014'],
            benefits: { percentage: 4.0 },
            applicability: ['all-zone']
          },
          {
            id: 'row-seed-08',
            categoryId: 'premium-emulsions',
            subtype: 'Exterior',
            productIds: ['prod-1015'],
            benefits: { percentage: 5.0 },
            applicability: ['all-zone']
          },
          {
            id: 'row-seed-09',
            categoryId: 'premium-emulsions',
            subtype: 'Exterior',
            productIds: ['prod-1016'],
            benefits: { percentage: 4.0 },
            applicability: ['all-zone']
          },
          {
            id: 'row-seed-10',
            categoryId: 'premium-emulsions',
            subtype: 'Exterior',
            productIds: ['prod-1017', 'prod-1018'],
            benefits: { percentage: 2.0 },
            applicability: ['all-zone']
          },
          {
            id: 'row-seed-11',
            categoryId: 'economy-emulsions',
            subtype: 'Interior',
            productIds: ['prod-1019'],
            benefits: { percentage: 17.0 },
            applicability: ['all-zone']
          },
          {
            id: 'row-seed-12',
            categoryId: 'economy-emulsions',
            subtype: 'Interior',
            productIds: ['prod-1020'],
            benefits: { percentage: 9.0 },
            applicability: ['all-zone']
          },
          {
            id: 'row-seed-13',
            categoryId: 'economy-emulsions',
            subtype: 'Interior',
            productIds: ['prod-1021'],
            benefits: { percentage: 8.0 },
            applicability: ['all-zone']
          },
          {
            id: 'row-seed-14',
            categoryId: 'economy-emulsions',
            subtype: 'Exterior',
            productIds: ['prod-1022'],
            benefits: { percentage: 11.0 },
            applicability: ['all-zone']
          },
          {
            id: 'row-seed-15',
            categoryId: 'economy-emulsions',
            subtype: 'Exterior',
            productIds: ['prod-1023'],
            benefits: { percentage: 9.0 },
            applicability: ['all-zone']
          },
          {
            id: 'row-seed-16',
            categoryId: 'economy-emulsions',
            subtype: 'Exterior',
            productIds: ['prod-1024'],
            benefits: { percentage: 8.0 },
            applicability: ['all-zone']
          },
          {
            id: 'row-seed-17',
            categoryId: 'economy-emulsions',
            subtype: 'Stainers',
            productIds: ['prod-1025'],
            benefits: { percentage: 10.0 },
            applicability: ['all-zone']
          },
          {
            id: 'row-seed-18',
            categoryId: 'designer-finish',
            subtype: '',
            productIds: ['prod-1026', 'prod-1027'],
            benefits: { percentage: 7.0 },
            applicability: ['all-zone']
          },
          {
            id: 'row-seed-19',
            categoryId: 'exterior-textures',
            subtype: '',
            productIds: ['prod-1028'],
            benefits: { percentage: 19.0 },
            applicability: ['all-zone']
          },
          {
            id: 'row-seed-20',
            categoryId: 'exterior-textures',
            subtype: '',
            productIds: ['prod-1029'],
            benefits: { percentage: 7.0 },
            applicability: ['all-zone']
          },
          {
            id: 'row-seed-21',
            categoryId: 'exterior-textures',
            subtype: '',
            productIds: ['prod-1030'],
            benefits: { percentage: 2.0 },
            applicability: ['all-zone']
          }
        ]
      }
    },

    // ─────────────────────────────────────────────
    // SECTION 4 – NOTE: FTL ON ONE EXPLORE 15
    // ─────────────────────────────────────────────
    {
      id: 'inst-note-mock',
      type: 'note',
      title: 'Additional Condition Note',
      order: 4,
      config: {
        prefix: 'Note:',
        content: 'Additional 9% in-bill on full truck load (14 tons) on One Explore 15.'
      }
    },

    // ─────────────────────────────────────────────
    // SECTION 5 – IN-BILL ENAMELS SUBTITLE
    // ─────────────────────────────────────────────
    {
      id: 'inst-subtitle-enamels',
      type: 'rich-text',
      title: 'In-Bill Enamels Subtitle',
      order: 5,
      config: {
        alignment: 'left',
        textAlign: 'left',
        fontWeight: 'bold',
        fontSize: '14px',
        content: '<p>Get In bill benefit on <strong><u>Acme Paints Enamels, Distempers and Undercoats</u></strong> as per the table below:</p>'
      }
    },

    // ─────────────────────────────────────────────
    // SECTION 6 – IN-BILL TABLE: ENAMELS / DISTEMPERS / UNDERCOATS
    // ─────────────────────────────────────────────
    {
      id: 'inst-inbill-enamels-mock',
      type: 'in-bill-table',
      title: 'In-Bill Offer - Enamels, Distempers & Undercoats',
      order: 6,
      config: {
        title: 'Enamels, Distempers & Undercoats',
        isPurpleUnderline: false,
        rows: [
          // Enamels
          { id: 'row-en-01', categoryId: 'enamels',           subtype: '', productIds: ['prod-1031'], benefits: { percentage: 10.0 }, applicability: ['all-zone'] },
          { id: 'row-en-02', categoryId: 'enamels',           subtype: '', productIds: ['prod-1032', 'prod-1033'], benefits: { percentage: 7.0 }, applicability: ['all-zone'] },
          { id: 'row-en-03', categoryId: 'enamels',           subtype: '', productIds: ['prod-1034'], benefits: { percentage: 5.0 }, applicability: ['all-zone'] },
          { id: 'row-en-04', categoryId: 'enamels',           subtype: '', productIds: ['prod-1035'], benefits: { percentage: 4.0 }, applicability: ['all-zone'] },
          { id: 'row-en-05', categoryId: 'enamels',           subtype: '', productIds: ['prod-1036', 'prod-1037', 'prod-1038'], benefits: { percentage: 2.0 }, applicability: ['all-zone'] },
          // Enamel Undercoats
          { id: 'row-eu-01', categoryId: 'enamel-undercoats', subtype: '', productIds: ['prod-1039'], benefits: { percentage: 5.0 }, applicability: ['all-zone'] },
          { id: 'row-eu-02', categoryId: 'enamel-undercoats', subtype: '', productIds: ['prod-1040'], benefits: { percentage: 4.0 }, applicability: ['all-zone'] },
          { id: 'row-eu-03', categoryId: 'enamel-undercoats', subtype: '', productIds: ['prod-1041'], benefits: { percentage: 3.0 }, applicability: ['all-zone'] },
          { id: 'row-eu-04', categoryId: 'enamel-undercoats', subtype: '', productIds: ['prod-1042'], benefits: { percentage: 1.0 }, applicability: ['all-zone'] },
          // Luxury Undercoats
          { id: 'row-lu-01', categoryId: 'luxury-undercoats', subtype: 'Interior', productIds: ['prod-1043', 'prod-1044'], benefits: { percentage: 8.0 }, applicability: ['all-zone'] },
          { id: 'row-lu-02', categoryId: 'luxury-undercoats', subtype: 'Interior', productIds: ['prod-1045'], benefits: { percentage: 6.0 }, applicability: ['all-zone'] },
          // Premium Undercoats
          { id: 'row-pu-01', categoryId: 'premium-undercoats', subtype: 'Interior', productIds: ['prod-1046'], benefits: { percentage: 3.0 }, applicability: ['all-zone'] },
          { id: 'row-pu-02', categoryId: 'premium-undercoats', subtype: 'Exterior', productIds: ['prod-1047'], benefits: { percentage: 5.0 }, applicability: ['all-zone'] },
          // Economy Undercoats
          { id: 'row-ecu-01', categoryId: 'economy-undercoats', subtype: 'Interior', productIds: ['prod-1048'], benefits: { percentage: 8.0 }, applicability: ['all-zone'] },
          { id: 'row-ecu-02', categoryId: 'economy-undercoats', subtype: 'Interior', productIds: ['prod-1049'], benefits: { percentage: 6.0 }, applicability: ['all-zone'] },
          { id: 'row-ecu-03', categoryId: 'economy-undercoats', subtype: 'Exterior', productIds: ['prod-1050'], benefits: { percentage: 13.0 }, applicability: ['all-zone'] },
          // Distempers
          { id: 'row-dt-01', categoryId: 'distempers', subtype: '', productIds: ['prod-1051'], benefits: { percentage: 42.0 }, applicability: ['all-zone'] },
          { id: 'row-dt-02', categoryId: 'distempers', subtype: '', productIds: ['prod-1052'], benefits: { percentage: 20.0 }, applicability: ['all-zone'] }
        ]
      }
    },

    // ─────────────────────────────────────────────
    // SECTION 7 – NOTE: ENAMEL EXCLUSIONS
    // ─────────────────────────────────────────────
    {
      id: 'inst-note-enamels',
      type: 'note',
      title: 'Enamel Exclusions Note',
      order: 7,
      config: {
        prefix: 'Note:',
        content: 'No Inbill in Calista Knifing Paste Filler, Calista Sparkle YO Primer, Style Cover Max RO Primer.'
      }
    },

    // ─────────────────────────────────────────────
    // SECTION 8 – IN-BILL ALLWOOD SUBTITLE
    // ─────────────────────────────────────────────
    {
      id: 'inst-subtitle-allwood',
      type: 'rich-text',
      title: 'In-Bill Allwood Subtitle',
      order: 8,
      config: {
        alignment: 'left',
        textAlign: 'left',
        fontWeight: 'bold',
        fontSize: '14px',
        content: '<p>Get In-bill benefit on <strong><u>Wood Finishes (All wood) and Waterproofing (All Dry)</u></strong> as per the table below:</p>'
      }
    },

    // ─────────────────────────────────────────────
    // SECTION 9 – IN-BILL TABLE: ALLWOOD & ALLDRY
    // ─────────────────────────────────────────────
    {
      id: 'inst-inbill-allwood-mock',
      type: 'in-bill-table',
      title: 'In-Bill Offer - Allwood & AllDry Waterproofing',
      order: 9,
      config: {
        title: 'Wood Finishes & Waterproofing',
        isPurpleUnderline: false,
        rows: [
          // Allwood Thinners
          { id: 'row-at-01', categoryId: 'allwood-thinners',        subtype: '', productIds: ['prod-1053'], benefits: { percentage: 11.0 }, applicability: ['all-zone'] },
          { id: 'row-at-02', categoryId: 'allwood-thinners',        subtype: '', productIds: ['prod-1054'], benefits: { percentage: 6.0  }, applicability: ['all-zone'] },
          { id: 'row-at-03', categoryId: 'allwood-thinners',        subtype: '', productIds: ['prod-1055'], benefits: { percentage: 5.0  }, applicability: ['all-zone'] },
          { id: 'row-at-04', categoryId: 'allwood-thinners',        subtype: '', productIds: ['prod-1056', 'prod-1057'], benefits: { percentage: 2.0 }, applicability: ['all-zone'] },
          // Allwood Luxury Range
          { id: 'row-al-01', categoryId: 'allwood-luxury',          subtype: '', productIds: ['prod-1058'], benefits: { percentage: 10.0 }, applicability: ['all-zone'] },
          { id: 'row-al-02', categoryId: 'allwood-luxury',          subtype: '', productIds: ['prod-1059','prod-1060','prod-1061','prod-1062','prod-1063','prod-1064','prod-1065','prod-1066','prod-1067','prod-1068','prod-1069'], benefits: { percentage: 8.0 }, applicability: ['all-zone'] },
          // Allwood Economy and Premium Range
          { id: 'row-aep-01', categoryId: 'allwood-economy-premium', subtype: '', productIds: ['prod-1070'], benefits: { percentage: 15.0 }, applicability: ['all-zone'] },
          { id: 'row-aep-02', categoryId: 'allwood-economy-premium', subtype: '', productIds: ['prod-1071'], benefits: { percentage: 10.0 }, applicability: ['all-zone'] },
          { id: 'row-aep-03', categoryId: 'allwood-economy-premium', subtype: '', productIds: ['prod-1072'], benefits: { percentage: 3.0  }, applicability: ['all-zone'] },
          { id: 'row-aep-04', categoryId: 'allwood-economy-premium', subtype: '', productIds: ['prod-1073','prod-1074','prod-1075'], benefits: { percentage: 2.0 }, applicability: ['all-zone'] },
          // AllDry Waterproofing
          { id: 'row-ad-01', categoryId: 'alldry-waterproofing',    subtype: '', productIds: ['prod-1077','prod-1076'], benefits: { percentage: 8.0 }, applicability: ['all-zone'] },
          { id: 'row-ad-02', categoryId: 'alldry-waterproofing',    subtype: '', productIds: ['prod-1078'], benefits: { percentage: 7.0 }, applicability: ['all-zone'] },
          { id: 'row-ad-03', categoryId: 'alldry-waterproofing',    subtype: '', productIds: ['prod-1079','prod-1080','prod-1081'], benefits: { percentage: 6.0 }, applicability: ['all-zone'] },
          { id: 'row-ad-04', categoryId: 'alldry-waterproofing',    subtype: '', productIds: ['prod-1082'], benefits: { percentage: 4.0 }, applicability: ['all-zone'] },
          { id: 'row-ad-05', categoryId: 'alldry-waterproofing',    subtype: '', productIds: ['prod-1084','prod-1085'], benefits: { percentage: 3.0 }, applicability: ['all-zone'] },
          { id: 'row-ad-06', categoryId: 'alldry-waterproofing',    subtype: '', productIds: ['prod-1087','prod-1086'], benefits: { percentage: 2.0 }, applicability: ['all-zone'] },
          { id: 'row-ad-07', categoryId: 'alldry-waterproofing',    subtype: '', productIds: ['prod-1083'], benefits: { percentage: 1.0 }, applicability: ['all-zone'] }
        ]
      }
    },

    // ─────────────────────────────────────────────
    // SECTION 9b – PRIMER INCENTIVE GRID TABLE
    // ─────────────────────────────────────────────
    {
      id: 'inst-primer-grid-mock',
      type: 'grid-table',
      title: 'Primer Incentive Scheme',
      order: 9.5,
      config: {
        title: 'Primer Incentive Scheme',
        note: 'Calista – Perfect Choice (PCP), Pro White Primer (PWP) | Style – Pro Hide Primer (PHP), Pro Fresh Primer (PFP) & Perfect Start Primer (PSP)',
        headers: ['Vol (L)', 'PHP', 'PSP', 'PFP', 'PCP', 'PWP', 'Salt Seal'],
        rows: [
          ['50 – 99',   '2.00%', '5.00%',  '0.00%', '0.00%', '0.00%', '0.00%'],
          ['100 – 199', '2.25%', '5.25%',  '0.00%', '0.00%', '0.00%', '0.00%'],
          ['200 – 324', '4.00%', '7.00%',  '1.50%', '0.00%', '1.50%', '0.00%'],
          ['325 – 499', '5.00%', '8.00%',  '4.00%', '1.50%', '2.50%', '1.50%'],
          ['>= 500',    '9.00%', '12.00%', '7.50%', '3.50%', '4.00%', '3.50%'],
        ],
      },
    },

    // ─────────────────────────────────────────────
    // SECTION 10 – VALUE SLABS
    // ─────────────────────────────────────────────
    {
      id: 'inst-value-slabs-mock',
      type: 'value-slabs',
      title: 'Value Slabs',
      order: 10,
      config: {
        title: 'Value Slabs: (1st Mar to 31st Mar 2026)',
        description: 'Get CN% as per Gross Sales Revenue slabs below:',
        tables: [
          {
            title: 'GSR (₹)  →  CN (₹)',
            rows: [
              { id: 'vs-1', range: '30,000 – 49,999',     benefit: '₹500'   },
              { id: 'vs-2', range: '50,000 – 74,999',     benefit: '₹900'   },
              { id: 'vs-3', range: '75,000 – 99,999',     benefit: '₹1,300' },
              { id: 'vs-4', range: '1,00,000 – 1,49,999', benefit: '₹1,700' },
              { id: 'vs-5', range: '1,50,000 – 2,24,999', benefit: '₹2,200' },
              { id: 'vs-6', range: '2,25,000 – 2,99,999', benefit: '₹2,500' }
            ]
          },
          {
            title: 'GSR (₹)  →  CN %',
            rows: [
              { id: 'vs-7',  range: '3,00,000 – 4,99,999',   benefit: '0.90%' },
              { id: 'vs-8',  range: '5,00,000 – 7,49,999',   benefit: '1.00%' },
              { id: 'vs-9',  range: '7,50,000 – 9,99,999',   benefit: '1.10%' },
              { id: 'vs-10', range: '10,00,000 – 14,99,999', benefit: '1.20%' },
              { id: 'vs-11', range: '15,00,000 – 22,49,999', benefit: '1.30%' },
              { id: 'vs-12', range: '22,50,000 – 29,99,999', benefit: '1.40%' },
              { id: 'vs-13', range: '30,00,000 – 39,99,999', benefit: '1.50%' },
              { id: 'vs-14', range: '>= 40,00,000',           benefit: '1.65%' }
            ]
          }
        ]
      }
    },

    // ─────────────────────────────────────────────
    // SECTION 11 – EARLY BIRD & RELATED BENEFITS
    // ─────────────────────────────────────────────
    {
      id: 'inst-early-bird-mock',
      type: 'early-bird',
      title: 'Early Bird & Related Benefits',
      order: 11,
      config: {
        title: 'Early Bird & Related Benefits',
        startDate: '2026-03-01',
        endDate: '2026-03-31',
        tables: [
          {
            label: "1st Mar – 10th Mar'2026",
            rows: [
              { id: 'eb1-1', range: '50,000 – 99,999',       benefit: '0.50%' },
              { id: 'eb1-2', range: '1,00,000 – 1,99,999',   benefit: '0.75%' },
              { id: 'eb1-3', range: '>= 2,00,000',            benefit: '1.00%' }
            ]
          },
          {
            label: "1st Mar – 17th Mar'2026",
            rows: [
              { id: 'eb2-1', range: '1,00,000 – 1,99,999',   benefit: '0.50%' },
              { id: 'eb2-2', range: '2,00,000 – 3,99,999',   benefit: '0.75%' },
              { id: 'eb2-3', range: '>= 4,00,000',            benefit: '1.00%' }
            ]
          },
          {
            label: "1st Mar – 24th Mar'2026",
            rows: [
              { id: 'eb3-1', range: '2,00,000 – 3,99,999',   benefit: '0.50%' },
              { id: 'eb3-2', range: '4,00,000 – 7,49,999',   benefit: '0.75%' },
              { id: 'eb3-3', range: '>= 7,50,000',            benefit: '1.00%' }
            ]
          }
        ]
      }
    },

    // ─────────────────────────────────────────────
    // SECTION 12 – EARLY BIRD RULES NOTE
    // ─────────────────────────────────────────────
    {
      id: 'inst-eb-rules-note',
      type: 'note',
      title: 'Early Bird Rules',
      order: 12,
      config: {
        prefix: 'Early Bird & Related Benefits operate as follows:',
        content: '(1) There are three specific date periods with lower & higher slab each as shown above. (2) Once you qualify for a slab in one date period, you must target the higher slab in the subsequent date periods to maximize benefits. You will not receive the lower slab benefit for the subsequent period. This rule applies consistently across all date periods.'
      }
    },

    // ─────────────────────────────────────────────
    // SECTION 13 – HOLI BONANZA
    // ─────────────────────────────────────────────
    {
      id: 'inst-holi-bonanza-mock',
      type: 'bonanza',
      title: 'Holi Bonanza',
      order: 13,
      config: {
        title: 'Holi Bonanza: (1st Mar to 06th Mar 2026)',
        startDate: '2026-03-01',
        endDate: '2026-03-06',
        introText: 'Get your Gifts as per below mentioned billing GSR (₹) during the scheme period:',
        rows: [
          { id: 'bz-1', gsrValue: '20,000', benefit: 'One Stainless Steel Water Bottle' },
          { id: 'bz-2', gsrValue: '30,000', benefit: 'One Urban Backpack' }
        ]
      }
    },

    // ─────────────────────────────────────────────
    // SECTION 14 – LUXURY SCHEME
    // ─────────────────────────────────────────────
    {
      id: 'inst-luxury-scheme-mock',
      type: 'composite-preset',
      title: 'Luxury Scheme',
      order: 14,
      config: {
        blocks: [
          {
            id: 'lux-title',
            type: 'section-title',
            config: { title: 'Luxury Scheme: (1st Mar to 31st Mar 2026)', alignment: 'left' }
          },
          {
            id: 'lux-products',
            type: 'rich-text',
            config: {
              alignment: 'left',
              fontSize: '13px',
              content: '<p><strong>Applicable Products:</strong> The slab scheme is applicable on the following products:<br/><strong><u>One Pure Elegance/Shine/Matte/Soft, One Pure Legend^, One True Flex/Vision/Life/Look and One Inspire Clear Coat</u></strong></p><p>Get additional CN% on volume billing of Luxury Emulsions (Interior + Exterior topcoat) in the scheme period.</p>'
            }
          },
          {
            id: 'lux-slabs',
            type: 'value-slabs',
            config: {
              title: 'Luxury Emulsions – Volume Slabs',
              tables: [
                {
                  title: 'Vol (L)  →  CN%',
                  rows: [
                    { id: 'ls-1', range: '20 – 49',    benefit: '2.50%' },
                    { id: 'ls-2', range: '50 – 99',    benefit: '3.50%' },
                    { id: 'ls-3', range: '100 – 249',  benefit: '3.75%' }
                  ]
                },
                {
                  title: 'Vol (L)  →  CN%',
                  rows: [
                    { id: 'ls-4', range: '250 – 399',  benefit: '4.00%' },
                    { id: 'ls-5', range: '400 – 699',  benefit: '4.25%' },
                    { id: 'ls-6', range: '700 – 999',  benefit: '4.50%' }
                  ]
                },
                {
                  title: 'Vol (L)  →  CN%',
                  rows: [
                    { id: 'ls-7', range: '1000 – 1199', benefit: '4.75%' },
                    { id: 'ls-8', range: '>= 1200',     benefit: '5.00%' }
                  ]
                }
              ]
            }
          }
        ]
      }
    },

    // ─────────────────────────────────────────────
    // SECTION 15 – PREMIUM SCHEME
    // ─────────────────────────────────────────────
    {
      id: 'inst-premium-scheme-mock',
      type: 'composite-preset',
      title: 'Premium Scheme',
      order: 15,
      config: {
        blocks: [
          {
            id: 'prem-title',
            type: 'section-title',
            config: { title: 'Premium Scheme: (1st Mar to 31st Mar 2026)', alignment: 'left' }
          },
          {
            id: 'prem-products',
            type: 'rich-text',
            config: {
              alignment: 'left',
              fontSize: '13px',
              content: '<p><strong>Applicable Products:</strong><br/><strong><u>Calista Ever Clear, Calista Ever Clear Matte, Calista Ever Wash, Calista Ever Wash Shine, Calista Neo Star, Calista Neo Star Shine, Calista Ever Stay.</u></strong></p><p>Get additional CN% on volume billing of Premium Emulsions (Interior + Exterior topcoat) in the scheme period:</p>'
            }
          },
          {
            id: 'prem-main-slabs',
            type: 'value-slabs',
            config: {
              title: 'Premium Emulsions – Volume Slabs',
              tables: [
                {
                  title: 'Vol (L)  →  CN%',
                  rows: [
                    { id: 'pm-1', range: '40 – 74',    benefit: '2.50%' },
                    { id: 'pm-2', range: '75 – 149',   benefit: '3.25%' },
                    { id: 'pm-3', range: '150 – 299',  benefit: '3.75%' }
                  ]
                },
                {
                  title: 'Vol (L)  →  CN%',
                  rows: [
                    { id: 'pm-4', range: '300 – 599',   benefit: '4.00%' },
                    { id: 'pm-5', range: '600 – 849',   benefit: '4.25%' },
                    { id: 'pm-6', range: '850 – 1249',  benefit: '4.50%' }
                  ]
                },
                {
                  title: 'Vol (L)  →  CN%',
                  rows: [
                    { id: 'pm-7', range: '1250 – 1749', benefit: '4.75%' },
                    { id: 'pm-8', range: '1750 – 2499', benefit: '5.00%' },
                    { id: 'pm-9', range: '2500 – 3499', benefit: '5.50%' },
                    { id: 'pm-10', range: '>= 3500',    benefit: '6.25%' }
                  ]
                }
              ]
            }
          },
          {
            id: 'prem-tile-title',
            type: 'section-title',
            config: { title: 'Calista Neo Floor Shade, and Calista Neo Tile Shade', alignment: 'left' }
          },
          {
            id: 'prem-tile-desc',
            type: 'rich-text',
            config: {
              alignment: 'left',
              fontSize: '13px',
              content: '<p>Get additional CN% on volume billing of above-mentioned products in the scheme period:</p>'
            }
          },
          {
            id: 'prem-tile-slabs',
            type: 'value-slabs',
            config: {
              title: 'Neo Tile / Floor Shade – Volume Slabs',
              tables: [
                {
                  title: 'Vol (L)  →  CN%',
                  rows: [
                    { id: 'nt-1', range: '20 – 49',   benefit: '7.00%'  },
                    { id: 'nt-2', range: '50 – 99',   benefit: '8.50%'  }
                  ]
                },
                {
                  title: 'Vol (L)  →  CN%',
                  rows: [
                    { id: 'nt-3', range: '100 – 199', benefit: '9.50%'  },
                    { id: 'nt-4', range: '200 – 299', benefit: '11.00%' }
                  ]
                },
                {
                  title: 'Vol (L)  →  CN%',
                  rows: [
                    { id: 'nt-5', range: '300 – 399', benefit: '12.00%' },
                    { id: 'nt-6', range: '400 – 499', benefit: '13.00%' },
                    { id: 'nt-7', range: '>= 500',    benefit: '14.00%' }
                  ]
                }
              ]
            }
          }
        ]
      }
    },

    // ─────────────────────────────────────────────
    // SECTION 16 – VOLUME SLABS SCHEME (C1 – C10)
    // ─────────────────────────────────────────────
    {
      id: 'inst-volume-slabs-mock',
      type: 'composite-preset',
      title: 'Volume Slabs Scheme',
      order: 16,
      config: {
        blocks: [
          {
            id: 'vs-main-title',
            type: 'section-title',
            config: { title: 'Volume Slabs Scheme (1st Mar to 31st Mar 2026)', alignment: 'left' }
          },

          // ── C1: Style Color Smart & Power Bright ──
          {
            id: 'vs-c1-title',
            type: 'section-title',
            config: { title: '1st Component: Style – Color Smart & Power Bright / Color Smart Shine & Power Bright Shine', alignment: 'left' }
          },
          {
            id: 'vs-c1-note',
            type: 'rich-text',
            config: {
              alignment: 'left',
              fontSize: '12px',
              content: '<p><em>Special offer (1–10th Mar): Billing 20L → One Time CN ₹75</em></p>'
            }
          },
          {
            id: 'vs-c1-slabs',
            type: 'value-slabs',
            config: {
              title: 'C1 – Style Color Smart & Power Bright',
              tables: [
                {
                  title: 'Vol (L)  →  CN%',
                  rows: [
                    { id: 'c1-1', range: '50 – 99',     benefit: '4.00%' },
                    { id: 'c1-2', range: '100 – 349',   benefit: '5.00%' },
                    { id: 'c1-3', range: '350 – 599',   benefit: '6.00%' },
                    { id: 'c1-4', range: '600 – 999',   benefit: '7.00%' }
                  ]
                },
                {
                  title: 'Vol (L)  →  CN%',
                  rows: [
                    { id: 'c1-5', range: '1000 – 1499', benefit: '7.50%' },
                    { id: 'c1-6', range: '1500 – 1999', benefit: '8.00%' },
                    { id: 'c1-7', range: '2000 – 3499', benefit: '8.50%' },
                    { id: 'c1-8', range: '>= 3500',     benefit: '9.00%' }
                  ]
                }
              ]
            }
          },

          // ── C2: Style Power Fit & Style Color Fresh ──
          {
            id: 'vs-c2-title',
            type: 'section-title',
            config: { title: '2nd Component: Style Power Fit & Style Color Fresh', alignment: 'left' }
          },
          {
            id: 'vs-c2-slabs',
            type: 'value-slabs',
            config: {
              title: 'C2 – Style Power Fit & Style Color Fresh',
              tables: [
                {
                  title: 'Vol (L)  →  CN%',
                  rows: [
                    { id: 'c2-1', range: '100 – 299',   benefit: '7.50%'  },
                    { id: 'c2-2', range: '300 – 599',   benefit: '7.75%'  },
                    { id: 'c2-3', range: '600 – 999',   benefit: '8.00%'  },
                    { id: 'c2-4', range: '1000 – 1999', benefit: '8.25%'  },
                    { id: 'c2-5', range: '2000 – 2999', benefit: '8.50%'  }
                  ]
                },
                {
                  title: 'Vol (L)  →  CN%',
                  rows: [
                    { id: 'c2-6', range: '3000 – 3999', benefit: '9.00%'  },
                    { id: 'c2-7', range: '4000 – 4999', benefit: '9.50%'  },
                    { id: 'c2-8', range: '5000 – 6499', benefit: '10.00%' },
                    { id: 'c2-9', range: '6500 – 7999', benefit: '10.50%' },
                    { id: 'c2-10', range: '>= 8000',    benefit: '11.00%' }
                  ]
                }
              ]
            }
          },

          // ── C3: AllDry Waterproofing Products ──
          {
            id: 'vs-c3-title',
            type: 'section-title',
            config: { title: '3rd Component: Alldry WallnRoof 10, WallnRoof 12, Total Win, WallnRoof14^, Wallfix 4 & Repair Master, WallnRoof 7*, Total Stop, Crack Master', alignment: 'left' }
          },
          {
            id: 'vs-c3-slabs',
            type: 'value-slabs',
            config: {
              title: 'C3 – AllDry Waterproofing',
              tables: [
                {
                  title: 'Vol (L)  →  CN%',
                  rows: [
                    { id: 'c3-1', range: '50 – 99',      benefit: '3.50%' },
                    { id: 'c3-2', range: '100 – 199',    benefit: '4.00%' },
                    { id: 'c3-3', range: '200 – 324',    benefit: '4.50%' },
                    { id: 'c3-4', range: '325 – 499',    benefit: '5.00%' },
                    { id: 'c3-5', range: '500 – 999',    benefit: '5.50%' },
                    { id: 'c3-6', range: '1000 – 1999',  benefit: '6.00%' },
                    { id: 'c3-7', range: '>= 2000',      benefit: '6.50%' }
                  ]
                }
              ]
            }
          },

          // ── C4: Alldry Repair Master & Crack Master ──
          {
            id: 'vs-c4-title',
            type: 'section-title',
            config: { title: '4th Component: Alldry Repair Master & Crack Master', alignment: 'left' }
          },
          {
            id: 'vs-c4-slabs',
            type: 'value-slabs',
            config: {
              title: 'C4 – Repair Master & Crack Master',
              tables: [
                {
                  title: 'Vol (L)  →  CN%',
                  rows: [
                    { id: 'c4-1', range: '40 – 99',  benefit: '3.00%' },
                    { id: 'c4-2', range: '100 – 199', benefit: '4.00%' },
                    { id: 'c4-3', range: '>= 200',    benefit: '5.00%' }
                  ]
                }
              ]
            }
          },

          // ── C5: Style Super Bright & Super Smooth ──
          {
            id: 'vs-c5-title',
            type: 'section-title',
            config: { title: '5th Component: Style Super Bright & Super Smooth', alignment: 'left' }
          },
          {
            id: 'vs-c5-slabs',
            type: 'value-slabs',
            config: {
              title: 'C5 – Style Super Bright & Super Smooth',
              tables: [
                {
                  title: 'Vol (L)  →  CN%',
                  rows: [
                    { id: 'c5-1', range: '200 – 399',   benefit: '1.50%' },
                    { id: 'c5-2', range: '400 – 999',   benefit: '2.00%' },
                    { id: 'c5-3', range: '1000 – 2499', benefit: '2.25%' },
                    { id: 'c5-4', range: '2500 – 4999', benefit: '2.50%' },
                    { id: 'c5-5', range: '5000 – 9999', benefit: '2.75%' },
                    { id: 'c5-6', range: '>= 10,000',   benefit: '3.00%' }
                  ]
                }
              ]
            }
          },

          // ── C6: Primers Matrix (PHP / PSP / PFP / PCP / PWP / Salt Seal) ──
          {
            id: 'vs-c6-title',
            type: 'section-title',
            config: { title: '6th Component: Calista – Perfect Choice(PCP), Pro White Primer(PWP) / Style – Pro Hide Primer(PHP), Pro Fresh Primer(PFP) & Perfect Start Primer(PSP)', alignment: 'left' }
          },
          {
            id: 'vs-c6-desc',
            type: 'rich-text',
            config: {
              alignment: 'left',
              fontSize: '12px',
              content: `<p>Volume-based CN% per primer product (matrix slabs):</p>
<table border="1" cellpadding="4" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:12px;">
  <thead style="background:#f1f5f9;">
    <tr>
      <th>Vol (L)</th><th>PHP</th><th>PSP</th><th>PFP</th><th>PCP</th><th>PWP</th><th>Salt Seal</th>
    </tr>
  </thead>
  <tbody>
    <tr><td>50 – 99</td><td>2.00%</td><td>5.00%</td><td>0.00%</td><td>0.00%</td><td>0.00%</td><td>0.00%</td></tr>
    <tr><td>100 – 199</td><td>2.25%</td><td>5.25%</td><td>0.00%</td><td>0.00%</td><td>0.00%</td><td>0.00%</td></tr>
    <tr><td>200 – 324</td><td>4.00%</td><td>7.00%</td><td>1.50%</td><td>0.00%</td><td>1.50%</td><td>0.00%</td></tr>
    <tr><td>325 – 499</td><td>5.00%</td><td>8.00%</td><td>4.00%</td><td>1.50%</td><td>2.50%</td><td>1.50%</td></tr>
    <tr><td>>= 500</td><td>9.00%</td><td>12.00%</td><td>7.50%</td><td>3.50%</td><td>4.00%</td><td>3.50%</td></tr>
  </tbody>
</table>`
            }
          },

          // ── C7: One Explore 15 ──
          {
            id: 'vs-c7-title',
            type: 'section-title',
            config: { title: '7th Component: One Explore 15', alignment: 'left' }
          },
          {
            id: 'vs-c7-slabs',
            type: 'value-slabs',
            config: {
              title: 'C7 – One Explore 15 (per bag / weight-based)',
              tables: [
                {
                  title: 'Vol (Kg)  →  CN (₹)',
                  rows: [
                    { id: 'c7-1', range: '500 – 999',    benefit: '₹600 (One Time)' },
                    { id: 'c7-2', range: '1000 – 2499',  benefit: '₹35 per bag'     },
                    { id: 'c7-3', range: '2500 – 3499',  benefit: '₹55 per bag'     },
                    { id: 'c7-4', range: '3500 – 13999', benefit: '₹65 per bag'     },
                    { id: 'c7-5', range: '>= 14000',     benefit: '₹80 per bag'     }
                  ]
                }
              ]
            }
          },

          // ── C8: Style Universal Stainers ──
          {
            id: 'vs-c8-title',
            type: 'section-title',
            config: { title: '8th Component: Style Universal Stainers', alignment: 'left' }
          },
          {
            id: 'vs-c8-slabs',
            type: 'value-slabs',
            config: {
              title: 'C8 – Style Universal Stainers',
              tables: [
                {
                  title: 'Vol (L)  →  CN%',
                  rows: [
                    { id: 'c8-1', range: "5 – 19'", benefit: '9.00%'  },
                    { id: 'c8-2', range: '20 – 39',  benefit: '11.00%' },
                    { id: 'c8-3', range: '>= 40',    benefit: '13.00%' }
                  ]
                }
              ]
            }
          },
          {
            id: 'vs-c8-note',
            type: 'note',
            config: {
              prefix: 'Note:',
              content: "Additional 2% till EB2 (1–17th March'26) on Style Universal Stainers."
            }
          },

          // ── C9: Calista Sparkle (Gloss, Satin, PU) ──
          {
            id: 'vs-c9-title',
            type: 'section-title',
            config: { title: '9th Component: Calista – Sparkle Gloss, Sparkle Satin Enamel & Sparkle PU', alignment: 'left' }
          },
          {
            id: 'vs-c9-primary-slabs',
            type: 'value-slabs',
            config: {
              title: 'C9a – Primary Offer (Vol + Min Shades Required)',
              tables: [
                {
                  title: 'Vol (L)  →  CN%  (Min Shades)',
                  rows: [
                    { id: 'c9-1', range: '50 – 124',    benefit: '4.50% (0 shades min)' },
                    { id: 'c9-2', range: '125 – 249',   benefit: '5.00% (4 shades min)' },
                    { id: 'c9-3', range: '250 – 399',   benefit: '5.50% (6 shades min)' },
                    { id: 'c9-4', range: '400 – 749',   benefit: '6.00% (8 shades min)' },
                    { id: 'c9-5', range: '750 – 1499',  benefit: '6.50% (8 shades min)' },
                    { id: 'c9-6', range: '1500 – 2499', benefit: '7.00% (8 shades min)' },
                    { id: 'c9-7', range: '> 2500',      benefit: '7.50% (8 shades min)' }
                  ]
                }
              ]
            }
          },
          {
            id: 'vs-c9-additional',
            type: 'note',
            config: {
              prefix: 'Additional Offer (C9):',
              content: 'Billing >= 24L → One Time CN ₹100.'
            }
          },

          // ── C10: Style Cover Max Gloss Enamel ──
          {
            id: 'vs-c10-title',
            type: 'section-title',
            config: { title: '10th Component: Style Cover Max Gloss Enamel', alignment: 'left' }
          },
          {
            id: 'vs-c10-slabs',
            type: 'value-slabs',
            config: {
              title: 'C10 – Style Cover Max Gloss Enamel',
              tables: [
                {
                  title: 'Vol (L)  →  CN%',
                  rows: [
                    { id: 'c10-1', range: '50 – 99',    benefit: '4.00%' },
                    { id: 'c10-2', range: '100 – 199',  benefit: '4.50%' },
                    { id: 'c10-3', range: '200 – 299',  benefit: '5.00%' },
                    { id: 'c10-4', range: '>= 300',     benefit: '6.00%' }
                  ]
                }
              ]
            }
          }
        ]
      }
    },

    // ─────────────────────────────────────────────
    // SECTION 17 – ALLWOOD SCHEMES
    // ─────────────────────────────────────────────
    {
      id: 'inst-allwood-schemes-mock',
      type: 'composite-preset',
      title: 'Allwood Schemes',
      order: 17,
      config: {
        blocks: [
          {
            id: 'aw-main-title',
            type: 'section-title',
            config: { title: 'Allwood Schemes', alignment: 'left' }
          },

          // ── Softtouch Scheme ──
          {
            id: 'aw-softtouch-title',
            type: 'section-title',
            config: { title: 'Softtouch Scheme', alignment: 'left' }
          },
          {
            id: 'aw-softtouch-slabs',
            type: 'value-slabs',
            config: {
              title: 'Softtouch Gloss & Matte CN%',
              tables: [
                {
                  title: 'Vol (L)  →  Gloss CN%',
                  rows: [
                    { id: 'st-1', range: '18 – 49',   benefit: '4.00%' },
                    { id: 'st-2', range: '50 – 99',   benefit: '5.00%' },
                    { id: 'st-3', range: '100 – 199', benefit: '6.00%' },
                    { id: 'st-4', range: '200 – 299', benefit: '7.00%' },
                    { id: 'st-5', range: '300 – 399', benefit: '8.00%' },
                    { id: 'st-6', range: '>= 400',    benefit: '8.50%' }
                  ]
                },
                {
                  title: 'Vol (L)  →  Matte CN%',
                  rows: [
                    { id: 'stm-1', range: '18 – 49',   benefit: '7.00%'  },
                    { id: 'stm-2', range: '50 – 99',   benefit: '8.00%'  },
                    { id: 'stm-3', range: '100 – 199', benefit: '9.00%'  },
                    { id: 'stm-4', range: '200 – 299', benefit: '10.00%' },
                    { id: 'stm-5', range: '300 – 399', benefit: '11.00%' },
                    { id: 'stm-6', range: '>= 400',    benefit: '11.50%' }
                  ]
                }
              ]
            }
          },

          // ── Melamine + Softtouch OTC Gift Scheme ──
          {
            id: 'aw-otc-title',
            type: 'section-title',
            config: { title: 'Melamine + Softtouch OTC Gift Scheme', alignment: 'left' }
          },
          {
            id: 'aw-otc-note',
            type: 'rich-text',
            config: {
              alignment: 'left',
              fontSize: '13px',
              content: '<p>Get a <strong>Copper Handi Set of 3</strong> worth Rs. 1,499 for every <strong>50 litres</strong> of Melamine + Melamine Ultra Clear + Soft Touch billed.</p>'
            }
          },

          // ── Melamine Scheme ──
          {
            id: 'aw-melamine-title',
            type: 'section-title',
            config: { title: 'Melamine* Scheme (*excludes Melamine Ultra Clear SKUs)', alignment: 'left' }
          },
          {
            id: 'aw-melamine-slabs',
            type: 'value-slabs',
            config: {
              title: 'Melamine – Volume Slabs',
              tables: [
                {
                  title: 'Vol (L)  →  CN%',
                  rows: [
                    { id: 'mel-1', range: '24 – 49',     benefit: '5.00%'  },
                    { id: 'mel-2', range: '50 – 99',     benefit: '8.00%'  },
                    { id: 'mel-3', range: '100 – 199',   benefit: '9.00%'  },
                    { id: 'mel-4', range: '200 – 599',   benefit: '10.00%' },
                    { id: 'mel-5', range: '600 – 999',   benefit: '11.00%' },
                    { id: 'mel-6', range: '1000 – 1499', benefit: '12.00%' },
                    { id: 'mel-7', range: '1500 – 1999', benefit: '13.00%' },
                    { id: 'mel-8', range: '>= 2000',     benefit: '14.00%' }
                  ]
                }
              ]
            }
          },
          {
            id: 'aw-melamine-4l-note',
            type: 'note',
            config: {
              prefix: 'Special:',
              content: 'Earn 2% CN on 4L packs of Melamine* on buying minimum 20L of 4L packs of Melamine*.'
            }
          },

          // ── Melamine Ultra Clear Scheme ──
          {
            id: 'aw-mel-ultra-title',
            type: 'section-title',
            config: { title: 'Melamine Ultra Clear Scheme', alignment: 'left' }
          },
          {
            id: 'aw-mel-ultra-slabs',
            type: 'value-slabs',
            config: {
              title: 'Melamine Ultra Clear – Volume Slabs',
              tables: [
                {
                  title: 'Vol (L)  →  CN%',
                  rows: [
                    { id: 'mu-1', range: '10 – 19',  benefit: '10.00%' },
                    { id: 'mu-2', range: '20 – 39',  benefit: '12.00%' },
                    { id: 'mu-3', range: '40 – 79',  benefit: '14.00%' },
                    { id: 'mu-4', range: '80 – 99',  benefit: '15.00%' },
                    { id: 'mu-5', range: '>= 100',   benefit: '17.00%' }
                  ]
                }
              ]
            }
          },

          // ── NC Sanding Sealer ──
          {
            id: 'aw-nc-title',
            type: 'section-title',
            config: { title: 'NC Sanding Sealer', alignment: 'left' }
          },
          {
            id: 'aw-nc-slabs',
            type: 'value-slabs',
            config: {
              title: 'NC Sanding Sealer',
              tables: [
                {
                  title: 'Vol (L)  →  CN%',
                  rows: [
                    { id: 'nc-1', range: '30 – 49',  benefit: '3.00%' },
                    { id: 'nc-2', range: '50 – 99',  benefit: '5.00%' },
                    { id: 'nc-3', range: '100 – 199',benefit: '7.00%' },
                    { id: 'nc-4', range: '>= 200',   benefit: '9.00%' }
                  ]
                }
              ]
            }
          },

          // ── Allwood Thinners (Excel One / Excel One Smooth / Melamine Thinner) ──
          {
            id: 'aw-thinners-title',
            type: 'section-title',
            config: { title: 'Allwood Thinners (Excel One, Excel One Smooth & Melamine Thinner)', alignment: 'left' }
          },
          {
            id: 'aw-thinners-slabs',
            type: 'value-slabs',
            config: {
              title: 'Allwood Thinners – Volume Slabs',
              tables: [
                {
                  title: 'Vol (L)  →  CN%',
                  rows: [
                    { id: 'th-1', range: '18 – 29',   benefit: '3.00%'  },
                    { id: 'th-2', range: '30 – 49',   benefit: '5.00%'  },
                    { id: 'th-3', range: '50 – 99',   benefit: '7.00%'  },
                    { id: 'th-4', range: '100 – 199', benefit: '9.00%'  },
                    { id: 'th-5', range: '200 – 299', benefit: '11.00%' },
                    { id: 'th-6', range: '300 – 499', benefit: '13.00%' },
                    { id: 'th-7', range: '>= 500',    benefit: '15.00%' }
                  ]
                }
              ]
            }
          },

          // ── Allwood Wood Fillers ──
          {
            id: 'aw-woodfiller-title',
            type: 'section-title',
            config: { title: 'Allwood Wood Fillers', alignment: 'left' }
          },
          {
            id: 'aw-woodfiller-slabs',
            type: 'value-slabs',
            config: {
              title: 'Allwood Wood Fillers (Kgs)',
              tables: [
                {
                  title: 'Vol (Kgs)  →  CN (₹)',
                  rows: [
                    { id: 'wf-1', range: '24 – 47',    benefit: '₹100'   },
                    { id: 'wf-2', range: '48 – 95',    benefit: '₹250'   },
                    { id: 'wf-3', range: '96 – 149',   benefit: '₹600'   },
                    { id: 'wf-4', range: '150 – 197',  benefit: '₹1,100' },
                    { id: 'wf-5', range: '198 – 299',  benefit: '₹1,600' },
                    { id: 'wf-6', range: '300 – 497',  benefit: '₹2,500' },
                    { id: 'wf-7', range: '>= 498',     benefit: '₹10/kg' }
                  ]
                }
              ]
            }
          },

          // ── Allwood Wood Stains ──
          {
            id: 'aw-woodstains-title',
            type: 'section-title',
            config: { title: 'Allwood Wood Stains', alignment: 'left' }
          },
          {
            id: 'aw-woodstains-slabs',
            type: 'value-slabs',
            config: {
              title: 'Allwood Wood Stains',
              tables: [
                {
                  title: 'Vol (L)  →  CN (₹)',
                  rows: [
                    { id: 'ws-1', range: '6 – 11',   benefit: '₹30'    },
                    { id: 'ws-2', range: '12 – 23',  benefit: '₹65'    },
                    { id: 'ws-3', range: '24 – 49',  benefit: '₹150'   },
                    { id: 'ws-4', range: '50 – 74',  benefit: '₹350'   },
                    { id: 'ws-5', range: '75 – 99',  benefit: '₹550'   },
                    { id: 'ws-6', range: '>= 100',   benefit: '₹10/L'  }
                  ]
                }
              ]
            }
          }
        ]
      }
    },

    // ─────────────────────────────────────────────
    // SECTION 18 – SPECIAL CAMPAIGNS
    // ─────────────────────────────────────────────
    {
      id: 'inst-special-campaigns-mock',
      type: 'composite-preset',
      title: 'Special Campaigns',
      order: 18,
      config: {
        blocks: [
          {
            id: 'sc-main-title',
            type: 'section-title',
            config: { title: 'Special Campaigns & Product Offers', alignment: 'left' }
          },

          // ── Aero Spray Paint Campaign ──
          {
            id: 'sc-aero-title',
            type: 'section-title',
            config: { title: 'Empower Your DIY – The Aero Spray Paint Way', alignment: 'left' }
          },
          {
            id: 'sc-aero-desc',
            type: 'rich-text',
            config: {
              alignment: 'left',
              fontSize: '13px',
              content: '<p><strong>10% IN BILL</strong> on One Aerosol. Additional CN% based on carton slabs:</p>'
            }
          },
          {
            id: 'sc-aero-slabs',
            type: 'value-slabs',
            config: {
              title: 'Aero Spray Paint – Carton Slabs',
              tables: [
                {
                  title: 'Slab (Cartons)  →  CN%',
                  rows: [
                    { id: 'aero-1', range: '1 – 3',  benefit: '10%' },
                    { id: 'aero-2', range: '4 – 9',  benefit: '15%' },
                    { id: 'aero-3', range: '10+',    benefit: '20%' }
                  ]
                }
              ]
            }
          },

          // ── Calista Neo Star Special Signal Red ──
          {
            id: 'sc-neo-title',
            type: 'section-title',
            config: { title: 'Acme Paints Calista Neo Star Special Signal Red (Factory Made Shade)', alignment: 'left' }
          },
          {
            id: 'sc-neo-desc',
            type: 'rich-text',
            config: {
              alignment: 'left',
              fontSize: '13px',
              content: '<p>Get additional CN benefit as below on the <strong>first billing</strong> of Acme Paints Calista Neo Star Special Signal Red (Factory Made Shade).</p><p><em>Applicable on minimum billing of: 1L – 1 case (6L) &amp; 4L – 1 case (16L)</em></p><p>All schemes on Acme Paints Calista Neo Star Special Signal Red are applicable on this product.</p>'
            }
          },
          {
            id: 'sc-neo-slabs',
            type: 'value-slabs',
            config: {
              title: 'Neo Star Special Signal Red – First Billing Offer',
              tables: [
                {
                  title: 'Volume Slab (L)  →  CN%',
                  rows: [
                    { id: 'neo-1', range: '>= 22', benefit: '5%' }
                  ]
                }
              ]
            }
          },

          // ── KPF / Clear Synthetic Varnish / Aluminium Paint ──
          {
            id: 'sc-kpf-title',
            type: 'section-title',
            config: { title: 'KPF, Clear Synthetic Varnish & Aluminium Paint – Buy More Get More', alignment: 'left' }
          },
          {
            id: 'sc-kpf-desc',
            type: 'rich-text',
            config: {
              alignment: 'left',
              fontSize: '13px',
              content: '<p><strong>Applicable On*:</strong> KPF (Calista Knifing Paste Filler), Clear Synthetic Varnish &amp; Aluminium Paint</p><p><strong>Applicable Markets:</strong> UP Central, Andhra Pradesh, Telangana, WB and KK West</p><p>* Additional 2% for billing 2 products | Additional 3% for billing 3 products</p>'
            }
          },
          {
            id: 'sc-kpf-slabs',
            type: 'value-slabs',
            config: {
              title: 'KPF / CSV / Aluminium – Volume Slabs',
              tables: [
                {
                  title: 'Slabs  →  CN%',
                  rows: [
                    { id: 'kpf-1', range: 'Slab 1: 0 – 12L',  benefit: '2%' },
                    { id: 'kpf-2', range: 'Slab 2: 12 – 24L', benefit: '4%' },
                    { id: 'kpf-3', range: 'Slab 3: 24L+',     benefit: '6%' }
                  ]
                },
                {
                  title: 'Multi-product Bonus',
                  rows: [
                    { id: 'kpf-b1', range: '2 products billed', benefit: '+2% additional' },
                    { id: 'kpf-b2', range: '3 products billed', benefit: '+3% additional' }
                  ]
                }
              ]
            }
          }
        ]
      }
    },

    // ─────────────────────────────────────────────
    // SECTION 19 – GLOBAL NOTES
    // ─────────────────────────────────────────────
    {
      id: 'inst-global-notes-mock',
      type: 'composite-preset',
      title: 'Global Notes & Conditions',
      order: 19,
      config: {
        blocks: [
          {
            id: 'gn-title',
            type: 'section-title',
            config: { title: 'Notes & Conditions', alignment: 'left' }
          },
          {
            id: 'gn-note-1',
            type: 'note',
            config: {
              prefix: '•',
              content: 'The scheme does not include Allwood Italian PU, Tinting machine Colorants, 5kg Acrylic putty, 4l SKUs of emulsions, 4l SKUs of primers (WT), and 4l SKUs of All Dry Waterproofing products with 10P benefits. 4L packs without 10p benefits will be included in CN.'
            }
          },
          {
            id: 'gn-note-2',
            type: 'note',
            config: {
              prefix: '•',
              content: 'Additionally, Value & Early Bird schemes don\'t include Allwood PU Thinner, Slow Drying PU Thinner, Italian PU, Indian PU, Indian PU Color, Tools, Wallpapers Catalogues & Fable Adhesives.'
            }
          },
          {
            id: 'gn-note-3',
            type: 'note',
            config: {
              prefix: '•',
              content: 'All CN schemes to include all variants of base products, e.g. Power Bright also includes Power Bright shine, same follows for other products.'
            }
          },
          {
            id: 'gn-note-4',
            type: 'note',
            config: {
              prefix: '•',
              content: '*Gross Sales Revenue is calculated as Dealer Price minus In-bill.'
            }
          },
          {
            id: 'gn-note-5',
            type: 'note',
            config: {
              prefix: '•',
              content: 'Credit Note will not be posted in Dealer Account in case the account is in OD.'
            }
          },
          {
            id: 'gn-note-6',
            type: 'note',
            config: {
              prefix: '•',
              content: '^These products are reserved exclusively for Franchisees.'
            }
          },
          {
            id: 'gn-applicability',
            type: 'rich-text',
            config: {
              alignment: 'center',
              fontSize: '14px',
              content: '<p><strong>Applicable in States &amp; Union territory of – UP Central.</strong></p>'
            }
          }
        ]
      }
    },

    // ─────────────────────────────────────────────
    // SECTION 20 – FOOTER / SIGN-OFF
    // ─────────────────────────────────────────────
    {
      id: 'inst-footer-mock',
      type: 'composite-preset',
      title: 'Footer / Sign-off',
      order: 20,
      config: {
        blocks: [
          {
            id: 'footer-main',
            type: 'footer',
            config: {
              closingText: 'Warm regards,',
              signOff: 'Ashish Jajoo\nSales Head, Acme Paints Paints'
            }
          }
        ]
      }
    },

    // ─────────────────────────────────────────────
    // SECTION 21 – DISCLAIMER NOTE
    // ─────────────────────────────────────────────
    {
      id: 'inst-disclaimer-mock',
      type: 'note',
      title: 'Disclaimer',
      order: 21,
      config: {
        prefix: 'Disclaimer:',
        content: 'This scheme is subject to change without prior notice. All benefits are calculated on net GSR (Gross Sales Revenue) and are subject to applicable taxes. The company reserves the right to modify or withdraw the scheme at its discretion.',
        isItalic: true,
        isSmall: true,
        bulletMode: false
      }
    }

  ] // end sections
};
