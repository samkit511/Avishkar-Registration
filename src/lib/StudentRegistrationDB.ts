// Student Registration Database Service
// Clean, simple database service specifically for student registrations
// No external dependencies - uses localStorage with fallback to memory storage

export interface StudentRegistration {
  id: string;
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
  membership_type: 'Basic' | 'Teachers' | 'Alumni';
  
  // Documents (stored as file references for now)
  photo_file_name?: string;
  id_card_file_name?: string;
  
  // System Information
  status: 'pending' | 'approved' | 'rejected';
  payment_status: 'pending' | 'completed' | 'failed';
  payment_amount: number;
  created_at: string;
  updated_at: string;
  
  // Additional metadata
  approved_by?: string;
  approved_at?: string;
  rejected_reason?: string;
  notes?: string;
}

export interface RegistrationSummary {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  byMembership: {
    Basic: number;
    Teachers: number;
    Alumni: number;
  };
  byPaymentStatus: {
    pending: number;
    completed: number;
    failed: number;
  };
  recentRegistrations: StudentRegistration[];
}

class StudentRegistrationDatabase {
  private static STORAGE_KEY = 'student_registrations_v2';
  private static COUNTER_KEY = 'registration_counter';
  
  // In-memory fallback if localStorage is not available
  private static memoryStorage: Map<string, StudentRegistration> = new Map();
  private static memoryCounter = 1;
  
