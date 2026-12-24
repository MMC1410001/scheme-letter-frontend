/*
 * Current state:
 * - The frontend is a React + TypeScript + Vite app that stores master data,
 *   templates, schemes, and component definitions through repository interfaces.
 * - Local repositories use localStorage and seed mock data for fallback behavior.
 * - AppContext owns global state and feeds Builder, SchemeLetter, admin pages,
 *   templates, and scheme editor flows.
 * - Builder.tsx and SchemeLetter.tsx are working consumers of AppContext data.
 *
 * Changes in this work:
 * - Add API-backed repository implementations matching the existing interfaces.
 * - Map backend product master, region, and master scheme payloads into existing
 *   frontend types without changing the AppContext contract.
 * - Store templates and schemes in the backend while preserving local fallbacks
 *   for seed/demo data when an API call cannot complete.
 *
 * Not touched:
 * - Builder internals, PDF preview rendering, block components, routes, and
 *   existing type definitions remain unchanged.
 * - Local repositories remain available as the reversible fallback when
 *   VITE_USE_API is not enabled.
 */
import { apiClient } from '../../lib/api';
import {
  Category,
  ComponentDefinition,
  GeographyNode,
  GeographyType,
  Product,
  Scheme,
  SchemeMasterRecord,
  Subtype,
  Template,
} from '../../types';
import {
  IComponentDefinitionRepository,
  IMasterDataRepository,
  ISchemeRepository,
  ITemplateRepository,
} from '../interfaces';
import {
  LocalComponentDefinitionRepository,
  LocalSchemeRepository,
  LocalTemplateRepository,
} from '../local';
import { withUniqueSectionUiKeys } from '../../utils/sectionKeys';

// Fixed UUID for the ALL sentinel region — must match the DB seed
export const ALL_REGION_ID = '00000000-0000-0000-0000-000000000001';

export class ApiMasterDataRepository implements IMasterDataRepository {
  async getCategories(): Promise<Category[]> {
    try {
      const { data } = await apiClient.get('/product-master/categories');
      return data.map((c: any) => ({ id: c.id, name: c.name }));
    } catch (error) {
      console.warn('API categories failed, returning empty list:', error);
      return [];
    }
  }

  async getProductsByCategory(categoryId: string): Promise<Product[]> {
    try {
      const { data } = await apiClient.get(`/product-master/categories/${categoryId}/products`);
      return data.map((p: any) => ({
        id: p.id,
        productCode: p.id.slice(0, 6).toUpperCase(),
        description: p.name,
        categoryId: p.category_id,
        active: p.active,
      }));
    } catch (error) {
      console.warn(`API products failed for category ${categoryId}, returning empty list:`, error);
      return [];
    }
  }

  async getProducts(): Promise<Product[]> {
    const categories = await this.getCategories();
    const allProducts = await Promise.all(
      categories.map((category) => this.getProductsByCategory(category.id))
    );
    return allProducts.flat();
  }

  async getSubtypes(): Promise<Subtype[]> {
    try {
      const { data } = await apiClient.get('/product-master/types');
      return data.map((t: any) => ({ id: t.id, name: t.name }));
    } catch (error) {
      console.warn('API product types failed, returning empty list:', error);
      return [];
    }
  }

  async getGeography(): Promise<GeographyNode[]> {
    try {
      const { data } = await apiClient.get('/product-master/regions');
      const nodeMap = new Map<string, GeographyNode>();

      // First pass: create all nodes
      data.forEach((r: any) => {
        nodeMap.set(r.id, {
          id: r.id,
          code: r.code,
          name: r.name,
          type: r.level as GeographyType,
          parentId: r.parent_id ?? undefined,
          children: [],
        });
      });

      // Second pass: wire children to parents
      const roots: GeographyNode[] = [];
      nodeMap.forEach((node) => {
        if (node.parentId && nodeMap.has(node.parentId)) {
          nodeMap.get(node.parentId)!.children!.push(node);
        } else {
          roots.push(node);
        }
      });

      // Sort zones and regions alphabetically
      const sortChildren = (node: GeographyNode) => {
        node.children?.sort((a, b) => a.name.localeCompare(b.name));
        node.children?.forEach(sortChildren);
      };
      roots.sort((a, b) => a.name.localeCompare(b.name));
      roots.forEach(sortChildren);

      const result: GeographyNode[] = [{
        id: 'all-zone',
        name: 'All Zone',
        type: 'zone' as GeographyType,
        children: roots,
      }];

      console.log('[Geography] loaded zones:', roots.length, roots.map(z => z.name));
      return result;
    } catch (error) {
      console.warn('API regions failed, returning empty geography:', error);
      return [];
    }
  }

  async saveCategories(_categories: Category[]): Promise<void> {}
  async saveProducts(_products: Product[]): Promise<void> {}
  async saveGeography(_geo: GeographyNode[]): Promise<void> {}
  async saveSubtypes(_subtypes: Subtype[]): Promise<void> {}
  async getSchemeMasterRecords(): Promise<SchemeMasterRecord[]> { return []; }
  async saveSchemeMasterRecords(_records: SchemeMasterRecord[]): Promise<void> {}
}

export class ApiSchemeRepository implements ISchemeRepository {
  private readonly fallbackRepo = new LocalSchemeRepository();

  async getAll(): Promise<Scheme[]> {
    try {
      const { data } = await apiClient.get('/master-schemes');
      const mapped = data.map(mapMasterSchemeToScheme);
      return mapped;
    } catch (error) {
      console.warn('API master scheme list failed, using local fallback:', error);
      return this.fallbackRepo.getAll();
    }
  }

