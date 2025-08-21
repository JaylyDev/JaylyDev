import React from 'react';
import { Button } from '@heroui/react';
import { GeolocationState } from '@/types/carpark';

interface LocationButtonProps {
  geolocationState: GeolocationState;
  onRequestLocation: () => void;
}

const LocationButton: React.FC<LocationButtonProps> = ({
  geolocationState,
  onRequestLocation,
}) => {
  const getButtonText = () => {
    if (geolocationState.loading) {
      return '正在獲取位置...';
    }
    if (geolocationState.location) {
      return '位置已獲取';
    }
    return '獲取我的位置';
  };

  const getButtonColor = () => {
    if (geolocationState.location) {
      return 'success' as const;
    }
    if (geolocationState.error) {
      return 'danger' as const;
    }
    return 'primary' as const;
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        color={getButtonColor()}
        isLoading={geolocationState.loading}
        onClick={onRequestLocation}
        disabled={geolocationState.loading}
        className="min-w-[160px]"
      >
        {getButtonText()}
      </Button>
      
      {geolocationState.error && (
        <p className="text-sm text-red-500 text-center max-w-xs">
          {geolocationState.error}
        </p>
      )}
      
      {geolocationState.location && (
        <p className="text-sm text-green-600 text-center">
          ✓ 已成功獲取您的位置
        </p>
      )}
    </div>
  );
};

export default LocationButton;