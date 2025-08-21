import { NextApiRequest, NextApiResponse } from 'next';
import { ProcessedCarPark } from '@/types/carpark';
import { extractHourlyRate } from '@/utils/distance';

// Mock data for demonstration purposes - in production, this would fetch from the actual HK government API
const mockCarParkData: ProcessedCarPark[] = [
  {
    id: 'cp001',
    name: '海港城停車場',
    address: '廣東道3-27號海港城',
    district: '尖沙咀',
    latitude: 22.2971,
    longitude: 114.1688,
    vacantSpaces: 45,
    totalSpaces: 200,
    occupancyRate: 77.5,
    hourlyRate: 25,
    hourlyCharges: '每小時 $25',
    contactNo: '2118-8666',
    openingHours: '24小時開放',
  },
  {
    id: 'cp002',
    name: '國際金融中心停車場',
    address: '中環金融街8號',
    district: '中環',
    latitude: 22.2848,
    longitude: 114.1580,
    vacantSpaces: 12,
    totalSpaces: 150,
    occupancyRate: 92.0,
    hourlyRate: 35,
    hourlyCharges: '每小時 $35',
    contactNo: '2295-3308',
    openingHours: '24小時開放',
  },
  {
    id: 'cp003',
    name: '時代廣場停車場',
    address: '勿地臣街1號時代廣場',
    district: '銅鑼灣',
    latitude: 22.2789,
    longitude: 114.1830,
    vacantSpaces: 67,
    totalSpaces: 300,
    occupancyRate: 77.7,
    hourlyRate: 30,
    hourlyCharges: '每小時 $30',
    contactNo: '2506-0668',
    openingHours: '06:00-02:00',
  },
  {
    id: 'cp004',
    name: '太古廣場停車場',
    address: '金鐘道88號太古廣場',
    district: '金鐘',
    latitude: 22.2765,
    longitude: 114.1652,
    vacantSpaces: 89,
    totalSpaces: 250,
    occupancyRate: 64.4,
    hourlyRate: 20,
    hourlyCharges: '每小時 $20',
    contactNo: '2844-0988',
    openingHours: '24小時開放',
  },
  {
    id: 'cp005',
    name: '朗豪坊停車場',
    address: '旺角亞皆老街8號朗豪坊',
    district: '旺角',
    latitude: 22.3193,
    longitude: 114.1694,
    vacantSpaces: 23,
    totalSpaces: 180,
    occupancyRate: 87.2,
    hourlyRate: 18,
    hourlyCharges: '每小時 $18',
    contactNo: '3514-0000',
    openingHours: '24小時開放',
  },
  {
    id: 'cp006',
    name: 'apm停車場',
    address: '觀塘道418號apm',
    district: '觀塘',
    latitude: 22.3226,
    longitude: 114.2267,
    vacantSpaces: 156,
    totalSpaces: 400,
    occupancyRate: 61.0,
    hourlyRate: 15,
    hourlyCharges: '每小時 $15',
    contactNo: '2509-4165',
    openingHours: '24小時開放',
  },
  {
    id: 'cp007',
    name: '沙田新城市廣場停車場',
    address: '沙田正街18號新城市廣場',
    district: '沙田',
    latitude: 22.3818,
    longitude: 114.1881,
    vacantSpaces: 78,
    totalSpaces: 350,
    occupancyRate: 77.7,
    hourlyRate: 12,
    hourlyCharges: '每小時 $12',
    contactNo: '2684-9831',
    openingHours: '24小時開放',
  },
  {
    id: 'cp008',
    name: '荃灣廣場停車場',
    address: '荃灣大壩街4-30號荃灣廣場',
    district: '荃灣',
    latitude: 22.3747,
    longitude: 114.1161,
    vacantSpaces: 34,
    totalSpaces: 280,
    occupancyRate: 87.9,
    hourlyRate: 14,
    hourlyCharges: '每小時 $14',
    contactNo: '2940-7222',
    openingHours: '24小時開放',
  },
  {
    id: 'cp009',
    name: '屯門市廣場停車場',
    address: '屯門鄉事會路83號屯門市廣場',
    district: '屯門',
    latitude: 22.3952,
    longitude: 113.9737,
    vacantSpaces: 234,
    totalSpaces: 500,
    occupancyRate: 53.2,
    hourlyRate: 10,
    hourlyCharges: '每小時 $10',
    contactNo: '2441-0668',
    openingHours: '24小時開放',
  },
  {
    id: 'cp010',
    name: '將軍澳廣場停車場',
    address: '將軍澳毓雅里11號將軍澳廣場',
    district: '將軍澳',
    latitude: 22.3057,
    longitude: 114.2633,
    vacantSpaces: 91,
    totalSpaces: 320,
    occupancyRate: 71.6,
    hourlyRate: 16,
    hourlyCharges: '每小時 $16',
    contactNo: '2623-8234',
    openingHours: '24小時開放',
  },
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ProcessedCarPark[] | { error: string }>
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    console.log('Providing mock car park data for demonstration...');
    
    // Simulate some variation in vacancy numbers to make it feel more real-time
    const processedCarParks: ProcessedCarPark[] = mockCarParkData.map(carPark => {
      // Add some random variation to vacant spaces (±10)
      const variation = Math.floor(Math.random() * 21) - 10; // -10 to +10
      const newVacantSpaces = Math.max(0, Math.min(carPark.totalSpaces, carPark.vacantSpaces + variation));
      const newOccupancyRate = carPark.totalSpaces > 0 ? 
        ((carPark.totalSpaces - newVacantSpaces) / carPark.totalSpaces) * 100 : 0;

      return {
        ...carPark,
        vacantSpaces: newVacantSpaces,
        occupancyRate: Math.round(newOccupancyRate * 100) / 100,
      };
    });

    console.log(`Successfully processed ${processedCarParks.length} car parks`);

    // Set cache headers
    res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
    
    return res.status(200).json(processedCarParks);
  } catch (error) {
    console.error('Error providing car park data:', error);
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Failed to fetch car park data' 
    });
  }
}