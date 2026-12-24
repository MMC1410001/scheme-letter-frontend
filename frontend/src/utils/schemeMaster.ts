import { Category, GeographyNode, Product, Scheme, SchemeMasterBenefit, SchemeMasterRecord } from '../types';

const PERIOD_LABELS = ['1-9th', '10-20th', '21-30th'];

type RawTableColumn = {
  id: string;
  label?: string;
  dataType?: string;
};

type RawTableSection = {
  id: string;
  type?: string;
  title?: string;
  config?: {
    rows?: Array<Record<string, unknown> & { id?: string; values?: Record<string, unknown>; scopeIds?: unknown[] }>;
    columns?: RawTableColumn[];
    mode?: string;
    title?: string;
  };
};

const formatSchemeDate = (scheme: Scheme) => {
  const month = scheme.month ?? new Date().getMonth() + 1;
  const year = scheme.year ?? new Date().getFullYear();
  return new Date(year, month - 1, 1).toLocaleString('default', { month: 'long', year: 'numeric' });
};

const buildScopeLabel = (scopeIds: string[] | undefined, geography: GeographyNode[]) => {
  if (!scopeIds || scopeIds.length === 0) return 'Pan India';
  if (scopeIds.length === 1 && scopeIds[0] === 'pan-india') return 'Pan India';

  const labels = new Map<string, string>();
  const walk = (nodes: GeographyNode[]) => {
    nodes.forEach((node) => {
      labels.set(node.id, node.name);
      if (node.children?.length) walk(node.children);
    });
  };
  walk(geography);

  const resolved = scopeIds.map(id => labels.get(id) || id).filter(Boolean);
  return resolved.length > 0 ? resolved.join(', ') : 'Pan India';
};

const resolveRowScopeIds = (
  row: Record<string, unknown> & { scopeIds?: unknown[] },
  fallback: string[]
) => {
  const raw = Array.isArray(row.scopeIds) ? row.scopeIds : [];
  const cleaned = raw.map(value => String(value)).filter(Boolean);
  return cleaned.length > 0 ? cleaned : fallback;
};

const toNumberArray = (values: unknown[]): number[] => values
  .map(value => Number(value))
  .filter(value => Number.isFinite(value));

const isRecord = (value: unknown): value is Record<string, unknown> => (
  typeof value === 'object' && value !== null && !Array.isArray(value)
);

const collectTableSections = (node: unknown, out: RawTableSection[] = []): RawTableSection[] => {
  if (Array.isArray(node)) {
    node.forEach(item => collectTableSections(item, out));
    return out;
  }

  if (!isRecord(node)) return out;

  if (node.type === 'table' || node.type === 'in-bill-table') {
    out.push(node as RawTableSection);
  }

  const config = isRecord(node.config) ? node.config : undefined;
  if (config?.blocks) collectTableSections(config.blocks, out);
  if (config?.children) collectTableSections(config.children, out);
  if (Array.isArray(config?.columns)) {
    config.columns.forEach((column) => {
      if (isRecord(column) && column.component) collectTableSections(column.component, out);
    });
  }

  return out;
};

