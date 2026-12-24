import { GeographyNode, Category, Product, Template, Scheme, ComponentDefinition, Subtype, SchemeMasterRecord } from '../../types';
import { IMasterDataRepository, ITemplateRepository, ISchemeRepository, IComponentDefinitionRepository } from '../interfaces';
import { SEED_COMPONENTS } from '../../data/mock/seedComponents';
import { GEOGRAPHY_DATA } from '../../data/mock/geography';
import { CATEGORIES_DATA, PRODUCTS_DATA, SUBTYPES_DATA } from '../../data/mock/products';
import { ALL_ZONE_TEMPLATE, MARCH_UP_CENTRAL_TEMPLATE } from '../../data/mock/seedTemplates';
import { MOCK_UP_SCHEME } from '../../data/mock/seedSchemes';

const GEO_KEY = 'acme_paints_geography';
const CAT_KEY = 'acme_paints_categories';
const SUB_KEY = 'acme_paints_subtypes';
const PROD_KEY = 'acme_paints_products';
const SCHEME_MASTER_KEY = 'acme_paints_scheme_master_records';
const TEMPLATES_KEY = 'acme_paints_templates';
const SCHEMES_KEY = 'acme_paints_schemes';

export class LocalMasterDataRepository implements IMasterDataRepository {
  async getGeography(): Promise<GeographyNode[]> {
    const data = localStorage.getItem(GEO_KEY);
    if (!data) {
      localStorage.setItem(GEO_KEY, JSON.stringify(GEOGRAPHY_DATA));
      return GEOGRAPHY_DATA;
    }
    return JSON.parse(data);
  }
  async saveGeography(geo: GeographyNode[]): Promise<void> {
    console.log('REPOSAVE: Geography, count:', geo.length);
    localStorage.setItem(GEO_KEY, JSON.stringify(geo));
  }
  async getCategories(): Promise<Category[]> {
    const data = localStorage.getItem(CAT_KEY);
    if (!data) {
      localStorage.setItem(CAT_KEY, JSON.stringify(CATEGORIES_DATA));
      return CATEGORIES_DATA;
    }
    return JSON.parse(data);
  }
  async saveCategories(categories: Category[]): Promise<void> {
    console.log('REPOSAVE: Categories, count:', categories.length);
    localStorage.setItem(CAT_KEY, JSON.stringify(categories));
  }
  async getSubtypes(): Promise<Subtype[]> {
    const data = localStorage.getItem(SUB_KEY);
    if (!data) {
      localStorage.setItem(SUB_KEY, JSON.stringify(SUBTYPES_DATA));
      return SUBTYPES_DATA;
    }
    return JSON.parse(data);
  }
  async saveSubtypes(subtypes: Subtype[]): Promise<void> {
    console.log('REPOSAVE: Subtypes, count:', subtypes.length);
    localStorage.setItem(SUB_KEY, JSON.stringify(subtypes));
  }
  async getProducts(): Promise<Product[]> {
    const data = localStorage.getItem(PROD_KEY);
    if (!data) {
      localStorage.setItem(PROD_KEY, JSON.stringify(PRODUCTS_DATA));
      return PRODUCTS_DATA;
    }
    return JSON.parse(data);
  }
  async saveProducts(products: Product[]): Promise<void> {
    console.log('REPOSAVE: Products, count:', products.length);
    localStorage.setItem(PROD_KEY, JSON.stringify(products));
  }
  async getProductsByCategory(categoryId: string): Promise<Product[]> {
    const products = await this.getProducts();
    return products.filter(p => p.categoryId === categoryId);
  }
  async getSchemeMasterRecords(): Promise<SchemeMasterRecord[]> {
    const data = localStorage.getItem(SCHEME_MASTER_KEY);
    return data ? JSON.parse(data) : [];
  }
  async saveSchemeMasterRecords(records: SchemeMasterRecord[]): Promise<void> {
    localStorage.setItem(SCHEME_MASTER_KEY, JSON.stringify(records));
  }
}

// Minimum number of sections the canonical seed template must have.
// Bump whenever MARCH_UP_CENTRAL_TEMPLATE gains new sections.
const TEMPLATE_MIN_SECTIONS = 10;

export class LocalTemplateRepository implements ITemplateRepository {
  private async getTemplates(): Promise<Template[]> {
    const data = localStorage.getItem(TEMPLATES_KEY);
    const parsed: Template[] = data ? JSON.parse(data) : [];

    const seedTpl = parsed.find(t => t.id === 'tpl-march-up-central');
    const needsReseed =
      parsed.length === 0 ||
      !seedTpl ||
      (seedTpl.sections?.length ?? 0) < TEMPLATE_MIN_SECTIONS;

    if (needsReseed) {
      // Preserve any user-created templates that are NOT the seed templates.
      const userTemplates = parsed.filter(
        t => t.id !== 'tpl-march-up-central' && t.id !== 'tpl-all-zone'
      );
      const seed = [MARCH_UP_CENTRAL_TEMPLATE, ALL_ZONE_TEMPLATE, ...userTemplates];
      localStorage.setItem(TEMPLATES_KEY, JSON.stringify(seed));
      return seed;
    }

    return parsed;
  }

