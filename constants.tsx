
import { UserRole, SpinOutcome } from './types';

export const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'adminPassword123!',
  role: UserRole.ADMIN
};

export const SECRET_ADMIN_PATH = '/x-management-portal-v99';

export const SPIN_OUTCOMES: SpinOutcome[] = [
  { id: 1, label: 'Premium Card', color: '#8B5CF6', type: 'card', value: 'Premium' },
  { id: 2, label: 'Platinum (20% OFF)', color: '#EC4899', type: 'card', value: 'Platinum (20% OFF)' },
  { id: 3, label: 'Gold (10% OFF)', color: '#F59E0B', type: 'card', value: 'Gold (10% OFF)' },
  { id: 4, label: '3 More Chances', color: '#10B981', type: 'chance', value: '3' },
  { id: 5, label: 'Try One More Time', color: '#3B82F6', type: 'retry' },
  { id: 6, label: 'Bad Luck', color: '#6B7280', type: 'badluck' },
  { id: 7, label: 'Mystery Prize', color: '#EF4444', type: 'badluck' },
  { id: 8, label: 'No Luck Today', color: '#374151', type: 'badluck' },
];

export const INITIAL_VIDEOS = [
  {
    id: 'v1',
    title: 'Platform Overview',
    url: 'https://www.w3schools.com/html/mov_bbb.mp4',
    thumbnail: 'https://picsum.photos/seed/v1/400/225',
    allowedRoles: [UserRole.CUSTOMER, UserRole.INFLUENCER, UserRole.SELLER],
    description: 'Welcome to our shopping platform.',
    uploadedBy: 'admin',
    createdAt: new Date().toISOString()
  },
  {
    id: 'v2',
    title: 'Influencer Growth Tips',
    url: 'https://www.w3schools.com/html/movie.mp4',
    thumbnail: 'https://picsum.photos/seed/v2/400/225',
    allowedRoles: [UserRole.INFLUENCER],
    description: 'How to grow your audience on our platform.',
    uploadedBy: 'admin',
    createdAt: new Date().toISOString()
  },
  {
    id: 'v3',
    title: 'Seller Logistics',
    url: 'https://www.w3schools.com/html/mov_bbb.mp4',
    thumbnail: 'https://picsum.photos/seed/v3/400/225',
    allowedRoles: [UserRole.SELLER],
    description: 'Understanding our shipping and fulfillment system.',
    uploadedBy: 'admin',
    createdAt: new Date().toISOString()
  }
];
