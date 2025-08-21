import { useState, useEffect, useCallback, useRef } from 'react';
import { CarParksState, ProcessedCarPark, Location } from '@/types/carpark';
import { calculateDistance } from '@/utils/distance';

export function useCarParks(userLocation: Location | null) {
  const [state, setState] = useState<CarParksState>({
    carParks: [],
    loading: true,
    error: null,
    lastUpdated: null,
  });
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchCarParks = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      const response = await fetch('/api/carparks');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: ProcessedCarPark[] = await response.json();
      
      // Calculate distances if user location is available
      let carParksWithDistance = data;
      if (userLocation) {
        carParksWithDistance = data.map(carPark => ({
          ...carPark,
          distance: calculateDistance(userLocation, {
            latitude: carPark.latitude,
            longitude: carPark.longitude,
          }),
        }));
      }
      
      setState({
        carParks: carParksWithDistance,
        loading: false,
        error: null,
        lastUpdated: new Date(),
      });
    } catch (error) {
      console.error('Error fetching car parks:', error);
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : '獲取停車場資料時發生錯誤',
      }));
    }
  }, [userLocation]);

  // Initial fetch and setup auto-refresh
  useEffect(() => {
    fetchCarParks();
    
    // Set up auto-refresh every 60 seconds
    intervalRef.current = setInterval(fetchCarParks, 60000);
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchCarParks]);

  // Update distances when user location changes
  useEffect(() => {
    if (userLocation && state.carParks.length > 0) {
      setState(prev => ({
        ...prev,
        carParks: prev.carParks.map(carPark => ({
          ...carPark,
          distance: calculateDistance(userLocation, {
            latitude: carPark.latitude,
            longitude: carPark.longitude,
          }),
        })),
      }));
    }
  }, [userLocation, state.carParks.length]);

  const sortBy = useCallback((type: 'distance' | 'price' | 'availability') => {
    setState(prev => ({
      ...prev,
      carParks: [...prev.carParks].sort((a, b) => {
        switch (type) {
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
          
          default:
            return 0;
        }
      }),
    }));
  }, []);

  const filterByDistance = useCallback((maxDistance: number) => {
    if (!userLocation) return state.carParks;
    
    return state.carParks.filter(carPark => 
      carPark.distance !== undefined && carPark.distance <= maxDistance
    );
  }, [userLocation, state.carParks]);

  return {
    ...state,
    refetch: fetchCarParks,
    sortBy,
    filterByDistance,
  };
}