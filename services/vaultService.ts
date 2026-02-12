
import { VaultItem, UploadPayload, ApiResponse } from '../types';

const API_URL = '/api/v1/vault';

export const vaultService = {
  upload: async (payload: UploadPayload): Promise<ApiResponse<VaultItem>> => {
    try {
      const response = await fetch(`${API_URL}/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Upload error:', error);
      return { success: false, error: 'Network error occurred.' };
    }
  },

  getById: async (id: string, password?: string): Promise<ApiResponse<VaultItem>> => {
    try {
      // Pass password as query param if it exists
      const url = password
        ? `${API_URL}/${id}?password=${encodeURIComponent(password)}`
        : `${API_URL}/${id}`;

      const response = await fetch(url);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('GetById error:', error);
      return { success: false, error: 'Network error occurred.' };
    }
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    // Optional: Implementation for manual delete if needed
    return { success: false, error: 'Not implemented' };
  }
};
