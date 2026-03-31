import { useQuery } from '@tanstack/react-query';
import { kategoriBencanaService } from '../api';

export const useKategoriBencana = () => {
  return useQuery({
    queryKey: ['kategori-bencana-list'],
    queryFn: () => kategoriBencanaService.getKategoriBencana(),
    staleTime: 5 * 60 * 1000,
  });
};
