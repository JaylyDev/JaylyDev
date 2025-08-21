export interface CarParkData {
  car_park_name: string;
  car_park_no: string;
  address_zh: string;
  address_en: string;
  district_zh: string;
  district_en: string;
  latitude: string | number;
  longitude: string | number;
  no_of_private_car_vacant: string | number;
  no_of_private_car_total: string | number;
  hourly_charges?: string;
  contact_no?: string;
  opening_hours?: string;
}

export interface ProcessedCarPark {
  id: string;
  name: string;
  address: string;
  district: string;
  latitude: number;
  longitude: number;
  vacantSpaces: number;
  totalSpaces: number;
  occupancyRate: number;
  hourlyRate?: number;
  hourlyCharges?: string;
  contactNo?: string;
  openingHours?: string;
  distance?: number;
}

export interface Location {
  latitude: number;
  longitude: number;
}

export interface GeolocationState {
  location: Location | null;
  loading: boolean;
  error: string | null;
}

export interface CarParksState {
  carParks: ProcessedCarPark[];
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}