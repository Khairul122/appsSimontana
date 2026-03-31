import { useQuery } from '@tanstack/react-query';
import { bmkgService } from '../api';

export const useBMKGSummary = () => {
  return useQuery({
    queryKey: ['bmkg-summary'],
    queryFn: () => bmkgService.getSummary(),
    refetchInterval: 300000, // 5 mins
  });
};

export const useGempaTerbaru = () => {
  return useQuery({
    queryKey: ['bmkg-gempa-terbaru'],
    queryFn: () => bmkgService.getGempaTerbaru(),
    refetchInterval: 60000, // 1 min
  });
};

export const useGempaTerkini = () => {
  return useQuery({
    queryKey: ['bmkg-gempa-terkini'],
    queryFn: () => bmkgService.getGempaTerkini(),
    refetchInterval: 300000,
  });
};

export const useGempaDirasakan = () => {
  return useQuery({
    queryKey: ['bmkg-gempa-dirasakan'],
    queryFn: () => bmkgService.getGempaDirasakan(),
    refetchInterval: 300000,
  });
};

export const usePeringatanDini = () => {
  return useQuery({
    queryKey: ['bmkg-peringatan-dini'],
    queryFn: () => bmkgService.getPeringatanDini(),
    refetchInterval: 300000,
  });
};

export const usePrakiraanCuaca = (wilayahId: string | null) => {
  return useQuery({
    queryKey: ['bmkg-prakiraan', wilayahId],
    queryFn: () => bmkgService.getPrakiraanCuaca(wilayahId!),
    enabled: !!wilayahId,
    refetchInterval: 60 * 60 * 1000, // 1 hour
  });
};
