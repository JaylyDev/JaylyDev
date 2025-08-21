import { Location } from '@/types/carpark';

/**
 * Calculate distance between two points using Haversine formula
 * @param point1 First location coordinates
 * @param point2 Second location coordinates
 * @returns Distance in kilometers
 */
export function calculateDistance(point1: Location, point2: Location): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadians(point2.latitude - point1.latitude);
  const dLng = toRadians(point2.longitude - point1.longitude);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(point1.latitude)) * 
    Math.cos(toRadians(point2.latitude)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance * 100) / 100; // Round to 2 decimal places
}

/**
 * Convert degrees to radians
 */
function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Format distance for display
 */
export function formatDistance(distance: number): string {
  if (distance < 1) {
    return `${Math.round(distance * 1000)}米`;
  }
  return `${distance.toFixed(1)}公里`;
}

/**
 * Extract hourly rate from charges string
 */
export function extractHourlyRate(charges: string): number | null {
  if (!charges) return null;
  
  // Try to extract number followed by dollar sign or hour indication
  const patterns = [
    /\$(\d+(?:\.\d+)?)/,  // $XX or $XX.XX
    /(\d+(?:\.\d+)?)\s*元/,  // XX元 or XX.X元
    /每小時\s*\$?(\d+(?:\.\d+)?)/,  // 每小時$XX
    /(\d+(?:\.\d+)?)\s*\/\s*小時/,  // XX/小時
  ];
  
  for (const pattern of patterns) {
    const match = charges.match(pattern);
    if (match) {
      return parseFloat(match[1]);
    }
  }
  
  return null;
}