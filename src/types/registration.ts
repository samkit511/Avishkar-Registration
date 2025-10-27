// TypeScript interfaces for registration data
// These types match exactly with the database schema

export interface Registration {
  // Primary key
  id: string;
  
  // Personal Information (matching registration form fields)
  first_name: string;
  last_name: string;
  email: string;
  phone_number?: string;
  date_of_birth?: string; // ISO date string (YYYY-MM-DD)
  student_id: string;
  address?: string;
  
  // Academic Information (matching registration form fields)
  campus_id?: string; // School/Institution Name
  program_id?: string; // Program/Course Name
  department_id?: string; // Department Name
  year_of_study: number; // 1-5
  
  // Membership Information
  membership_type: 'Basic' | 'Teachers' | 'Alumni';
  
  // File Storage (URLs to uploaded files)
  photo_url?: string; // Student photo file URL
  id_card_url?: string; // ID card file URL
  payment_screenshot_url?: string; // Payment screenshot file URL
  
  // Status and Workflow
  status: 'pending' | 'approved' | 'rejected';
  
  // Audit Fields
  created_at: string; // ISO timestamp
  updated_at: string; // ISO timestamp
}

// Form data interface for creating/updating registrations
// This matches the form fields but without the system-generated fields
export interface RegistrationFormData {
  // Personal Information
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  date_of_birth: string;
  student_id: string;
  address: string;
  
  // Academic Information
  campus_id: string; // School/Institution Name
  program_id: string; // Program/Course Name  
  department_id: string; // Department Name
  year_of_study: number;
  
  // Membership Information
  membership_type: 'Basic' | 'Teachers' | 'Alumni';
  
  // Files (will be handled separately)
  photo?: File | null;
  id_card?: File | null;
  payment_screenshot?: File | null;
}

// Interface for creating new registrations (without id and timestamps)
export interface CreateRegistrationData {
  // Personal Information
  first_name: string;
  last_name: string;
  email: string;
  phone_number?: string;
  date_of_birth?: string;
  student_id: string;
  address?: string;
  
  // Academic Information
  campus_id?: string;
  program_id?: string;
  department_id?: string;
  year_of_study: number;
  
  // Membership Information
  membership_type: 'Basic' | 'Teachers' | 'Alumni';
  
  // File URLs (after upload)
  photo_url?: string;
  id_card_url?: string;
  payment_screenshot_url?: string;
  
  // Initial status
  status?: 'pending' | 'approved' | 'rejected';
}

// Interface for updating registrations (all fields optional except id)
export interface UpdateRegistrationData {
  id: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone_number?: string;
  date_of_birth?: string;
  student_id?: string;
  address?: string;
  campus_id?: string;
  program_id?: string;
  department_id?: string;
  year_of_study?: number;
  membership_type?: 'Basic' | 'Teachers' | 'Alumni';
  photo_url?: string;
  id_card_url?: string;
  payment_screenshot_url?: string;
  status?: 'pending' | 'approved' | 'rejected';
}

// Analytics and statistics interfaces
export interface RegistrationStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  basic: number;
  teachers: number;
  alumni: number;
  thisWeek: number;
  thisMonth: number;
  approvalRate: number;
  avgProcessingTime: string;
  popularCampus: string;
  popularProgram: string;
}

// Filter options for queries
export interface RegistrationFilters {
  status?: 'all' | 'pending' | 'approved' | 'rejected';
  membership_type?: 'all' | 'Basic' | 'Teachers' | 'Alumni';
  campus_id?: string;
  program_id?: string;
  department_id?: string;
  search?: string; // For searching across name, email, student_id
  dateFrom?: string;
  dateTo?: string;
}

// Sort options
export interface RegistrationSort {
  field: keyof Registration;
  direction: 'asc' | 'desc';
}

// API response wrapper
export interface ApiResponse<T> {
  data: T;
  error?: string;
  message?: string;
}

// Paginated response for large datasets
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// File upload response
export interface FileUploadResponse {
  url: string;
  publicUrl: string;
  error?: string;
}

// Membership type configuration
export interface MembershipTypeConfig {
  value: 'Basic' | 'Teachers' | 'Alumni';
  label: string;
  price: string;
  description: string;
  paymentRequired: boolean;
}

// Export all membership configurations
export const MEMBERSHIP_TYPES: MembershipTypeConfig[] = [
  {
    value: 'Basic',
    label: 'Basic Membership',
    price: 'TBD',
    description: 'Access to innovation resources and basic mentorship',
    paymentRequired: true
  },
  {
    value: 'Teachers',
    label: 'Teachers Membership',
    price: 'Free',
    description: 'Special access for educators and faculty members',
    paymentRequired: false
  },
  {
    value: 'Alumni',
    label: 'Alumni Membership',
    price: 'Free',
    description: 'Exclusive access for university alumni',
    paymentRequired: false
  }
];

// Status configurations
export const STATUS_CONFIGS = {
  pending: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'Pending' },
  approved: { color: 'bg-green-100 text-green-800 border-green-200', label: 'Approved' },
  rejected: { color: 'bg-red-100 text-red-800 border-red-200', label: 'Rejected' }
};

// Membership badge configurations
export const MEMBERSHIP_CONFIGS = {
  Basic: { color: 'bg-blue-100 text-blue-800 border-blue-200', label: 'Basic' },
  Teachers: { color: 'bg-purple-100 text-purple-800 border-purple-200', label: 'Teachers' },
  Alumni: { color: 'bg-orange-100 text-orange-800 border-orange-200', label: 'Alumni' }
};