  /**
   * Check if localStorage is available
   */
  private static isLocalStorageAvailable(): boolean {
    try {
      const testKey = '__test__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get next registration ID
   */
  private static getNextId(): string {
    if (this.isLocalStorageAvailable()) {
      const currentCounter = parseInt(localStorage.getItem(this.COUNTER_KEY) || '1');
      const nextCounter = currentCounter + 1;
      localStorage.setItem(this.COUNTER_KEY, nextCounter.toString());
      return `REG_${nextCounter.toString().padStart(6, '0')}`;
    } else {
      this.memoryCounter++;
      return `REG_${this.memoryCounter.toString().padStart(6, '0')}`;
    }
  }

  /**
   * Get all registrations from storage
   */
  private static getAllRegistrations(): StudentRegistration[] {
    if (this.isLocalStorageAvailable()) {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (!data) return [];
      
      try {
        return JSON.parse(data);
      } catch (error) {
        console.error('Error parsing registration data:', error);
        return [];
      }
    } else {
      return Array.from(this.memoryStorage.values());
    }
  }

  /**
   * Save all registrations to storage
   */
  private static saveAllRegistrations(registrations: StudentRegistration[]): void {
    if (this.isLocalStorageAvailable()) {
      try {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(registrations));
      } catch (error) {
        console.error('Error saving registration data:', error);
        // Fallback to memory storage
        this.memoryStorage.clear();
        registrations.forEach(reg => this.memoryStorage.set(reg.id, reg));
      }
    } else {
      this.memoryStorage.clear();
      registrations.forEach(reg => this.memoryStorage.set(reg.id, reg));
    }
  }

  /**
   * Initialize with sample data if storage is empty
   */
  static initializeSampleData(): void {
    const existing = this.getAllRegistrations();
    if (existing.length === 0) {
      const sampleRegistrations: StudentRegistration[] = [
        {
          id: 'REG_000001',
          first_name: 'Arjun',
          last_name: 'Kumar',
          email: 'arjun.kumar@gdgoenka.ac.in',
          phone_number: '+91 9876543210',
          date_of_birth: '2002-05-15',
          student_id: 'CSE2021001',
          address: '123 Main Street, Gurugram, Haryana 122001',
          campus_id: 'GD Goenka University - Gurugram Campus',
          program_id: 'Bachelor of Technology',
          department_id: 'Computer Science Engineering',
          year_of_study: 3,
          membership_type: 'Basic',
          photo_file_name: 'arjun_kumar_photo.jpg',
          id_card_file_name: 'arjun_kumar_id.jpg',
          status: 'approved',
          payment_status: 'completed',
          payment_amount: 500,
          created_at: new Date('2024-01-15').toISOString(),
          updated_at: new Date('2024-01-20').toISOString(),
          approved_by: 'admin@avishkar.com',
          approved_at: new Date('2024-01-20').toISOString(),
        },
        {
          id: 'REG_000002',
          first_name: 'Priya',
          last_name: 'Sharma',
          email: 'priya.sharma@gdgoenka.ac.in',
          phone_number: '+91 9876543211',
          date_of_birth: '2002-08-22',
          student_id: 'ECE2020045',
          address: '456 Park Avenue, Gurugram, Haryana 122002',
          campus_id: 'GD Goenka University - Gurugram Campus',
          program_id: 'Bachelor of Technology',
          department_id: 'Electronics and Communication Engineering',
          year_of_study: 4,
          membership_type: 'Teachers',
          photo_file_name: 'priya_sharma_photo.jpg',
          id_card_file_name: 'priya_sharma_id.jpg',
          status: 'pending',
          payment_status: 'completed',
          payment_amount: 0,
          created_at: new Date('2024-02-01').toISOString(),
          updated_at: new Date('2024-02-01').toISOString(),
        },
        {
          id: 'REG_000003',
          first_name: 'Rahul',
          last_name: 'Singh',
          email: 'rahul.singh@gdgoenka.ac.in',
          phone_number: '+91 9876543212',
          date_of_birth: '2001-12-03',
          student_id: 'ME2019078',
          address: '789 Industrial Area, Gurugram, Haryana 122003',
          campus_id: 'GD Goenka University - Gurugram Campus',
          program_id: 'Bachelor of Technology',
          department_id: 'Mechanical Engineering',
          year_of_study: 4,
          membership_type: 'Alumni',
          photo_file_name: 'rahul_singh_photo.jpg',
          id_card_file_name: 'rahul_singh_id.jpg',
          status: 'rejected',
          payment_status: 'completed',
          payment_amount: 0,
          created_at: new Date('2024-01-10').toISOString(),
          updated_at: new Date('2024-01-25').toISOString(),
          rejected_reason: 'Incomplete documentation submitted',
        }
      ];
      
      this.saveAllRegistrations(sampleRegistrations);
      console.log('✅ Sample registration data initialized');
    }
  }

  /**
   * Create a new registration
   */
  static async createRegistration(
    registrationData: Omit<StudentRegistration, 'id' | 'created_at' | 'updated_at' | 'status' | 'payment_status' | 'payment_amount'>
  ): Promise<{ success: boolean; data?: StudentRegistration; error?: string }> {
    try {
      const now = new Date().toISOString();
      const newRegistration: StudentRegistration = {
        ...registrationData,
        id: this.getNextId(),
        status: 'pending',
        payment_status: registrationData.membership_type === 'Basic' ? 'pending' : 'completed',
        payment_amount: registrationData.membership_type === 'Basic' ? 500 : 0,
        created_at: now,
        updated_at: now,
      };

      const allRegistrations = this.getAllRegistrations();
      
      // Check for duplicate email
      const existingEmail = allRegistrations.find(reg => reg.email.toLowerCase() === newRegistration.email.toLowerCase());
      if (existingEmail) {
        return { success: false, error: 'Email already registered' };
      }

      // Check for duplicate student ID
      const existingStudentId = allRegistrations.find(reg => reg.student_id === newRegistration.student_id);
      if (existingStudentId) {
        return { success: false, error: 'Student ID already registered' };
      }

      allRegistrations.push(newRegistration);
      this.saveAllRegistrations(allRegistrations);

      console.log('✅ New registration created:', newRegistration.id);
      return { success: true, data: newRegistration };
    } catch (error: any) {
      console.error('❌ Error creating registration:', error);
      return { success: false, error: error.message || 'Failed to create registration' };
    }
  }

  /**
   * Get all registrations with optional filtering
   */
  static async getAllRegistrations(filters?: {
    status?: string;
    membershipType?: string;
    paymentStatus?: string;
    search?: string;
  }): Promise<{ success: boolean; data?: StudentRegistration[]; error?: string }> {
    try {
      let registrations = this.getAllRegistrations();

      // Apply filters
      if (filters) {
        if (filters.status) {
          registrations = registrations.filter(reg => reg.status === filters.status);
        }
        if (filters.membershipType) {
          registrations = registrations.filter(reg => reg.membership_type === filters.membershipType);
        }
        if (filters.paymentStatus) {
          registrations = registrations.filter(reg => reg.payment_status === filters.paymentStatus);
        }
        if (filters.search) {
          const searchLower = filters.search.toLowerCase();
          registrations = registrations.filter(reg => 
            reg.first_name.toLowerCase().includes(searchLower) ||
            reg.last_name.toLowerCase().includes(searchLower) ||
            reg.email.toLowerCase().includes(searchLower) ||
            reg.student_id.toLowerCase().includes(searchLower)
          );
        }
      }

      // Sort by most recent first
      registrations.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      return { success: true, data: registrations };
    } catch (error: any) {
      console.error('❌ Error fetching registrations:', error);
      return { success: false, error: error.message || 'Failed to fetch registrations' };
    }
  }

  /**
   * Get registration by ID
   */
  static async getRegistrationById(id: string): Promise<{ success: boolean; data?: StudentRegistration; error?: string }> {
    try {
      const allRegistrations = this.getAllRegistrations();
      const registration = allRegistrations.find(reg => reg.id === id);

      if (!registration) {
        return { success: false, error: 'Registration not found' };
      }

      return { success: true, data: registration };
    } catch (error: any) {
      console.error('❌ Error fetching registration:', error);
      return { success: false, error: error.message || 'Failed to fetch registration' };
    }
  }

  /**
   * Update registration status
   */
  static async updateRegistrationStatus(
    id: string, 
    status: 'pending' | 'approved' | 'rejected', 
    options?: { rejectedReason?: string; approvedBy?: string }
  ): Promise<{ success: boolean; data?: StudentRegistration; error?: string }> {
    try {
      const allRegistrations = this.getAllRegistrations();
      const registrationIndex = allRegistrations.findIndex(reg => reg.id === id);

      if (registrationIndex === -1) {
        return { success: false, error: 'Registration not found' };
      }

      const registration = allRegistrations[registrationIndex];
      registration.status = status;
      registration.updated_at = new Date().toISOString();

      if (status === 'approved') {
        registration.approved_by = options?.approvedBy || 'admin@avishkar.com';
        registration.approved_at = new Date().toISOString();
        delete registration.rejected_reason;
      } else if (status === 'rejected') {
        registration.rejected_reason = options?.rejectedReason || 'Not specified';
        delete registration.approved_by;
        delete registration.approved_at;
      }

      allRegistrations[registrationIndex] = registration;
      this.saveAllRegistrations(allRegistrations);

      console.log(`✅ Registration ${id} status updated to: ${status}`);
      return { success: true, data: registration };
    } catch (error: any) {
      console.error('❌ Error updating registration status:', error);
      return { success: false, error: error.message || 'Failed to update registration status' };
    }
  }

  /**
   * Get registration summary statistics
   */
  static async getRegistrationSummary(): Promise<{ success: boolean; data?: RegistrationSummary; error?: string }> {
    try {
      const allRegistrations = this.getAllRegistrations();

      const summary: RegistrationSummary = {
        total: allRegistrations.length,
        pending: allRegistrations.filter(reg => reg.status === 'pending').length,
        approved: allRegistrations.filter(reg => reg.status === 'approved').length,
        rejected: allRegistrations.filter(reg => reg.status === 'rejected').length,
        byMembership: {
          Basic: allRegistrations.filter(reg => reg.membership_type === 'Basic').length,
          Teachers: allRegistrations.filter(reg => reg.membership_type === 'Teachers').length,
          Alumni: allRegistrations.filter(reg => reg.membership_type === 'Alumni').length,
        },
        byPaymentStatus: {
          pending: allRegistrations.filter(reg => reg.payment_status === 'pending').length,
          completed: allRegistrations.filter(reg => reg.payment_status === 'completed').length,
          failed: allRegistrations.filter(reg => reg.payment_status === 'failed').length,
        },
        recentRegistrations: allRegistrations
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
          .slice(0, 5)
      };

      return { success: true, data: summary };
    } catch (error: any) {
      console.error('❌ Error generating summary:', error);
      return { success: false, error: error.message || 'Failed to generate summary' };
    }
  }

  /**
   * Delete registration (admin only)
   */
  static async deleteRegistration(id: string): Promise<{ success: boolean; error?: string }> {
    try {
      const allRegistrations = this.getAllRegistrations();
      const filteredRegistrations = allRegistrations.filter(reg => reg.id !== id);

      if (filteredRegistrations.length === allRegistrations.length) {
        return { success: false, error: 'Registration not found' };
      }

      this.saveAllRegistrations(filteredRegistrations);
      console.log(`✅ Registration ${id} deleted`);
      return { success: true };
    } catch (error: any) {
      console.error('❌ Error deleting registration:', error);
      return { success: false, error: error.message || 'Failed to delete registration' };
    }
  }

  /**
   * Export registrations to CSV
   */
  static exportToCSV(): string {
    const registrations = this.getAllRegistrations();
    
    const headers = [
      'Registration ID', 'First Name', 'Last Name', 'Email', 'Phone Number', 
      'Date of Birth', 'Student ID', 'Address', 'Campus', 'Program', 
      'Department', 'Year of Study', 'Membership Type', 'Status', 
      'Payment Status', 'Payment Amount', 'Created At', 'Updated At',
      'Approved By', 'Approved At', 'Rejected Reason'
    ];

    const csvContent = [
      headers.join(','),
      ...registrations.map(reg => [
        reg.id,
        `"${reg.first_name}"`,
        `"${reg.last_name}"`,
        reg.email,
        `"${reg.phone_number}"`,
        reg.date_of_birth,
        reg.student_id,
        `"${reg.address.replace(/"/g, '""')}"`,
        `"${reg.campus_id}"`,
        `"${reg.program_id}"`,
        `"${reg.department_id}"`,
        reg.year_of_study,
        reg.membership_type,
        reg.status,
        reg.payment_status,
        reg.payment_amount,
        reg.created_at,
        reg.updated_at,
        reg.approved_by || '',
        reg.approved_at || '',
        reg.rejected_reason ? `"${reg.rejected_reason.replace(/"/g, '""')}"` : ''
      ].join(','))
    ].join('\n');

    return csvContent;
  }

  /**
   * Clear all data (admin only - for testing)
   */
  static clearAllData(): void {
    if (this.isLocalStorageAvailable()) {
      localStorage.removeItem(this.STORAGE_KEY);
      localStorage.removeItem(this.COUNTER_KEY);
    } else {
      this.memoryStorage.clear();
      this.memoryCounter = 1;
    }
    console.log('🗑️ All registration data cleared');
  }
}

export default StudentRegistrationDatabase;