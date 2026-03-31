import { bmkgService } from '../../src/api/bmkgService';
import { apiClient } from '../../src/api/apiClient';

// Mock apiClient
jest.mock('../../src/api/apiClient', () => ({
  apiClient: {
    get: jest.fn(),
  },
  unwrapApiData: (payload: any) => payload?.data ?? payload,
}));

describe('bmkgService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should get gempa terbaru with correct URL prefix and data structure', async () => {
    const mockResponse = {
      data: {
        Tanggal: '22 Mar 2024',
        Jam: '15:00:00 WIB',
        Magnitude: '6.0',
        Wilayah: 'Tuban',
      },
    };

    (apiClient.get as jest.Mock).mockResolvedValueOnce(mockResponse);

    const result = await bmkgService.getGempaTerbaru();

    // It should hit /bmkg/gempa/terbaru
    expect(apiClient.get).toHaveBeenCalledWith(
      '/bmkg/gempa/terbaru',
      undefined,
      { skipAuth: true },
    );

    // It should return the flat data object instead of response.data.Infogempa.gempa
    expect(result).toEqual({
      Tanggal: '22 Mar 2024',
      Jam: '15:00:00 WIB',
      DateTime: '',
      Coordinates: '',
      Lintang: '',
      Bujur: '',
      Magnitude: '6.0',
      Kedalaman: '-',
      Wilayah: 'Tuban',
      Potensi: undefined,
      Dirasakan: undefined,
      Shakemap: undefined,
    });
  });

  it('should fetch prakiraan cuaca with wilayah_id param', async () => {
    const mockResponse = {
      data: {
        lokasi: {
          adm1: '31',
          adm2: '31.71',
          adm3: '31.71.03',
          adm4: '31.71.03.1001',
          provinsi: 'DKI Jakarta',
          kotkab: 'Kota Adm. Jakarta Pusat',
          kecamatan: 'Kemayoran',
          desa: 'Kemayoran',
          lon: 106.84,
          lat: -6.16,
          timezone: 'Asia/Jakarta',
        },
        data: [
          {
            lokasi: {
              adm1: '31',
              adm2: '31.71',
              adm3: '31.71.03',
              adm4: '31.71.03.1001',
              provinsi: 'DKI Jakarta',
              kotkab: 'Kota Adm. Jakarta Pusat',
              kecamatan: 'Kemayoran',
              desa: 'Kemayoran',
              lon: 106.84,
              lat: -6.16,
              timezone: '+0700',
              type: 'adm4',
            },
            cuaca: [[{ datetime: '2026-03-31T15:00:00Z', t: 26 }]],
          },
        ],
      },
    };

    (apiClient.get as jest.Mock).mockResolvedValueOnce(mockResponse);

    const result = await bmkgService.getPrakiraanCuaca('11.08.01.2001');

    expect(apiClient.get).toHaveBeenCalledWith(
      '/bmkg/prakiraan-cuaca',
      { wilayah_id: '11.08.01.2001' },
      { skipAuth: true },
    );
    expect(result).toEqual({
      lokasi: {
        adm1: '31',
        adm2: '31.71',
        adm3: '31.71.03',
        adm4: '31.71.03.1001',
        provinsi: 'DKI Jakarta',
        kotkab: 'Kota Adm. Jakarta Pusat',
        kecamatan: 'Kemayoran',
        desa: 'Kemayoran',
        lon: 106.84,
        lat: -6.16,
        timezone: '+0700',
        type: 'adm4',
      },
      cuaca: [[{ datetime: '2026-03-31T15:00:00Z', t: 26 }]],
    });
  });

  it('should normalize numeric wilayah_id into ADM4 format', async () => {
    const mockResponse = {
      data: {
        lokasi: {
          provinsi: 'DKI Jakarta',
          kotkab: 'Kota Adm. Jakarta Pusat',
          kecamatan: 'Kemayoran',
          desa: 'Kemayoran',
          lon: 106.84,
          lat: -6.16,
          timezone: 'Asia/Jakarta',
        },
        data: [{ cuaca: [[]] }],
      },
    };

    (apiClient.get as jest.Mock).mockResolvedValueOnce(mockResponse);

    const result = await bmkgService.getPrakiraanCuaca('3171031001');

    expect(result.lokasi.adm4).toBe('31.71.03.1001');
  });
});
