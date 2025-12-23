
export enum UserRole {
  CUSTOMER = 'customer',
  INFLUENCER = 'influencer',
  SELLER = 'seller',
  ADMIN = 'admin'
}

export interface User {
  id: string;
  username: string;
  email: string;
  mobile: string;
  password?: string;
  role: UserRole;
  rewards: RewardCard[];
  spinChances: number;
}

export interface RewardCard {
  id: string;
  type: string;
  discount?: string;
  date: string;
}

export interface Video {
  id: string;
  title: string;
  url: string;
  thumbnail: string;
  allowedRoles: UserRole[];
  description: string;
  uploadedBy: string;
  createdAt: string;
}

export interface Comment {
  id: string;
  videoId: string;
  userId: string;
  username: string;
  text: string;
  createdAt: string;
  adminReply?: string;
}

export interface Application {
  id: string;
  userId: string;
  username: string;
  role: UserRole;
  status: 'pending' | 'approved' | 'rejected';
  details: string;
  createdAt: string;
}

export interface SpinOutcome {
  id: number;
  label: string;
  color: string;
  type: 'card' | 'chance' | 'retry' | 'badluck';
  value?: string;
}
