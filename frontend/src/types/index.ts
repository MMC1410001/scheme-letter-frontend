export type GeographyType = 'zone' | 'region' | 'depot';

export interface GeographyNode {
  id: string;
  code?: string;
  name: string;
  type: GeographyType;
  parentId?: string;
  children?: GeographyNode[];
}

export interface Category {
  id: string;
  name: string;
  description?: string;
}

export interface Subtype {
  id: string;
  name: string;
}


export interface Product {
  id: string;
  productCode: string; // 6 digit unique
  description: string;
  alias?: string;
  categoryId: string;
  brand?: string;
  subBrand?: string;
  type?: string; // Interior, Exterior, etc.
  subtype?: string;
}

export type ComponentType =
  | 'composite-preset'
  | 'rich-text'
  | 'note'
  | 'in-bill-table'
  | 'value-slabs'
  | 'early-bird'
  | 'bonanza'
  | 'scheme-section'
  | 'multi-table-layout'
  | 'grid-table'
  | 'image'
  | 'footer';

export interface ComponentInstance {
  id: string;
  uiKey?: string;
  sourceBlockId?: string;
  type: ComponentType;
  title?: string;
  config: any; // Type-specific config
  order: number;
  layout?: {
    width?: string; // e.g. '50%', '100%'
  };
}

export type FieldType = 'text' | 'rich-text' | 'number' | 'percentage' | 'currency' | 'range' | 'date' | 'date-range' | 'dropdown' | 'searchable-dropdown' | 'multi-select' | 'category-selector' | 'subtype-selector' | 'product-selector' | 'applicability-tree' | 'table' | 'table-cluster' | 'image' | 'bullet-list' | 'note-block' | 'heading';

export type BaseBlockType = 
  | 'section-title' 
  | 'rich-text' 
  | 'date' 
  | 'date-range' 
  | 'table' 
  | 'note' 
  | 'bullet-list' 
  | 'image' 
  | 'horizontal-row' 
  | 'spacer' 
  | 'footer';

export interface ComponentBlock {
  id: string;
  type: BaseBlockType;
  config: any;
}

export type ColumnDataType = 'text' | 'rich-text' | 'number' | 'percentage' | 'currency' | 'range' | 'date' | 'category-selector' | 'subtype-selector' | 'product-multi-select' | 'applicability-selector' | 'gift-text';

export interface TableColumnDef {
  id: string;
  label: string;
  dataType: ColumnDataType;
  required?: boolean;
}

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  defaultValue?: any;
  helpText?: string;
  isMulti?: boolean;
  hidden?: boolean;
  order?: number;
  options?: string[]; // Enum/Options
}

export interface LayoutDef {
  width?: 'full' | 'half' | 'third';
  horizontalRow?: boolean;
  supportsChildren?: boolean;
  multiColumn?: boolean;
  spacing?: string;
}

export interface ValidationDef {
  minRows?: number;
  maxRows?: number;
  allowGroupedProducts?: boolean;
  currencyFormat?: boolean;
  rangeFormat?: boolean;
}

export interface ComponentDefinition {
  id: string;
  key?: string; // The slug
  name: string;
  blockFamily?: string; // Text, Table, Container, etc.
  type: ComponentType;
  description?: string;
  isActive?: boolean;
  isBase?: boolean; // True if it's a structural default component
  
  // New visual assembly approach
  blocks?: ComponentBlock[];

  // Legacy properties
  fields?: FieldDef[];
  layout?: LayoutDef;
  validation?: ValidationDef;
  defaultConfig: any;
}

export interface Template {
  id: string;
  name: string;
  description?: string;
  sections: ComponentInstance[];
}

export interface Scheme {
  id: string;
  templateId: string;
  name: string;
  month?: number;
  year?: number;
  geographyScope?: string[];
  sections: ComponentInstance[];
  status: 'draft' | 'saved';
  createdAt: string;
  updatedAt: string;
}

export interface SchemeMasterBenefit {
  mode: 'overall' | 'date-wise';
  percentage?: number;
  periods?: number[];
}

export interface SchemeMasterRecord {
  id: string;
  schemeId: string;
  schemeName: string;
  schemeMonth?: number;
  schemeYear?: number;
  schemeDateLabel: string;
  scopeLabel: string;
  scopeIds: string[];
  categoryId: string;
  categoryName: string;
  subtype?: string;
  productIds: string[];
  productNames: string[];
  sectionId: string;
  sectionTitle: string;
  tableTitle?: string;
  benefit: SchemeMasterBenefit;
  applicability: string[];
}

export interface InBillRow {
  id: string;
  categoryId: string;
  productIds: string[]; // Merged products
  subtype?: string; // Interior, Exterior, etc.
  benefits: Record<string, string | number | Array<string | number>>; // e.g. { percentage: 13 } or { periods: [10, 8, 6] }
  applicability: string[]; // Geography IDs
}
