// Haversine formula to calculate distance between two points
export function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (d: number) => d * Math.PI / 180;
  const R = 6371000; // Earth radius in meters
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + 
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// Wrapper for geolocation API with timeout and accuracy handling
export function getCurrentLocation(options?: PositionOptions): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      resolve,
      reject,
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
        ...options
      }
    );
  });
}

// Get location with retries and fallback
export async function getLocationWithRetry(maxRetries = 3): Promise<GeolocationPosition> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const position = await getCurrentLocation({
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: i === 0 ? 60000 : 0 // Use cached position on first try
      });
      
      // If accuracy is good enough, return immediately
      if (position.coords.accuracy <= 50) {
        return position;
      }
      
      // If not the last retry, wait a bit before next attempt
      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
      }
    } catch (error) {
      // If not the last retry, continue
      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
        continue;
      }
      throw error;
    }
  }
  
  // If we get here, we've exhausted retries
  throw new Error('Não foi possível obter uma localização com precisão adequada');
}

// Calculate location quality based on accuracy
export function getLocationQuality(accuracy: number): 'high' | 'medium' | 'low' {
  if (accuracy <= 30) return 'high';
  if (accuracy <= 100) return 'medium';
  return 'low';
}