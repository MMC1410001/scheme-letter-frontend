import { 
  GeographyNode, Category, Product, Template, Scheme, ComponentDefinition, Subtype, SchemeMasterRecord
} from '../types';

export interface IMasterDataRepository {
  getGeography(): Promise<GeographyNode[]>;
  getCategories(): Promise<Category[]>;
  getSubtypes(): Promise<Subtype[]>;
  getProducts(): Promise<Product[]>;
  getProductsByCategory(categoryId: string): Promise<Product[]>;
  
  saveGeography(geo: GeographyNode[]): Promise<void>;
  saveCategories(categories: Category[]): Promise<void>;
  saveSubtypes(subtypes: Subtype[]): Promise<void>;
  saveProducts(products: Product[]): Promise<void>;
  getSchemeMasterRecords(): Promise<SchemeMasterRecord[]>;
  saveSchemeMasterRecords(records: SchemeMasterRecord[]): Promise<void>;
}

export interface ITemplateRepository {
  getAll(): Promise<Template[]>;
  getById(id: string): Promise<Template | null>;
  save(template: Template): Promise<void>;
  clone(id: string, name?: string): Promise<Template>;
}

export interface ISchemeRepository {
  getAll(): Promise<Scheme[]>;
  getById(id: string): Promise<Scheme | null>;
  save(scheme: Scheme): Promise<void>;
  delete(id: string): Promise<void>;
}

export interface IComponentDefinitionRepository {
  getAll(): Promise<ComponentDefinition[]>;
  getById(id: string): Promise<ComponentDefinition | null>;
  save(definition: ComponentDefinition): Promise<void>;
  delete(id: string): Promise<void>;
}
