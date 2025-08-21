import React from 'react';
import { Card, CardBody, CardHeader, Chip } from '@heroui/react';
import { ProcessedCarPark } from '@/types/carpark';
import { formatDistance } from '@/utils/distance';

interface CarParkCardProps {
  carPark: ProcessedCarPark;
}

const CarParkCard: React.FC<CarParkCardProps> = ({ carPark }) => {
  const getAvailabilityColor = (vacantSpaces: number, totalSpaces: number) => {
    const availabilityRate = vacantSpaces / totalSpaces;
    if (availabilityRate > 0.3) return 'success';
    if (availabilityRate > 0.1) return 'warning';
    return 'danger';
  };

  const getOccupancyColor = (rate: number) => {
    if (rate < 70) return 'text-green-600';
    if (rate < 90) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <Card className="w-full shadow-md hover:shadow-lg transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex flex-col w-full">
          <div className="flex justify-between items-start">
            <h3 className="text-lg font-semibold text-gray-800 pr-2">
              {carPark.name}
            </h3>
            {carPark.distance !== undefined && (
              <Chip variant="flat" color="primary" size="sm">
                {formatDistance(carPark.distance)}
              </Chip>
            )}
          </div>
          <p className="text-sm text-gray-600 mt-1">
            {carPark.address}
          </p>
          {carPark.district && (
            <p className="text-xs text-gray-500">
              {carPark.district}
            </p>
          )}
        </div>
      </CardHeader>
      
      <CardBody className="pt-2">
        <div className="space-y-3">
          {/* Availability Status */}
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">空位狀況：</span>
            <div className="flex items-center gap-2">
              <Chip
                variant="flat"
                color={getAvailabilityColor(carPark.vacantSpaces, carPark.totalSpaces)}
                size="sm"
              >
                {carPark.vacantSpaces}/{carPark.totalSpaces} 個空位
              </Chip>
            </div>
          </div>

          {/* Occupancy Rate */}
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">使用率：</span>
            <span className={`text-sm font-medium ${getOccupancyColor(carPark.occupancyRate)}`}>
              {carPark.occupancyRate.toFixed(1)}%
            </span>
          </div>

          {/* Hourly Rate */}
          {carPark.hourlyRate && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">每小時收費：</span>
              <span className="text-sm font-medium text-blue-600">
                ${carPark.hourlyRate}
              </span>
            </div>
          )}

          {/* Hourly Charges Description */}
          {carPark.hourlyCharges && !carPark.hourlyRate && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">收費詳情：</span>
              <span className="text-sm text-gray-700 text-right max-w-[200px]">
                {carPark.hourlyCharges}
              </span>
            </div>
          )}

          {/* Contact Info */}
          {carPark.contactNo && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">聯絡電話：</span>
              <span className="text-sm text-gray-700">
                {carPark.contactNo}
              </span>
            </div>
          )}

          {/* Opening Hours */}
          {carPark.openingHours && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">開放時間：</span>
              <span className="text-sm text-gray-700 text-right max-w-[200px]">
                {carPark.openingHours}
              </span>
            </div>
          )}

          {/* Navigation Link */}
          <div className="pt-2 border-t border-gray-100">
            <a
              href={`https://maps.google.com/maps?q=${carPark.latitude},${carPark.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-500 hover:text-blue-700 hover:underline"
            >
              📍 在 Google 地圖中查看
            </a>
          </div>
        </div>
      </CardBody>
    </Card>
  );
};

export default CarParkCard;