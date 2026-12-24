import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  GeographyNode, Category, Product, Template, Scheme, ComponentDefinition, Subtype, SchemeMasterRecord 
} from '../types';
import { 
  LocalMasterDataRepository, LocalTemplateRepository, LocalSchemeRepository, LocalComponentDefinitionRepository 
} from '../repositories/local';
import {
  ApiMasterDataRepository,
  ApiSchemeRepository,
  ApiTemplateRepository,
  ApiComponentDefinitionRepository,
} from '../repositories/api';
import { extractSchemeMasterRecords } from '../utils/schemeMaster';

interface AppContextValue {
  geography: GeographyNode[];
  categories: Category[];
  subtypes: Subtype[];
  products: Product[];
  templates: Template[];
  schemes: Scheme[];
  componentDefinitions: ComponentDefinition[];
  schemeMasterRecords: SchemeMasterRecord[];
  
  refreshMasters: () => Promise<void>;
  refreshTemplates: () => Promise<void>;
  refreshSchemes: () => Promise<void>;
  refreshComponents: () => Promise<void>;
  refreshSchemeMasterRecords: () => Promise<void>;
  
  saveGeography: (geo: GeographyNode[]) => Promise<void>;
  saveCategories: (categories: Category[]) => Promise<void>;
  saveSubtypes: (subtypes: Subtype[]) => Promise<void>;
  saveProducts: (products: Product[]) => Promise<void>;
  
  saveTemplate: (t: Template) => Promise<void>;
  saveScheme: (s: Scheme) => Promise<void>;
  deleteScheme: (id: string) => Promise<void>;
  cloneTemplate: (id: string, name?: string) => Promise<Template>;
  deleteTemplate: (id: string) => Promise<void>;
  
  saveComponentDefinition: (c: ComponentDefinition) => Promise<void>;
  deleteComponentDefinition: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const USE_API = import.meta.env.VITE_USE_API === 'true';

const masterRepo = USE_API
  ? new ApiMasterDataRepository()
  : new LocalMasterDataRepository();

const schemeRepo = USE_API
  ? new ApiSchemeRepository()
  : new LocalSchemeRepository();

const templateRepo = USE_API
  ? new ApiTemplateRepository()
  : new LocalTemplateRepository();

const componentRepo = USE_API
  ? new ApiComponentDefinitionRepository()
  : new LocalComponentDefinitionRepository();

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [geography, setGeography] = useState<GeographyNode[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subtypes, setSubtypes] = useState<Subtype[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [componentDefinitions, setComponentDefinitions] = useState<ComponentDefinition[]>([]);
  const [schemeMasterRecords, setSchemeMasterRecords] = useState<SchemeMasterRecord[]>([]);

  const refreshMasters = useCallback(async () => {
    const geo = await masterRepo.getGeography();
    const cat = await masterRepo.getCategories();
    const sub = await masterRepo.getSubtypes();
    const prod = await masterRepo.getProducts();
    setGeography(geo);
    setCategories(cat);
    setSubtypes(sub);
    setProducts(prod);
  }, []);

  const refreshTemplates = useCallback(async () => {
    const tpls = await templateRepo.getAll();
    setTemplates(tpls);
  }, []);

  const refreshSchemes = useCallback(async () => {
    const schs = await schemeRepo.getAll();
    setSchemes(schs);
  }, []);

  const refreshComponents = useCallback(async () => {
    const comps = await componentRepo.getAll();
    setComponentDefinitions(comps);
  }, []);

  const refreshSchemeMasterRecords = useCallback(async () => {
    const currentSchemes = await schemeRepo.getAll();
    const extracted = extractSchemeMasterRecords(currentSchemes, geography, categories, products);
    setSchemeMasterRecords(extracted);
    await masterRepo.saveSchemeMasterRecords(extracted);
  }, [categories, geography, products]);

  useEffect(() => {
    refreshMasters();
    refreshTemplates();
    refreshSchemes();
    refreshComponents();
  }, [refreshMasters, refreshTemplates, refreshSchemes, refreshComponents]);

  useEffect(() => {
    refreshSchemeMasterRecords();
  }, [refreshSchemeMasterRecords]);

  const saveGeography = async (geo: GeographyNode[]) => {
    await masterRepo.saveGeography(geo);
    await refreshMasters();
  };

  const saveCategories = async (categories: Category[]) => {
    await masterRepo.saveCategories(categories);
    await refreshMasters();
  };

  const saveSubtypes = async (subtypes: Subtype[]) => {
    await masterRepo.saveSubtypes(subtypes);
    await refreshMasters();
  };

  const saveProducts = async (products: Product[]) => {
    await masterRepo.saveProducts(products);
    await refreshMasters();
  };

  const saveTemplate = async (t: Template) => {
    await templateRepo.save(t);
    await refreshTemplates();
  };

  const saveScheme = async (s: Scheme) => {
    await schemeRepo.save(s);
    await refreshSchemes();
    await refreshSchemeMasterRecords();
  };

  const deleteScheme = async (id: string) => {
    await schemeRepo.delete(id);
    await refreshSchemes();
  };

  const cloneTemplate = async (id: string, name?: string) => {
    const newTpl = await templateRepo.clone(id, name);
    await refreshTemplates();
    return newTpl;
  };

  const deleteTemplate = async (id: string) => {
    await templateRepo.delete(id);
    await refreshTemplates();
  };

  const saveComponentDefinition = async (c: ComponentDefinition) => {
    await componentRepo.save(c);
    await refreshComponents();
  };

  const deleteComponentDefinition = async (id: string) => {
    await componentRepo.delete(id);
    await refreshComponents();
  };

  return (
    <AppContext.Provider value={{
      geography, categories, subtypes, products, templates, schemes, componentDefinitions, schemeMasterRecords,
      refreshMasters, refreshTemplates, refreshSchemes, refreshComponents, refreshSchemeMasterRecords,
      saveGeography, saveCategories, saveSubtypes, saveProducts,
      saveTemplate, saveScheme, deleteScheme, cloneTemplate, deleteTemplate,
      saveComponentDefinition, deleteComponentDefinition
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