  async getAll(): Promise<Template[]> {
    return this.getTemplates();
  }
  async getById(id: string): Promise<Template | null> {
    const templates = await this.getTemplates();
    return templates.find(t => t.id === id) || null;
  }
  async save(template: Template): Promise<void> {
    const templates = await this.getTemplates();
    const idx = templates.findIndex(t => t.id === template.id);
    if (idx >= 0) {
      templates[idx] = template;
    } else {
      templates.push(template);
    }
    localStorage.setItem(TEMPLATES_KEY, JSON.stringify(templates));
  }
  async clone(id: string, name?: string): Promise<Template> {
    const tpl = await this.getById(id);
    if (!tpl) throw new Error('Template not found');
    const newTpl = {
      ...JSON.parse(JSON.stringify(tpl)),
      id: `tpl-${Date.now()}`,
      name: name?.trim() || `${tpl.name} (Copy)`,
    };
    await this.save(newTpl);
    return newTpl;
  }
  async delete(id: string): Promise<void> {
    const templates = await this.getTemplates();
    const filtered = templates.filter(t => t.id !== id);
    localStorage.setItem(TEMPLATES_KEY, JSON.stringify(filtered));
  }
}

// Minimum number of sections the canonical seed scheme must have.
// Bump this number whenever new sections are added to MOCK_UP_SCHEME so that
// stale localStorage data is automatically replaced with the full version.
// v2: bumped to 23 to force reseed after fixing in-bill table row data format
//     (categoryId now uses slug IDs, productIds now use product IDs).
const SCHEME_MIN_SECTIONS = 23;

export class LocalSchemeRepository implements ISchemeRepository {
  private async getSchemes(): Promise<Scheme[]> {
    const data = localStorage.getItem(SCHEMES_KEY);
    const parsed: Scheme[] = data ? JSON.parse(data) : [];

    // Re-seed if empty OR if the canonical mock scheme exists but is outdated
    // (section count below the minimum — meaning old localStorage data).
    const mockScheme = parsed.find(s => s.id === MOCK_UP_SCHEME.id);
    const needsReseed =
      parsed.length === 0 ||
      !mockScheme ||
      (mockScheme.sections?.length ?? 0) < SCHEME_MIN_SECTIONS;

    if (needsReseed) {
      // Preserve any user-created schemes that are NOT the mock seed.
      const userSchemes = parsed.filter(s => s.id !== MOCK_UP_SCHEME.id);
      const seeded = [MOCK_UP_SCHEME, ...userSchemes];
      localStorage.setItem(SCHEMES_KEY, JSON.stringify(seeded));
      return seeded;
    }

    return parsed;
  }

  async getAll(): Promise<Scheme[]> {
    return this.getSchemes();
  }
  async getById(id: string): Promise<Scheme | null> {
    const schemes = await this.getSchemes();
    return schemes.find(s => s.id === id) || null;
  }
  async save(scheme: Scheme): Promise<void> {
    const schemes = await this.getSchemes();
    const idx = schemes.findIndex(s => s.id === scheme.id);
    const now = new Date().toISOString();
    scheme.updatedAt = now;
    if (idx >= 0) {
      schemes[idx] = scheme;
    } else {
      scheme.createdAt = now;
      schemes.push(scheme);
    }
    localStorage.setItem(SCHEMES_KEY, JSON.stringify(schemes));
  }
  async delete(id: string): Promise<void> {
    console.log('REPOSAVE: Deleting scheme', id);
    const schemes = await this.getSchemes();
    const filtered = schemes.filter(s => s.id !== id);
    localStorage.setItem(SCHEMES_KEY, JSON.stringify(filtered));
  }
}

const COMPONENTS_KEY = 'acme_paints_components';

export class LocalComponentDefinitionRepository implements IComponentDefinitionRepository {
  private async getDefinitions(): Promise<ComponentDefinition[]> {
    const data = localStorage.getItem(COMPONENTS_KEY);
    const parsed = data ? JSON.parse(data) : [];
    if (!data || parsed.length < 13) {
      localStorage.setItem(COMPONENTS_KEY, JSON.stringify(SEED_COMPONENTS));
      return SEED_COMPONENTS;
    }
    return parsed;
  }

  async getAll(): Promise<ComponentDefinition[]> {
    return this.getDefinitions();
  }

  async getById(id: string): Promise<ComponentDefinition | null> {
    const defs = await this.getDefinitions();
    return defs.find(d => d.id === id) || null;
  }

  async save(definition: ComponentDefinition): Promise<void> {
    const defs = await this.getDefinitions();
    const idx = defs.findIndex(d => d.id === definition.id);
    if (idx >= 0) {
      defs[idx] = definition;
    } else {
      defs.push(definition);
    }
    localStorage.setItem(COMPONENTS_KEY, JSON.stringify(defs));
  }

  async delete(id: string): Promise<void> {
    const defs = await this.getDefinitions();
    const filtered = defs.filter(d => d.id !== id && !d.isBase); // Don't delete base types
    localStorage.setItem(COMPONENTS_KEY, JSON.stringify(filtered));
  }
}
