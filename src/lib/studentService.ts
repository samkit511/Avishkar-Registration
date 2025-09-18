// Student data service with full CRUD operations
// Google Auth removed - authentication bypassed for development

export interface Student {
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
  membership_type: string;
  // Document URLs (for uploaded files)
  student_photo_url?: string;
  id_card_url?: string;
  // System fields
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
  approved_by?: string;
  approved_at?: string;
  rejected_reason?: string;
}

export interface StudentFilters {
  search?: string;
  status?: string;
  membership_type?: string;
  course?: string;
  year?: string;
  branch?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface StudentStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  individual: number;
}

class StudentService {
  private static STORAGE_KEY = 'avishkar_student_data';
  private static STATS_KEY = 'avishkar_student_stats';

  // Mock student data for development
  private static generateMockData(): Student[] {
    const mockStudents: Student[] = [
      {
        id: 'std_001',
        first_name: 'Arjun',
        last_name: 'Kumar',
        email: 'arjun.kumar@gmail.com',
        phone_number: '+91 9876543210',
        date_of_birth: '2002-05-15',
        student_id: 'CSE2021001',
        address: '123 Main Street, Gurugram, Haryana, 122001',
        campus_id: 'GD Goenka University - Gurugram Campus',
        program_id: 'Bachelor of Technology',
        department_id: 'Computer Science Engineering',
        year_of_study: 3,
        membership_type: 'Premium',
        student_photo_url: 'uploads/photos/arjun_kumar_photo.jpg',
        id_card_url: 'uploads/id_cards/arjun_kumar_id.jpg',
        status: 'approved',
        created_at: new Date('2024-01-15').toISOString(),
        updated_at: new Date('2024-01-20').toISOString(),
        approved_by: 'admin@avishkar.com',
        approved_at: new Date('2024-01-20').toISOString(),
      },
      {
        id: 'std_002',
        first_name: 'Priya',
        last_name: 'Sharma',
        email: 'priya.sharma@gmail.com',
        phone_number: '+91 9876543211',
        date_of_birth: '2002-08-22',
        student_id: 'ECE2020045',
        address: '456 Park Avenue, Gurugram, Haryana, 122002',
        campus_id: 'GD Goenka University - Gurugram Campus',
        program_id: 'Bachelor of Technology',
        department_id: 'Electronics and Communication Engineering',
        year_of_study: 4,
        membership_type: 'Basic',
        student_photo_url: 'uploads/photos/priya_sharma_photo.jpg',
        id_card_url: 'uploads/id_cards/priya_sharma_id.jpg',
        status: 'pending',
        created_at: new Date('2024-02-01').toISOString(),
        updated_at: new Date('2024-02-01').toISOString(),
      },
      {
        id: 'std_003',
        first_name: 'Rahul',
        last_name: 'Singh',
        email: 'rahul.singh@gmail.com',
        phone_number: '+91 9876543212',
        date_of_birth: '2001-12-03',
        student_id: 'ME2019078',
        address: '789 Industrial Area, Gurugram, Haryana, 122003',
        campus_id: 'GD Goenka University - Gurugram Campus',
        program_id: 'Bachelor of Technology',
        department_id: 'Mechanical Engineering',
        year_of_study: 4,
        membership_type: 'Basic',
        student_photo_url: 'uploads/photos/rahul_singh_photo.jpg',
        id_card_url: 'uploads/id_cards/rahul_singh_id.jpg',
        status: 'rejected',
        created_at: new Date('2024-01-10').toISOString(),
        updated_at: new Date('2024-01-25').toISOString(),
        rejected_reason: 'Incomplete documentation submitted',
      },
      {
        id: 'std_004',
        first_name: 'Sneha',
        last_name: 'Patel',
        email: 'sneha.patel@gmail.com',
        phone_number: '+91 9876543213',
        date_of_birth: '2002-11-28',
        student_id: 'IT2021156',
        address: '321 Tech Park, Gurugram, Haryana, 122004',
        campus_id: 'GD Goenka University - Gurugram Campus',
        program_id: 'Bachelor of Technology',
        department_id: 'Information Technology',
        year_of_study: 3,
        membership_type: 'Premium',
        student_photo_url: 'uploads/photos/sneha_patel_photo.jpg',
        id_card_url: 'uploads/id_cards/sneha_patel_id.jpg',
        status: 'approved',
        created_at: new Date('2024-01-28').toISOString(),
        updated_at: new Date('2024-02-05').toISOString(),
        approved_by: 'admin@gdgoenka.ac.in',
        approved_at: new Date('2024-02-05').toISOString(),
      },
      {
        id: 'std_005',
        first_name: 'Vikram',
        last_name: 'Gupta',
        email: 'vikram.gupta@gmail.com',
        phone_number: '+91 9876543214',
        date_of_birth: '2001-07-18',
        student_id: 'CSE2020089',
        address: '654 Innovation Hub, Gurugram, Haryana, 122005',
        campus_id: 'GD Goenka University - Gurugram Campus',
        program_id: 'Master of Technology',
        department_id: 'Computer Science Engineering',
        year_of_study: 2,
        membership_type: 'Alumni',
        student_photo_url: 'uploads/photos/vikram_gupta_photo.jpg',
        id_card_url: 'uploads/id_cards/vikram_gupta_id.jpg',
        status: 'pending',
        created_at: new Date('2024-02-10').toISOString(),
        updated_at: new Date('2024-02-10').toISOString(),
      },
    ];

    return mockStudents;
  }

