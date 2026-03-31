import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/apiClient';
import { API_ROUTES } from '../constants';
import { Provinsi, Kabupaten, Kecamatan, Desa } from '../types';

export const useProvinsi = () => {
  return useQuery({
    queryKey: ['wilayah-provinsi'],
    queryFn: async () => {
      const res = await apiClient.get<{ data: Provinsi[] }>(API_ROUTES.WILAYAH.PROVINSI, undefined, { skipAuth: true });
      return res.data;
    },
    staleTime: Infinity, // Provinces rarely change
  });
};

export const useKabupaten = (provinsiId: number | null) => {
  return useQuery({
    queryKey: ['wilayah-kabupaten', provinsiId],
    queryFn: async () => {
      const res = await apiClient.get<{ data: Kabupaten[] }>(API_ROUTES.WILAYAH.KABUPATEN(provinsiId!), undefined, { skipAuth: true });
      return res.data;
    },
    enabled: !!provinsiId,
    staleTime: Infinity,
  });
};

export const useKecamatan = (kabupatenId: number | null) => {
  return useQuery({
    queryKey: ['wilayah-kecamatan', kabupatenId],
    queryFn: async () => {
      const res = await apiClient.get<{ data: Kecamatan[] }>(API_ROUTES.WILAYAH.KECAMATAN(kabupatenId!), undefined, { skipAuth: true });
      return res.data;
    },
    enabled: !!kabupatenId,
    staleTime: Infinity,
  });
};

export const useDesa = (kecamatanId: number | null) => {
  return useQuery({
    queryKey: ['wilayah-desa', kecamatanId],
    queryFn: async () => {
      const res = await apiClient.get<{ data: Desa[] }>(API_ROUTES.WILAYAH.DESA(kecamatanId!), undefined, { skipAuth: true });
      return res.data;
    },
    enabled: !!kecamatanId,
    staleTime: Infinity,
  });
};
