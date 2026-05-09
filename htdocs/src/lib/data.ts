import { PlaceHolderImages } from './placeholder-images';

export type Car = {
  id: number;
  make: string;
  model: string;
  year: number;
  type: 'SUV' | 'Sedan' | 'Hatchback' | 'Convertible' | 'Truck';
  pricePerDay: number;
  location: string;
  availability: boolean;
  features: string[];
  seats: number;
  transmission: 'Automatic' | 'Manual';
  imageUrl: string;
  imageHint: string;
  rating: number;
};

export type Testimonial = {
  id: number;
  name: string;
  comment: string;
  rating: number;
  avatarUrl: string;
};

const findImage = (id: string) =>
  PlaceHolderImages.find((img) => img.id === id)?.imageUrl ||
  'https://placehold.co/600x400';
const findImageHint = (id: string) =>
  PlaceHolderImages.find((img) => img.id === id)?.imageHint || '';

export const cars: Car[] = [
  {
    id: 1,
    make: 'Honda',
    model: 'CR-V',
    year: 2023,
    type: 'SUV',
    pricePerDay: 75,
    location: 'Los Angeles, CA',
    availability: true,
    features: ['Apple CarPlay', 'Sunroof', 'Lane Assist'],
    seats: 5,
    transmission: 'Automatic',
    imageUrl: findImage('car-suv-1'),
    imageHint: findImageHint('car-suv-1'),
    rating: 4.8,
  },
  {
    id: 2,
    make: 'Tesla',
    model: 'Model 3',
    year: 2024,
    type: 'Sedan',
    pricePerDay: 120,
    location: 'Miami, FL',
    availability: true,
    features: ['Autopilot', 'Premium Audio', 'Glass Roof'],
    seats: 5,
    transmission: 'Automatic',
    imageUrl: findImage('car-sedan-1'),
    imageHint: findImageHint('car-sedan-1'),
    rating: 4.9,
  },
  {
    id: 3,
    make: 'Volkswagen',
    model: 'GTI',
    year: 2022,
    type: 'Hatchback',
    pricePerDay: 60,
    location: 'New York, NY',
    availability: false,
    features: ['Heated Seats', 'Turbocharged Engine', 'Sport Suspension'],
    seats: 5,
    transmission: 'Automatic',
    imageUrl: findImage('car-hatchback-1'),
    imageHint: findImageHint('car-hatchback-1'),
    rating: 4.7,
  },
  {
    id: 4,
    make: 'Ford',
    model: 'Mustang',
    year: 2023,
    type: 'Convertible',
    pricePerDay: 110,
    location: 'San Diego, CA',
    availability: true,
    features: ['V8 Engine', 'Leather Seats', 'Convertible Top'],
    seats: 4,
    transmission: 'Manual',
    imageUrl: findImage('car-convertible-1'),
    imageHint: findImageHint('car-convertible-1'),
    rating: 4.9,
  },
  {
    id: 5,
    make: 'Ford',
    model: 'F-150',
    year: 2022,
    type: 'Truck',
    pricePerDay: 95,
    location: 'Austin, TX',
    availability: true,
    features: ['Towing Package', 'Bed Liner', '4x4'],
    seats: 5,
    transmission: 'Automatic',
    imageUrl: findImage('car-truck-1'),
    imageHint: findImageHint('car-truck-1'),
    rating: 4.6,
  },
  {
    id: 6,
    make: 'Toyota',
    model: 'RAV4',
    year: 2023,
    type: 'SUV',
    pricePerDay: 70,
    location: 'Chicago, IL',
    availability: true,
    features: ['All-Wheel Drive', 'Toyota Safety Sense', 'Hybrid'],
    seats: 5,
    transmission: 'Automatic',
    imageUrl: findImage('car-suv-2'),
    imageHint: findImageHint('car-suv-2'),
    rating: 4.8,
  },
];

export const vehicleTypes = ['SUV', 'Sedan', 'Hatchback', 'Convertible', 'Truck'];

export const testimonials: Testimonial[] = [
  {
    id: 1,
    name: 'John Doe',
    comment:
      'Amazing experience! The car was clean, and the booking process was seamless. Will definitely use DriveNow again.',
    rating: 5,
    avatarUrl: findImage('avatar-1'),
  },
  {
    id: 2,
    name: 'Jane Smith',
    comment:
      'Great selection of cars and very competitive pricing. The customer service was top-notch. Highly recommended.',
    rating: 5,
    avatarUrl: findImage('avatar-2'),
  },
  {
    id: 3,
    name: 'Sam Wilson',
    comment:
      'I rented an SUV for a family trip, and it was perfect. The vehicle was in excellent condition. Smooth process from start to finish.',
    rating: 4,
    avatarUrl: findImage('avatar-3'),
  },
];
