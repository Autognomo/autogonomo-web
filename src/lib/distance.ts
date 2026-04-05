/**
 * Utility to calculate distance from Salamanca to a destination address.
 * In a real application, this would use the Google Maps Distance Matrix API.
 * For this implementation, we simulate the distance.
 */
export const calculateDistanceFromSalamanca = async (address: string): Promise<number> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  const normalizedAddress = address.toLowerCase();
  
  // Salamanca city center coordinates (approx)
  // 40.9701° N, 5.6635° W
  
  // If address is in Salamanca city, distance is small
  if (normalizedAddress.includes('salamanca city') || normalizedAddress.includes('centro salamanca')) {
    return 1.5;
  }
  
  if (normalizedAddress.includes('salamanca')) {
    return 5.0;
  }

  // Random distance between 10 and 50 km for other places
  return Math.floor(Math.random() * 40) + 10;
};

export const calculateDeliveryFee = (distanceKm: number, baseFee: number = 7, perKmFee: number = 0.30): number => {
  return baseFee + (distanceKm * perKmFee);
};
