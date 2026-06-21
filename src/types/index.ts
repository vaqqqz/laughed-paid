export type VideoStatus = 'pending' | 'approved' | 'rejected' | 'laughed' | 'paid' | 'archived';

export type PaymentType = 'usdt_trc20' | 'usdt_ton' | 'paypal' | 'other';

export type UserRole = 'moderator' | 'streamer';

export interface User {
  uid: string;
  email: string;
  role: UserRole;
  createdAt: Date;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  telegram: string;
  videoUrl: string;
  paymentType: PaymentType;
  paymentData: string;
  status: VideoStatus;
  rewardAmount: number;
  createdAt: Date;
  approvedAt: Date | null;
  rejectedAt: Date | null;
  rejectionReason: string | null;
  laughedAt: Date | null;
  paidAt: Date | null;
}

export interface VideoFormData {
  title: string;
  description: string;
  telegram: string;
  paymentType: PaymentType;
  paymentData: string;
  videoFile: File;
}

export interface ShowSettings {
  rewardAmount: number;
  updatedAt: Date;
}

export interface RejectionForm {
  reason: string;
}
