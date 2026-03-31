import { laporanService } from '../../src/api/laporanService';
import { apiClient } from '../../src/api/apiClient';

// Mock apiClient and FormData
jest.mock('../../src/api/apiClient', () => ({
  apiClient: {
    post: jest.fn(),
    upload: jest.fn(),
  },
  unwrapApiData: (payload: any) => payload?.data ?? payload,
}));

// Mock global FormData for React Native
class MockFormData {
  data: Record<string, string | Blob> = {};
  append(key: string, value: string | Blob) {
    this.data[key] = value;
  }
}
(globalThis as any).FormData = MockFormData as any;

describe('laporanService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('createLaporanWithPhoto should map fields correctly to FormData', async () => {
    const mockRequest = {
      judul_laporan: 'Pohon Tumbang',
      deskripsi: 'Menutup jalan raya',
      id_kategori_bencana: 2,
      id_desa: 15,
      tingkat_keparahan: 'Tinggi',
    };

    const mockResponse = { data: { id: 1, ...mockRequest } };
    (apiClient.upload as jest.Mock).mockResolvedValueOnce({
      data: mockResponse.data,
    });

    const result = await laporanService.createLaporanWithPhoto(
      mockRequest,
      'file://path/to/photo.jpg',
    );

    expect(apiClient.upload).toHaveBeenCalledTimes(1);

    // Check that post was called with multipart/form-data headers
    const callArgs = (apiClient.upload as jest.Mock).mock.calls[0];
    expect(callArgs[0]).toBe('/laporans');
    expect(callArgs[1]).toBeInstanceOf(MockFormData);
    expect(callArgs[2]).toBeUndefined();

    // Check FormData contents
    const formData = callArgs[1] as MockFormData;
    expect(formData.data.judul_laporan).toBe('Pohon Tumbang');
    expect(formData.data.deskripsi).toBe('Menutup jalan raya');
    expect(formData.data.id_kategori_bencana).toBe('2');
    expect(formData.data.id_desa).toBe('15');
    expect(formData.data.tingkat_keparahan).toBe('Tinggi');
    expect(formData.data.foto_bukti_1).toBeDefined();

    expect(result).toMatchObject(mockResponse.data);
  });
});
