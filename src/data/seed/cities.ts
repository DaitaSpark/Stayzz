import type { City } from '../types';

/** Real cities; every hotel in them is fictional. */
export const cities: City[] = [
  { id: 'las-vegas', name: 'Las Vegas', state: 'NV', gradient: ['#FF6B6B', '#5B4BFF'], lat: 36.1147, lng: -115.1728 },
  { id: 'new-york', name: 'New York', state: 'NY', gradient: ['#3A2DD6', '#14B8A6'], lat: 40.758, lng: -73.9855 },
  { id: 'chicago', name: 'Chicago', state: 'IL', gradient: ['#0EA5E9', '#1E1A4D'], lat: 41.8819, lng: -87.6278 },
  { id: 'miami', name: 'Miami', state: 'FL', gradient: ['#F472B6', '#22D3EE'], lat: 25.7907, lng: -80.13 },
  { id: 'orlando', name: 'Orlando', state: 'FL', gradient: ['#F59E0B', '#10B981'], lat: 28.5384, lng: -81.3789 },
  { id: 'nashville', name: 'Nashville', state: 'TN', gradient: ['#FB923C', '#7C3AED'], lat: 36.1627, lng: -86.7816 },
];
