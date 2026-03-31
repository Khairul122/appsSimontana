import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { laporanService } from '../api';
import { CreateLaporanRequest, LaporanAttachmentPayload } from '../types';

interface UseLaporansParams {
  status?: string;
  page?: number;
  perPage?: number;
  userId?: number;
}

export const useLaporanList = (
  page: number = 1,
  perPage: number = 10,
  userId?: number,
) => {
  return useQuery({
    queryKey: ['laporan-list', page, perPage, userId],
    queryFn: () => laporanService.getLaporans(page, perPage, userId),
    staleTime: 60000,
  });
};

export const useLaporans = ({
  status,
  page = 1,
  perPage = 10,
  userId,
}: UseLaporansParams = {}) => {
  return useQuery({
    queryKey: ['laporan-list', page, perPage, userId, status],
    queryFn: () => laporanService.getLaporans(page, perPage, userId, status),
    staleTime: 60000,
  });
};

export const useLaporanDetail = (id: number) => {
  return useQuery({
    queryKey: ['laporan-detail', id],
    queryFn: () => laporanService.getLaporanDetail(id),
    enabled: !!id,
  });
};

export const useLaporanRiwayat = (id: number) => {
  return useQuery({
    queryKey: ['laporan-riwayat', id],
    queryFn: () => laporanService.getRiwayat(id),
    enabled: !!id,
  });
};

export const useCreateLaporan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      data:
        | CreateLaporanRequest
        | {
            request: CreateLaporanRequest;
            photoUri?: string;
            attachments?: LaporanAttachmentPayload;
          },
    ) => {
      const payload = 'request' in data ? data.request : data;
      const photoUri = 'request' in data ? data.photoUri : undefined;
      const attachments = 'request' in data ? data.attachments : undefined;

      if (attachments) {
        return laporanService.createLaporanWithAttachments(
          payload,
          attachments,
        );
      }

      if (photoUri) {
        return laporanService.createLaporanWithPhoto(payload, photoUri);
      }

      return laporanService.createLaporan(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['laporan-list'] });
    },
  });
};

export const useUpdateLaporanStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: number;
      status: 'Draft' | 'Menunggu Verifikasi';
    }) => laporanService.updateLaporanStatus(id, status),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['laporan-list'] });
      queryClient.invalidateQueries({
        queryKey: ['laporan-detail', variables.id],
      });
    },
  });
};
