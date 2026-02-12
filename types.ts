
export enum ExpiryOption {
  TEN_MINUTES = 10,
  ONE_HOUR = 60,
  ONE_DAY = 1440,
  SEVEN_DAYS = 10080,
  NEVER = -1
}

export interface VaultItem {
  id: string;
  type: 'text' | 'file';
  content: string; // Plain text or base64/URL for file
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  createdAt: number;
  expiresAt: number | null;
  passwordHash?: string;
  isOneTime: boolean;
  viewCount: number;
}

export interface UploadPayload {
  type: 'text' | 'file';
  content: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  expiryMinutes: number;
  password?: string;
  isOneTime: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
