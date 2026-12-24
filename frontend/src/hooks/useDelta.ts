import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/api';
import type { DeltaSummaryResponse, DeltaFullResponse } from '../types/delta.types';

export function useDeltaSummary(regionalSchemeId: string | null) {
  return useQuery<DeltaSummaryResponse>({
    queryKey: ['delta', 'summary', regionalSchemeId],
    queryFn: () =>
      apiClient
        .get(`/regional-schemes/${regionalSchemeId}/delta/summary`)
        .then(r => r.data),
    enabled: !!regionalSchemeId,
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
}

export function useDeltaFull(regionalSchemeId: string | null) {
  return useQuery<DeltaFullResponse>({
    queryKey: ['delta', 'full', regionalSchemeId],
    queryFn: () =>
      apiClient
        .get(`/regional-schemes/${regionalSchemeId}/delta/full`)
        .then(r => r.data),
    enabled: !!regionalSchemeId,
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
}

export function useMasterDeltaSummary(masterSchemeId: string | null) {
  return useQuery<DeltaSummaryResponse>({
    queryKey: ['delta', 'master-summary', masterSchemeId],
    queryFn: () =>
      apiClient
        .get(`/master-schemes/${masterSchemeId}/delta/summary`)
        .then(r => r.data),
    enabled: !!masterSchemeId,
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
}

export function useMasterDeltaFull(masterSchemeId: string | null) {
  return useQuery<DeltaFullResponse>({
    queryKey: ['delta', 'master-full', masterSchemeId],
    queryFn: () =>
      apiClient
        .get(`/master-schemes/${masterSchemeId}/delta/full`)
        .then(r => r.data),
    enabled: !!masterSchemeId,
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
}
