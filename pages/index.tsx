import React, { useState, useMemo } from 'react';
import Head from 'next/head';
import { 
  Button, 
  Input, 
  Select, 
  SelectItem, 
  Spinner, 
  Card, 
  CardBody,
  Chip 
} from '@heroui/react';
import CarParkCard from '@/components/CarParkCard';
import LocationButton from '@/components/LocationButton';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useCarParks } from '@/hooks/useCarParks';

export default function Home() {
  const geolocation = useGeolocation();
  const carParks = useCarParks(geolocation.location);
  const [sortBy, setSortBy] = useState<string>('distance');
  const [maxDistance, setMaxDistance] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Filter and sort car parks
  const filteredAndSortedCarParks = useMemo(() => {
    let filtered = [...carParks.carParks];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(carPark =>
        carPark.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        carPark.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        carPark.district.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Distance filter
    if (maxDistance !== 'all' && geolocation.location) {
      const maxDist = parseFloat(maxDistance);
      filtered = filtered.filter(carPark => 
        carPark.distance !== undefined && carPark.distance <= maxDist
      );
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'distance':
          if (a.distance === undefined) return 1;
          if (b.distance === undefined) return -1;
          return a.distance - b.distance;
        
        case 'price':
          if (a.hourlyRate === undefined) return 1;
          if (b.hourlyRate === undefined) return -1;
          return a.hourlyRate - b.hourlyRate;
        
        case 'availability':
          return b.vacantSpaces - a.vacantSpaces;
        
        case 'name':
          return a.name.localeCompare(b.name);
        
        default:
          return 0;
      }
    });

    return filtered;
  }, [carParks.carParks, searchTerm, maxDistance, sortBy, geolocation.location]);

  // Get cheapest car park
  const cheapestCarPark = useMemo(() => {
    const carParksWithPrices = carParks.carParks.filter(cp => cp.hourlyRate !== undefined);
    if (carParksWithPrices.length === 0) return null;
    
    return carParksWithPrices.reduce((cheapest, current) => 
      (current.hourlyRate || 0) < (cheapest.hourlyRate || 0) ? current : cheapest
    );
  }, [carParks.carParks]);

  const sortOptions = [
    { key: 'distance', label: '按距離排序' },
    { key: 'price', label: '按價格排序（最便宜優先）' },
    { key: 'availability', label: '按空位數量排序' },
    { key: 'name', label: '按名稱排序' },
  ];

  const distanceOptions = [
    { key: 'all', label: '所有距離' },
    { key: '0.5', label: '500米內' },
    { key: '1', label: '1公里內' },
    { key: '2', label: '2公里內' },
    { key: '5', label: '5公里內' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>香港停車場搜尋器</title>
        <meta name="description" content="尋找香港最便宜和最近的停車場，提供即時空位資訊" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🅿️ 香港停車場搜尋器
          </h1>
          <p className="text-gray-600">
            尋找最近、最便宜的停車場，提供即時空位資訊
          </p>
        </div>

        {/* Location Section */}
        <Card className="mb-6">
          <CardBody className="text-center py-6">
            <h2 className="text-lg font-semibold mb-4">獲取您的位置</h2>
            <LocationButton
              geolocationState={geolocation}
              onRequestLocation={geolocation.requestLocation}
            />
          </CardBody>
        </Card>

        {/* Cheapest Car Park Highlight */}
        {cheapestCarPark && (
          <Card className="mb-6 bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
            <CardBody className="py-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-green-800">
                    💰 最便宜停車場
                  </h3>
                  <p className="text-green-700">
                    {cheapestCarPark.name} - ${cheapestCarPark.hourlyRate}/小時
                  </p>
                </div>
                <Chip variant="flat" color="success" size="lg">
                  ${cheapestCarPark.hourlyRate}
                </Chip>
              </div>
            </CardBody>
          </Card>
        )}

        {/* Search and Filter Controls */}
        <Card className="mb-6">
          <CardBody className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="搜尋停車場"
                placeholder="輸入停車場名稱或地址..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                isClearable
                onClear={() => setSearchTerm('')}
              />
              
              <Select
                label="排序方式"
                selectedKeys={[sortBy]}
                onSelectionChange={(keys) => setSortBy(Array.from(keys)[0] as string)}
              >
                {sortOptions.map((option) => (
                  <SelectItem key={option.key}>
                    {option.label}
                  </SelectItem>
                ))}
              </Select>

              <Select
                label="距離篩選"
                selectedKeys={[maxDistance]}
                onSelectionChange={(keys) => setMaxDistance(Array.from(keys)[0] as string)}
                isDisabled={!geolocation.location}
              >
                {distanceOptions.map((option) => (
                  <SelectItem key={option.key}>
                    {option.label}
                  </SelectItem>
                ))}
              </Select>
            </div>
          </CardBody>
        </Card>

        {/* Status Bar */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              找到 {filteredAndSortedCarParks.length} 個停車場
            </span>
            {carParks.lastUpdated && (
              <span className="text-xs text-gray-500">
                最後更新：{carParks.lastUpdated.toLocaleTimeString('zh-HK')}
              </span>
            )}
          </div>
          
          <Button
            size="sm"
            variant="flat"
            onClick={carParks.refetch}
            isLoading={carParks.loading}
          >
            重新整理
          </Button>
        </div>

        {/* Loading State */}
        {carParks.loading && (
          <div className="text-center py-8">
            <Spinner size="lg" />
            <p className="mt-4 text-gray-600">正在載入停車場資料...</p>
          </div>
        )}

        {/* Error State */}
        {carParks.error && (
          <Card className="mb-6">
            <CardBody className="text-center py-6">
              <p className="text-red-600 mb-4">⚠️ {carParks.error}</p>
              <Button
                color="danger"
                variant="flat"
                onClick={carParks.refetch}
              >
                重試
              </Button>
            </CardBody>
          </Card>
        )}

        {/* Car Parks List */}
        {!carParks.loading && filteredAndSortedCarParks.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAndSortedCarParks.map((carPark) => (
              <CarParkCard key={carPark.id} carPark={carPark} />
            ))}
          </div>
        )}

        {/* No Results */}
        {!carParks.loading && filteredAndSortedCarParks.length === 0 && carParks.carParks.length > 0 && (
          <Card className="text-center py-8">
            <CardBody>
              <p className="text-gray-600 mb-4">
                沒有找到符合條件的停車場
              </p>
              <Button
                variant="flat"
                onClick={() => {
                  setSearchTerm('');
                  setMaxDistance('all');
                }}
              >
                清除篩選條件
              </Button>
            </CardBody>
          </Card>
        )}

        {/* Footer */}
        <div className="text-center mt-12 pt-8 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            資料來源：香港特別行政區政府 - 資料一線通
          </p>
          <p className="text-xs text-gray-400 mt-2">
            資料每分鐘自動更新 | 僅供參考，實際空位狀況以現場為準
          </p>
        </div>
      </main>
    </div>
  );
}