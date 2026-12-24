import { ComponentInstance } from '../types';

export const getCanonicalSectionKey = (section: ComponentInstance) =>
  section.sourceBlockId || section.id;

export const getSectionUiKey = (section: ComponentInstance) =>
  section.uiKey || getCanonicalSectionKey(section);

export const withUniqueSectionUiKeys = (
  sections: ComponentInstance[] = [],
): ComponentInstance[] => {
  const seen = new Map<string, number>();

  return sections.map((section, index) => {
    const canonicalKey = getCanonicalSectionKey(section) || `section-${index}`;
    const occurrence = seen.get(canonicalKey) ?? 0;
    seen.set(canonicalKey, occurrence + 1);

    return {
      ...section,
      uiKey: occurrence === 0 ? canonicalKey : `${canonicalKey}__${occurrence}`,
    };
  });
};

export const getFunctionalSectionOrder = (section: ComponentInstance) => {
  const sequence: Record<string, number> = {
    'inst-header': 0,
    'inst-intro': 1,
    'inst-inbill-emulsions': 2,
    'inst-inbill-enamels': 3,
    'inst-inbill-allwood': 4,
    'inst-value-slabs': 5,
    'inst-value-slabs-wb-ne': 5,
    'inst-early-bird': 6,
    'inst-bonanza': 7,
    'inst-bonanza-mpe': 7.1,
    'inst-bonanza-product-groups': 7.2,
    'inst-luxury': 8,
    'inst-luxury-kolkata': 8.5,
    'inst-premium': 9,
    'inst-vol-slabs-base': 10,
    'inst-vol-slabs-kar-east-west': 10.1,
    'inst-vol-slabs-tnns': 10.1,
    'inst-vol-slabs-tnch': 10.1,
    'inst-vol-slabs-ap-tel': 10.1,
    'inst-vol-slabs-cement-st-primers': 10.2,
    'inst-vol-slabs-rm': 10.3,
    'inst-vol-slabs-st-primers': 10.5,
    'inst-vol-slabs-lustre': 10.6,
    'inst-vol-slabs-salt-seal': 10.9,
    'inst-vol-slabs-sparkle-gifts': 10.95,
    'inst-ipl-ticket-kolkata': 10.98,
    'inst-allwood-schemes': 11,
    'inst-notes': 12,
    'inst-footer': 13,
  };

  const mapped = sequence[String(section.id ?? '')];
  if (mapped !== undefined) return mapped;
  const numeric = Number(section.order);
  return Number.isFinite(numeric) ? numeric : 999;
};

export const sortSectionsByFunctionalOrder = (
  sections: ComponentInstance[] = [],
) =>
  [...sections].sort((a, b) => {
    const orderDiff = getFunctionalSectionOrder(a) - getFunctionalSectionOrder(b);
    if (orderDiff !== 0) return orderDiff;
    return String(a.id ?? '').localeCompare(String(b.id ?? ''));
  });
