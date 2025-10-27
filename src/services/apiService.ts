// API Service for AVISHKAR Registration System
// Replaces Supabase with custom backend API

import axios from 'axios';
import { 
  Registration, 
  CreateRegistrationData, 
  UpdateRegistrationData,
  RegistrationFilters,
  RegistrationSort,
  RegistrationStats,
  ApiResponse,
  PaginatedResponse,
  FileUploadResponse
} from '../types/registration';

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export class ApiService {
  /**
   * Health check - verify API is running
   */
  async healthCheck(): Promise<{ status: string; message: string }> {
    try {
      const response = await apiClient.get('/health');
      return response.data;
    } catch (error) {
      throw new Error('API is not available');
    }
  }

  /**
   * Create a new registration
   */
  async createRegistration(data: CreateRegistrationData): Promise<ApiResponse<Registration>> {
    try {
      const response = await apiClient.post('/registrations', data);
      return {
        data: response.data.data,
        message: response.data.message
      };
    } catch (error: any) {
      console.error('Create registration error:', error);
      return {
        data: null as any,
        error: error.response?.data?.message || 'Failed to create registration'
      };
    }
  }

  /**
   * Get all registrations with filtering and pagination
   */
  async getAllRegistrations(
    filters?: RegistrationFilters,
    sort?: RegistrationSort,
    page: number = 1,
    limit: number = 50
  ): Promise<PaginatedResponse<Registration>> {
    try {
      const params: any = { page, limit };
      
      // Add filters to params
      if (filters) {
        if (filters.status) params.status = filters.status;
        if (filters.membership_type) params.membership_type = filters.membership_type;
        if (filters.campus_id) params.campus_id = filters.campus_id;
        if (filters.program_id) params.program_id = filters.program_id;
        if (filters.department_id) params.department_id = filters.department_id;
        if (filters.search) params.search = filters.search;
        if (filters.dateFrom) params.date_from = filters.dateFrom;
        if (filters.dateTo) params.date_to = filters.dateTo;
      }

      // Add sorting to params
      if (sort) {
        params.sort_field = sort.field;
        params.sort_direction = sort.direction;
      }

      const response = await apiClient.get('/registrations', { params });
      
      return {
        data: response.data.data || [],
        total: response.data.pagination.total,
        page: response.data.pagination.page,
        limit: response.data.pagination.limit,
        hasMore: response.data.pagination.hasMore
      };
    } catch (error: any) {
      console.error('Get registrations error:', error);
      return {
        data: [],
        total: 0,
        page,
        limit,
        hasMore: false
      };
    }
  }

  /**
   * Get a single registration by ID
   */
  async getRegistrationById(id: string): Promise<ApiResponse<Registration>> {
    try {
      const response = await apiClient.get(`/registrations/${id}`);
      return {
        data: response.data.data,
        message: 'Registration fetched successfully'
      };
    } catch (error: any) {
      console.error('Get registration error:', error);
      return {
        data: null as any,
        error: error.response?.data?.message || 'Failed to fetch registration'
      };
    }
  }

  /**
   * Update a registration
   */
  async updateRegistration(data: UpdateRegistrationData): Promise<ApiResponse<Registration>> {
    try {
      const { id, ...updateData } = data;
      const response = await apiClient.put(`/registrations/${id}`, updateData);
      return {
        data: response.data.data,
        message: response.data.message
      };
    } catch (error: any) {
      console.error('Update registration error:', error);
      return {
        data: null as any,
        error: error.response?.data?.message || 'Failed to update registration'
      };
    }
  }

  /**
   * Delete a registration
   */
  async deleteRegistration(id: string): Promise<ApiResponse<boolean>> {
    try {
      const response = await apiClient.delete(`/registrations/${id}`);
      return {
        data: true,
        message: response.data.message
      };
    } catch (error: any) {
      console.error('Delete registration error:', error);
      return {
        data: false,
        error: error.response?.data?.message || 'Failed to delete registration'
      };
    }
  }

  /**
   * Bulk update registrations
   */
  async bulkUpdateRegistrations(ids: string[], updateData: Partial<Registration>): Promise<ApiResponse<number>> {
    try {
      const response = await apiClient.post('/registrations/bulk-update', { ids, updateData });
      return {
        data: response.data.updated_count,
        message: response.data.message
      };
    } catch (error: any) {
      console.error('Bulk update error:', error);
      return {
        data: 0,
        error: error.response?.data?.message || 'Failed to update registrations'
      };
    }
  }

  /**
   * Bulk delete registrations
   */
  async bulkDeleteRegistrations(ids: string[]): Promise<ApiResponse<number>> {
    try {
      const response = await apiClient.delete('/registrations/bulk-delete', { data: { ids } });
      return {
        data: response.data.deleted_count,
        message: response.data.message
      };
    } catch (error: any) {
      console.error('Bulk delete error:', error);
      return {
        data: 0,
        error: error.response?.data?.message || 'Failed to delete registrations'
      };
    }
  }

  /**
   * Check email and student ID uniqueness
   */
  async checkUnique(email: string, studentId: string, excludeId?: string): Promise<{ emailExists: boolean; studentIdExists: boolean }> {
    try {
      const params: any = { email, student_id: studentId };
      if (excludeId) params.exclude_id = excludeId;
      
      const response = await apiClient.get('/registrations/check/unique', { params });
      return {
        emailExists: response.data.emailExists || false,
        studentIdExists: response.data.studentIdExists || false
      };
    } catch (error: any) {
      console.error('Check unique error:', error);
      return {
        emailExists: false,
        studentIdExists: false
      };
    }
  }

  /**
   * Get registration statistics
   */
  async getStats(): Promise<ApiResponse<RegistrationStats>> {
    try {
      const response = await apiClient.get('/analytics/stats');
      return {
        data: response.data.data,
        message: 'Statistics fetched successfully'
      };
    } catch (error: any) {
      console.error('Get stats error:', error);
      return {
        data: null as any,
        error: error.response?.data?.message || 'Failed to fetch statistics'
      };
    }
  }

  /**
   * Upload a file (photo or ID card)
   */
  async uploadFile(file: File, type: 'photo' | 'id_card'): Promise<FileUploadResponse> {
    try {
      const formData = new FormData();
      formData.append(type, file);

      const endpoint = type === 'photo' ? '/uploads/photo' : '/uploads/id-card';
      
      const response = await apiClient.post(endpoint, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 60000, // 60 seconds for file uploads
      });

      return {
        url: response.data.data.url,
        publicUrl: response.data.data.publicUrl
      };
    } catch (error: any) {
      console.error('Upload file error:', error);
      return {
        url: '',
        publicUrl: '',
        error: error.response?.data?.message || 'Failed to upload file'
      };
    }
  }

  /**
   * Upload multiple files (photo, ID card, and payment screenshot)
   */
  async uploadMultipleFiles(photo?: File, idCard?: File, paymentScreenshot?: File): Promise<{ photo?: FileUploadResponse; idCard?: FileUploadResponse; paymentScreenshot?: FileUploadResponse }> {
    try {
      const formData = new FormData();
      if (photo) formData.append('photo', photo);
      if (idCard) formData.append('id_card', idCard);
      if (paymentScreenshot) formData.append('payment_screenshot', paymentScreenshot);

      const response = await apiClient.post('/uploads/multiple', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 120000, // 2 minutes for multiple file uploads
      });

      const result: any = {};
      
      if (response.data.data.photo) {
        result.photo = {
          url: response.data.data.photo.url,
          publicUrl: response.data.data.photo.publicUrl
        };
      }

      if (response.data.data.id_card) {
        result.idCard = {
          url: response.data.data.id_card.url,
          publicUrl: response.data.data.id_card.publicUrl
        };
      }

      if (response.data.data.payment_screenshot) {
        result.paymentScreenshot = {
          url: response.data.data.payment_screenshot.url,
          publicUrl: response.data.data.payment_screenshot.publicUrl
        };
      }

      return result;
    } catch (error: any) {
      console.error('Upload multiple files error:', error);
      const errorMsg = error.response?.data?.message || 'Failed to upload files';
      
      const result: any = {};
      if (photo) result.photo = { url: '', publicUrl: '', error: errorMsg };
      if (idCard) result.idCard = { url: '', publicUrl: '', error: errorMsg };
      if (paymentScreenshot) result.paymentScreenshot = { url: '', publicUrl: '', error: errorMsg };
      
      return result;
    }
  }

  /**
   * Delete a file
   */
  async deleteFile(filename: string, type: 'photo' | 'id_card'): Promise<boolean> {
    try {
      const endpoint = type === 'photo' ? `/uploads/photo/${filename}` : `/uploads/id-card/${filename}`;
      await apiClient.delete(endpoint);
      return true;
    } catch (error: any) {
      console.error('Delete file error:', error);
      return false;
    }
  }

  /**
   * Export data as CSV
   */
  async exportData(filters?: RegistrationFilters): Promise<Blob> {
    try {
      const params: any = { format: 'csv' };
      
      // Add filters to params
      if (filters) {
        if (filters.status) params.status = filters.status;
        if (filters.membership_type) params.membership_type = filters.membership_type;
        if (filters.campus_id) params.campus_id = filters.campus_id;
        if (filters.program_id) params.program_id = filters.program_id;
        if (filters.department_id) params.department_id = filters.department_id;
        if (filters.search) params.search = filters.search;
      }

      const response = await apiClient.get('/registrations/export', {
        params,
        responseType: 'blob'
      });

      return new Blob([response.data], { type: 'text/csv' });
    } catch (error: any) {
      console.error('Export data error:', error);
      throw new Error(error.response?.data?.message || 'Failed to export data');
    }
  }

  /**
   * Get analytics trends
   */
  async getAnalyticsTrends(period: 'daily' | 'weekly' | 'monthly' = 'daily', days: number = 30): Promise<any[]> {
    try {
      const response = await apiClient.get('/analytics/trends', {
        params: { period, days }
      });
      return response.data.data || [];
    } catch (error: any) {
      console.error('Get trends error:', error);
      return [];
    }
  }

  /**
   * Get demographics data
   */
  async getDemographics(): Promise<any> {
    try {
      const response = await apiClient.get('/analytics/demographics');
      return response.data.data || {};
    } catch (error: any) {
      console.error('Get demographics error:', error);
      return {};
    }
  }
}

// Create and export singleton instance
export const apiService = new ApiService();