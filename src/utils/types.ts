export type ItemType = 'lost' | 'found';
export type ItemStatus = 'active' | 'resolved';

export interface User {
  id: string;
  name: string;
  email: string;
  studentId: string;
  password: string; // mock-only, swapped for real auth in production
  createdAt: number;
}

export interface Item {
  id: string;
  type: ItemType;
  title: string;
  category: string;
  description: string;
  location: string;
  date: string; // when the item was lost/found
  imageUrl: string;
  status: ItemStatus;
  userId: string;
  userName: string;
  createdAt: number; // epoch ms, drives 15-day retention
}

export interface ChatMessage {
  id: string;
  itemId: string;
  fromUserId: string;
  fromUserName: string;
  body: string;
  createdAt: number;
}

export const CATEGORIES = [
  'Electronics',
  'Backpacks & Bags',
  'Keys & ID',
  'Books & Notes',
  'Clothing',
  'Water Bottles',
  'Jewelry & Accessories',
  'Other',
] as const;

export const CAMPUS_LOCATIONS = [
  'Main Library',
  'Student Union',
  'Science Hall',
  'Engineering Building',
  'Athletic Center',
  'Dining Hall',
  'North Dorms',
  'South Dorms',
  'Quad',
  'Parking Garage A',
  'Bus Stop',
  'Other',
] as const;

export const RETENTION_DAYS = 15;