  async getById(id: string): Promise<Scheme | null> {
    try {
      const { data } = await apiClient.get(`/master-schemes/${id}`);
      return mapMasterSchemeToScheme(data);
    } catch (error) {
      console.warn(`API master scheme ${id} failed, using local fallback:`, error);
      return this.fallbackRepo.getById(id);
    }
  }

  async save(scheme: Scheme): Promise<void> {
    try {
      if (scheme.id.startsWith('sch-')) {
        const cycleMonth = `${scheme.year ?? new Date().getFullYear()}-${String(scheme.month ?? new Date().getMonth() + 1).padStart(2, '0')}`;
        await apiClient.post('/master-schemes', {
          cycleMonth,
          createdBy: 'current-user',
          name: scheme.name,
          templateId: scheme.templateId || undefined,
          geographyScope: scheme.geographyScope ?? [],
          blocks: scheme.sections,
        });
        return;
      }

      await apiClient.patch(`/master-schemes/${scheme.id}/frontend-blocks`, {
        name: scheme.name,
        templateId: scheme.templateId || undefined,
        geographyScope: scheme.geographyScope ?? [],
        blocks: scheme.sections,
      });
    } catch (error) {
      console.warn('API scheme save failed, continuing with local fallback:', error);
      await this.fallbackRepo.save(scheme);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await apiClient.delete(`/master-schemes/${id}`);
    } catch (error) {
      console.warn('API scheme delete failed, using local fallback:', error);
      await this.fallbackRepo.delete(id);
    }
  }
}

function mapMasterSchemeToScheme(ms: any): Scheme {
  const frontendSections = (ms.blocks || [])
    .map((block: any, index: number) => {
      const section = block?.config?.frontendSection || (
        block?.id && block?.type && block?.config ? block : null
      );

      if (!section) {
        return {
          id: block.blockId || block.id || `section-${index}`,
          type: 'note',
          title: block.title,
          order: index,
          config: { prefix: '', content: block.title || '' },
        };
      }

      return {
        ...section,
        sourceBlockId: block.blockId || section.sourceBlockId,
        order: section.order ?? index,
        config: {
          ...(section.config || {}),
          blocks: Array.isArray(section.config?.blocks) ? section.config.blocks : [],
        },
      };
    })
    .sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0));

  return {
    id: ms.id,
    templateId: ms.template_id && ms.template_id !== ms.id ? ms.template_id : '',
    name: ms.display_name || ms.letter_number,
    month: parseInt(ms.cycle_month.split('-')[1], 10),
    year: parseInt(ms.cycle_month.split('-')[0], 10),
    geographyScope: ms.geography_scope || [],
    sections: withUniqueSectionUiKeys(frontendSections),
    status: ms.status === 'published' ? 'saved' : 'draft',
    createdAt: ms.created_at,
    updatedAt: ms.updated_at,
  };
}

export class ApiTemplateRepository implements ITemplateRepository {
  private readonly fallbackRepo = new LocalTemplateRepository();

  async getAll(): Promise<Template[]> {
    try {
      const { data } = await apiClient.get('/letter-templates');
      const templates = data.map(mapLetterTemplateToTemplate);
      if (templates.length > 0) return templates;
      return this.fallbackRepo.getAll();
    } catch (error) {
      console.warn('API letter templates failed, using local fallback:', error);
      return this.fallbackRepo.getAll();
    }
  }

  async getById(id: string): Promise<Template | null> {
    try {
      const { data } = await apiClient.get(`/letter-templates/${id}`);
      return mapLetterTemplateToTemplate(data);
    } catch (error) {
      console.warn(`API letter template ${id} failed, using local fallback:`, error);
      return this.fallbackRepo.getById(id);
    }
  }

  async save(template: Template): Promise<void> {
    try {
      const payload = {
        id: template.id,
        name: template.name,
        description: template.description,
        sections: template.sections,
        createdBy: 'current-user',
      };

      await apiClient.post('/letter-templates', payload);
    } catch (error) {
      console.warn('API letter template save failed, using local fallback:', error);
      await this.fallbackRepo.save(template);
    }
  }

  async clone(id: string, name?: string): Promise<Template> {
    try {
      const { data } = await apiClient.post(`/letter-templates/${id}/clone`, {
        name,
        createdBy: 'current-user',
      });
      return mapLetterTemplateToTemplate(data);
    } catch (error) {
      const localTemplate = await this.fallbackRepo.getById(id);
      if (localTemplate) {
        try {
          const { data } = await apiClient.post('/letter-templates', {
            id: `tpl-${Date.now()}`,
            name: name?.trim() || `${localTemplate.name} (Copy)`,
            description: localTemplate.description,
            sections: localTemplate.sections,
            createdBy: 'current-user',
          });
          return mapLetterTemplateToTemplate(data);
        } catch (saveError) {
          console.warn('API letter template clone from local seed failed, using local fallback:', saveError);
        }
      }

      console.warn('API letter template clone failed, using local fallback:', error);
      return this.fallbackRepo.clone(id, name);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await apiClient.delete(`/letter-templates/${id}`);
    } catch (error) {
      console.warn('API letter template delete failed, using local fallback:', error);
      await this.fallbackRepo.delete(id);
    }
  }
}

function mapLetterTemplateToTemplate(template: any): Template {
  return {
    id: template.id,
    name: template.name,
    description: template.description ?? undefined,
    sections: template.sections || [],
  };
}

export class ApiComponentDefinitionRepository extends LocalComponentDefinitionRepository implements IComponentDefinitionRepository {
  async getAll(): Promise<ComponentDefinition[]> {
    return super.getAll();
  }
}
