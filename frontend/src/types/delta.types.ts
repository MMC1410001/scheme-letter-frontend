export interface FieldChange {
  field: string;
  from: string;
  to: string;
}

export interface DeltaItem {
  kind: 'added' | 'removed' | 'modified' | 'new';
  label: string;
  scope: string[];
  fields?: FieldChange[];
  sectionTitle: string;
  changedBy: string;
  changedAt: string;
  changeSource: 'regional' | 'master_propagated';
  isUnsaved?: boolean;
}

export interface DeltaSummaryResponse {
  items: DeltaItem[];
  totalChanges: number;
  lastComputedAt: string;
  snapshotFrozenAt: string;
}

export interface DeltaFullResponse {
  sections: Array<{
    blockId: string;
    blockTitle: string;
    changes: DeltaItem[];
    totalChanges: number;
  }>;
  meta: {
    totalChanges: number;
    lastComputedAt: string;
    snapshotFrozenAt: string;
    cycleMonth: string;
    letterNumber: string;
    regionCode?: string;
  };
}