const extractTableRow = (
  block: RawTableSection,
  row: Record<string, unknown> & { id?: string; values?: Record<string, unknown> },
  categoryMap: Map<string, string>,
  productMap: Map<string, string>
): Omit<SchemeMasterRecord, 'id'> | null => {
  const columns = Array.isArray(block.config?.columns) ? block.config.columns : [];
  const values = row.values || row;

  const categoryColumn = columns.find(column => column.dataType === 'category-selector');
  const subtypeColumn = columns.find(column => column.dataType === 'subtype-selector');
  const productColumn = columns.find(column => column.dataType === 'product-multi-select');
  const applicabilityColumn = columns.find(column => column.dataType === 'applicability-selector');
  const percentageColumn = columns.find(column => column.dataType === 'percentage');
  const currencyColumn = columns.find(column => column.dataType === 'currency');

  const categoryRaw = categoryColumn ? values[categoryColumn.id] : values.categoryId ?? values.category;
  const categoryId = String(categoryRaw || '');
  const productRaw = productColumn ? values[productColumn.id] : values.productIds ?? values.products ?? [];
  const productIds = Array.isArray(productRaw)
    ? productRaw.map(value => String(value))
    : productRaw
      ? [String(productRaw)]
      : [];

  if (!categoryId || productIds.length === 0) return null;

  const benefitValue = percentageColumn
    ? Number(values[percentageColumn.id] ?? values.inbill ?? values.inBill ?? values.percentage ?? 0)
    : currencyColumn
      ? Number(values[currencyColumn.id] ?? values.benefit ?? 0)
      : Number(values.inbill ?? values.inBill ?? values.percentage ?? 0);

  const applicabilityRaw = applicabilityColumn ? values[applicabilityColumn.id] : values.applicability;
  const applicability = Array.isArray(applicabilityRaw)
    ? applicabilityRaw.map(value => String(value))
    : applicabilityRaw
      ? [String(applicabilityRaw)]
      : [];

  return {
    schemeId: '',
    schemeName: '',
    schemeMonth: undefined,
    schemeYear: undefined,
    schemeDateLabel: '',
    scopeLabel: '',
    scopeIds: [],
    categoryId,
    categoryName: categoryMap.get(categoryId) || categoryId,
    subtype: subtypeColumn ? String(values[subtypeColumn.id] ?? '') : String(values.subtype ?? ''),
    productIds,
    productNames: productIds.map((id: string) => productMap.get(id) || id),
    sectionId: block.id,
    sectionTitle: block.title || block.config?.title || 'Table',
    tableTitle: block.config?.title,
    benefit: {
      mode: 'overall',
      percentage: benefitValue,
    },
    applicability,
  };
};

export const extractSchemeMasterRecords = (
  schemes: Scheme[],
  geography: GeographyNode[],
  categories: Category[],
  products: Product[]
): SchemeMasterRecord[] => {
  const categoryMap = new Map(categories.map(category => [category.id, category.name]));
  const productMap = new Map(products.map(product => [product.id, product.description]));

  const records: SchemeMasterRecord[] = [];

  schemes.forEach((scheme) => {
    const schemeDateLabel = formatSchemeDate(scheme);
    const schemeScopeIds = scheme.geographyScope && scheme.geographyScope.length > 0 ? scheme.geographyScope : ['pan-india'];
    const schemeScopeLabel = buildScopeLabel(scheme.geographyScope, geography);

    const tableSections = collectTableSections(scheme.sections);

    tableSections.forEach((section) => {
      const rows = Array.isArray(section.config?.rows) ? section.config.rows : [];
      const mode: SchemeMasterBenefit['mode'] = section.config?.mode === 'date-wise' ? 'date-wise' : 'overall';

      rows.forEach((row) => {
        const extracted = extractTableRow(section, row, categoryMap, productMap);
        if (!extracted) return;

        const rowScopeIds = resolveRowScopeIds(row as any, schemeScopeIds);
        const scopeLabel = buildScopeLabel(rowScopeIds, geography);

        const benefit = mode === 'date-wise'
          ? {
              mode,
              periods: toNumberArray(Array.isArray((row.values || row).periods) ? ((row.values || row).periods as unknown[]) : []),
            }
          : extracted.benefit;

        records.push({
          id: `${scheme.id}-${section.id}-${String(row.id || JSON.stringify(row)).slice(0, 24)}`,
          schemeId: scheme.id,
          schemeName: scheme.name,
          schemeMonth: scheme.month,
          schemeYear: scheme.year,
          schemeDateLabel,
          scopeLabel: rowScopeIds.length > 0 ? scopeLabel : schemeScopeLabel,
          scopeIds: rowScopeIds,
          categoryId: extracted.categoryId,
          categoryName: extracted.categoryName,
          subtype: extracted.subtype,
          productIds: extracted.productIds,
          productNames: extracted.productNames,
          sectionId: section.id,
          sectionTitle: section.title || section.config?.title || 'Table',
          tableTitle: section.config?.title,
          benefit,
          applicability: extracted.applicability,
        });
      });
    });
  });

  return records;
};

export const getPeriodLabels = () => PERIOD_LABELS.slice();