  // Initialize with mock data if no data exists
  static initializeData(): void {
    const existingData = localStorage.getItem(this.STORAGE_KEY);
    if (!existingData) {
      const mockData = this.generateMockData();
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(mockData));
      this.updateStats();
    }
  }

  // Get all students with optional filtering
  static async getStudents(filters?: StudentFilters): Promise<{ data: Student[]; error: Error | null }> {
    try {
      // Authentication disabled - allow all access

      this.initializeData();
      
      const data = localStorage.getItem(this.STORAGE_KEY);
      let students: Student[] = data ? JSON.parse(data) : [];

      // Backward-compat mapping for UI fields used elsewhere
      const augmented = students.map((s: any) => ({
        ...s,
        // legacy/computed fields for existing UI
        full_name: `${s.first_name ?? ''} ${s.last_name ?? ''}`.trim(),
        phone: s.phone_number ?? '',
        course: s.program_id ?? '',
        year: s.year_of_study != null ? String(s.year_of_study) : '',
        branch: s.department_id ?? '',
        college: s.campus_id ?? '',
        project_title: s.project_title ?? '',
      }));
      let studentsAny: any[] = augmented;

      // Apply filters
      if (filters) {
        studentsAny = studentsAny.filter(student => {
          if (filters.search) {
            const searchLower = filters.search.toLowerCase();
            const searchMatch = 
              (student.full_name || '').toLowerCase().includes(searchLower) ||
              (student.email || '').toLowerCase().includes(searchLower) ||
              (student.student_id || '').toLowerCase().includes(searchLower) ||
              (student.project_title || '').toLowerCase().includes(searchLower) ||
              (student.college || '').toLowerCase().includes(searchLower);
            
            if (!searchMatch) return false;
          }

          if (filters.status && student.status !== filters.status) return false;
          if (filters.membership_type && student.membership_type !== filters.membership_type) return false;
          if (filters.course && student.course !== filters.course) return false;
          if (filters.year && student.year !== filters.year) return false;
          if (filters.branch && student.branch !== filters.branch) return false;

          if (filters.dateFrom) {
            const studentDate = new Date(student.created_at);
            const fromDate = new Date(filters.dateFrom);
            if (studentDate < fromDate) return false;
          }

          if (filters.dateTo) {
            const studentDate = new Date(student.created_at);
            const toDate = new Date(filters.dateTo);
            if (studentDate > toDate) return false;
          }

          return true;
        });
      }

      // Sort by most recent first
      studentsAny.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      return { data: studentsAny as unknown as Student[], error: null };
    } catch (error) {
      return { data: [], error: error as Error };
    }
  }

  // Get single student
  static async getStudent(id: string): Promise<{ data: Student | null; error: Error | null }> {
    try {
      const { data: students, error } = await this.getStudents();
      if (error) return { data: null, error };

      const student = students.find(s => s.id === id);
      return { data: student || null, error: null };
    } catch (error) {
      return { data: null, error: error as Error };
    }
  }

  // Create student
  static async createStudent(studentData: Omit<Student, 'id' | 'created_at' | 'updated_at'>): Promise<{ data: Student | null; error: Error | null }> {
    try {
      // Authentication disabled - allow all access

      this.initializeData();
      
      const data = localStorage.getItem(this.STORAGE_KEY);
      const students: Student[] = data ? JSON.parse(data) : [];

      const newStudent: Student = {
        ...studentData,
        id: `std_${Date.now()}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      students.push(newStudent);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(students));
      this.updateStats();

      return { data: newStudent, error: null };
    } catch (error) {
      return { data: null, error: error as Error };
    }
  }

  // Update student
  static async updateStudent(id: string, updates: Partial<Student>): Promise<{ data: Student | null; error: Error | null }> {
    try {
      // Authentication disabled - allow all access

      const data = localStorage.getItem(this.STORAGE_KEY);
      const students: Student[] = data ? JSON.parse(data) : [];

      const studentIndex = students.findIndex(s => s.id === id);
      if (studentIndex === -1) {
        return { data: null, error: new Error('Student not found') };
      }

      const updatedStudent = {
        ...students[studentIndex],
        ...updates,
        updated_at: new Date().toISOString(),
      };

      // Add approval/rejection metadata
      if (updates.status === 'approved' && students[studentIndex].status !== 'approved') {
        updatedStudent.approved_by = 'admin@local.dev';
        updatedStudent.approved_at = new Date().toISOString();
      }

      students[studentIndex] = updatedStudent;
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(students));
      this.updateStats();

      return { data: updatedStudent, error: null };
    } catch (error) {
      return { data: null, error: error as Error };
    }
  }

  // Delete student
  static async deleteStudent(id: string): Promise<{ error: Error | null }> {
    try {
      // Authentication disabled - allow all access

      const data = localStorage.getItem(this.STORAGE_KEY);
      const students: Student[] = data ? JSON.parse(data) : [];

      const filteredStudents = students.filter(s => s.id !== id);
      
      if (filteredStudents.length === students.length) {
        return { error: new Error('Student not found') };
      }

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredStudents));
      this.updateStats();

      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  }

  // Get statistics
  static getStats(): StudentStats {
    this.initializeData();
    
    const data = localStorage.getItem(this.STORAGE_KEY);
    const students: Student[] = data ? JSON.parse(data) : [];

    const stats: StudentStats = {
      total: students.length,
      pending: students.filter(s => s.status === 'pending').length,
      approved: students.filter(s => s.status === 'approved').length,
      rejected: students.filter(s => s.status === 'rejected').length,
      individual: students.length, // All students are individual
    };

    return stats;
  }

  // Update statistics cache
  private static updateStats(): void {
    const stats = this.getStats();
    localStorage.setItem(this.STATS_KEY, JSON.stringify(stats));
  }

  // Bulk operations
  static async bulkUpdateStatus(ids: string[], status: 'approved' | 'rejected', rejectionReason?: string): Promise<{ error: Error | null }> {
    try {
      // Authentication disabled - allow all access

      const data = localStorage.getItem(this.STORAGE_KEY);
      const students: Student[] = data ? JSON.parse(data) : [];

      students.forEach(student => {
        if (ids.includes(student.id)) {
          student.status = status;
          student.updated_at = new Date().toISOString();
          
          if (status === 'approved') {
            student.approved_by = 'admin@local.dev';
            student.approved_at = new Date().toISOString();
          } else if (status === 'rejected' && rejectionReason) {
            student.rejected_reason = rejectionReason;
          }
        }
      });

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(students));
      this.updateStats();

      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  }

  // Export to CSV aligned with form fields
  static exportToCSV(students: Student[]): string {
    const headers = [
      'ID', 'First Name', 'Last Name', 'Email', 'Phone Number', 'Date of Birth', 'Student ID', 'Address',
      'Campus', 'Program', 'Department', 'Year of Study', 'Membership Type',
      'Status', 'Created At', 'Updated At', 'Approved By', 'Approved At', 'Rejected Reason',
      'Student Photo URL', 'ID Card URL'
    ];

    const csvContent = [
      headers.join(','),
      ...students.map((s: any) => [
        s.id,
        `"${s.first_name || ''}"`,
        `"${s.last_name || ''}"`,
        s.email || '',
        `"${s.phone_number || ''}"`,
        s.date_of_birth || '',
        s.student_id || '',
        `"${(s.address || '').replace(/"/g, '""')}"`,
        `"${s.campus_id || ''}"`,
        `"${s.program_id || ''}"`,
        `"${s.department_id || ''}"`,
        s.year_of_study != null ? s.year_of_study : '',
        `"${s.membership_type || ''}"`,
        s.status,
        s.created_at,
        s.updated_at,
        s.approved_by || '',
        s.approved_at || '',
        `"${(s.rejected_reason || '').replace(/"/g, '""')}"`,
        s.student_photo_url || '',
        s.id_card_url || ''
      ].join(','))
    ].join('\n');

    return csvContent;
  }

  // Get unique filter options
  static getFilterOptions(): {
    courses: string[];
    years: string[];
    branches: string[];
    statuses: string[];
    membershipTypes: string[];
  } {
    this.initializeData();
    
    const data = localStorage.getItem(this.STORAGE_KEY);
    const students: Student[] = data ? JSON.parse(data) : [];

    return {
      courses: [...new Set(students.map(s => s.course).filter(Boolean))],
      years: [...new Set(students.map(s => s.year).filter(Boolean))].sort(),
      branches: [...new Set(students.map(s => s.branch).filter(Boolean))],
      statuses: ['pending', 'approved', 'rejected'],
      membershipTypes: ['individual', 'team'],
    };
  }
}

export default StudentService;
