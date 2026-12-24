import { InBillRow } from '../types';

export class InBillService {
  static mergeRows(rows: InBillRow[]): InBillRow[] {
    const merged: InBillRow[] = [];
    
    rows.forEach(row => {
      const existing = merged.find(m => 
        m.categoryId === row.categoryId &&
        m.subtype === row.subtype &&
        JSON.stringify(m.benefits) === JSON.stringify(row.benefits) &&
        JSON.stringify(m.applicability.sort()) === JSON.stringify(row.applicability.sort())
      );

      if (existing) {
        // Merge product list
        const uniqueProducts = new Set([...existing.productIds, ...row.productIds]);
        existing.productIds = Array.from(uniqueProducts);
      } else {
        merged.push({ ...row });
      }
    });

    return merged;
  }

  static addProductToRow(rows: InBillRow[], categoryId: string, productIds: string[], subtype: string, benefits: any, applicability: string[]): InBillRow[] {
    const newRow: InBillRow = {
      id: `row-${Date.now()}`,
      categoryId,
      productIds,
      subtype,
      benefits,
      applicability
    };
    
    return this.mergeRows([...rows, newRow]);
  }
}
