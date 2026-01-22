import type { InsertProperty } from "@shared/schema";

const cities = [
  { city: "San Francisco", state: "CA", lat: 37.7749, lng: -122.4194 },
  { city: "Los Angeles", state: "CA", lat: 34.0522, lng: -118.2437 },
  { city: "Seattle", state: "WA", lat: 47.6062, lng: -122.3321 },
  { city: "Denver", state: "CO", lat: 39.7392, lng: -104.9903 },
  { city: "Austin", state: "TX", lat: 30.2672, lng: -97.7431 },
  { city: "Miami", state: "FL", lat: 25.7617, lng: -80.1918 },
  { city: "New York", state: "NY", lat: 40.7128, lng: -74.0060 },
  { city: "Chicago", state: "IL", lat: 41.8781, lng: -87.6298 },
  { city: "Phoenix", state: "AZ", lat: 33.4484, lng: -112.0740 },
  { city: "Portland", state: "OR", lat: 45.5152, lng: -122.6784 },
];

const streetNames = [
  "Oak Street", "Maple Avenue", "Cedar Lane", "Pine Road", "Elm Drive",
  "Birch Way", "Willow Court", "Cherry Boulevard", "Walnut Circle", "Ash Place",
  "Sunset Boulevard", "Park Avenue", "Lake Drive", "Mountain View Road", "Ocean Way",
  "Forest Lane", "Valley Road", "Hilltop Drive", "Meadow Lane", "River Street"
];

const propertyTypes = ["house", "condo", "townhouse", "apartment"];

const descriptions = [
  "Stunning modern home with open floor plan, high ceilings, and abundant natural light. Recently renovated kitchen with granite countertops and stainless steel appliances.",
  "Beautiful traditional home in a quiet neighborhood. Spacious backyard perfect for entertaining. Hardwood floors throughout.",
  "Contemporary design meets comfort in this well-maintained property. Features smart home technology and energy-efficient systems.",
  "Charming home with character and modern updates. Updated bathrooms, new roof, and freshly painted interior.",
  "Luxury living at its finest. Premium finishes, chef's kitchen, and resort-style amenities.",
  "Move-in ready home with great curb appeal. Open concept living area, walk-in closets, and attached garage.",
  "Elegant property with breathtaking views. Floor-to-ceiling windows showcase the stunning surroundings.",
  "Cozy yet spacious home perfect for families. Large master suite, bonus room, and landscaped yard.",
];

const propertyImages = [
  "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=800&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=800&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&auto=format&fit=crop&q=60",
];

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateZipCode(): string {
  return String(randomBetween(10000, 99999));
}

export function generateMockProperty(): InsertProperty {
  const location = randomElement(cities);
  const latOffset = (Math.random() - 0.5) * 0.2;
  const lngOffset = (Math.random() - 0.5) * 0.2;
  
  const bedrooms = randomBetween(1, 6);
  const bathrooms = bedrooms <= 2 ? randomBetween(1, 2) : randomBetween(2, 4);
  const squareFeet = bedrooms * randomBetween(400, 800) + randomBetween(200, 500);
  const pricePerSqft = randomBetween(200, 800);
  const price = Math.round((squareFeet * pricePerSqft) / 10000) * 10000;
  
  return {
    address: `${randomBetween(100, 9999)} ${randomElement(streetNames)}`,
    city: location.city,
    state: location.state,
    zipCode: generateZipCode(),
    price,
    bedrooms,
    bathrooms,
    squareFeet,
    propertyType: randomElement(propertyTypes),
    yearBuilt: randomBetween(1960, 2024),
    description: randomElement(descriptions),
    imageUrl: randomElement(propertyImages),
    latitude: location.lat + latOffset,
    longitude: location.lng + lngOffset,
  };
}

export function generateMockProperties(count: number): InsertProperty[] {
  return Array.from({ length: count }, () => generateMockProperty());
}
