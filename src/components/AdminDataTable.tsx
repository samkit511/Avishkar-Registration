import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { 
  Search, Filter, Download, Plus, Edit, Trash2, Eye, 
  ChevronUp, ChevronDown, MoreHorizontal, CheckCircle, 
  XCircle, Clock, Users, FileText, Calendar, ArrowUpDown
} from 'lucide-react';
import StudentService, { Student, StudentFilters, StudentStats } from '@/lib/studentService';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// Form schemas
// Step 1: Extend schema to include new registration fields while keeping legacy ones for compatibility.
const studentFormSchema = z.object({
  // New schema fields (added, mostly optional for gradual migration)
  first_name: z.string().min(1).optional(),
  last_name: z.string().min(1).optional(),
  phone_number: z.string().optional(),
  date_of_birth: z.string().optional(),
  address: z.string().optional(),
  campus_id: z.string().optional(),
  program_id: z.string().optional(),
  year_of_study: z.string().optional(),
  department_id: z.string().optional(),

  // Document upload fields
  photo_file: z.any().optional(),
  id_card_file: z.any().optional(),
  payment_screenshot: z.any().optional(),

  // Legacy fields (kept temporarily to avoid breaking current UI)
  full_name: z.string().min(2, { message: "Name must be at least 2 characters" }).optional(),
  email: z.string().email({ message: "Invalid email address" }),
  phone: z.string().optional(),
  student_id: z.string().optional(),
  course: z.string().optional(),
  year: z.string().optional(),
  branch: z.string().optional(),
  college: z.string().optional(),
  // Removed status field to prevent bias - will default to 'pending'
  membership_type: z.enum(['individual', 'team']).optional(),
  team_name: z.string().optional(),
  team_size: z.coerce.number().optional(),
  project_title: z.string().optional(),
  project_description: z.string().optional(),
  technologies: z.string().optional(),
  github_url: z.string().url().optional().or(z.literal('')),
  linkedin_url: z.string().url().optional().or(z.literal('')),
});

type StudentFormData = z.infer<typeof studentFormSchema>;

interface AdminDataTableProps {
  className?: string;
}

export const AdminDataTable: React.FC<AdminDataTableProps> = ({ className }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [stats, setStats] = useState<StudentStats>({ total: 0, pending: 0, approved: 0, rejected: 0, individual: 0, team: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  
  // Modal states
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [bulkActionModalOpen, setBulkActionModalOpen] = useState(false);
  
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);
  const [bulkAction, setBulkAction] = useState<'approve' | 'reject' | 'delete' | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  
  // Filters and sorting
  const [filters, setFilters] = useState<StudentFilters>({});
  const [sortField, setSortField] = useState<keyof Student>('created_at');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);

  // Filter options
  const [filterOptions, setFilterOptions] = useState({
    courses: [] as string[],
    years: [] as string[],
    branches: [] as string[],
    statuses: [] as string[],
    membershipTypes: [] as string[]
  });

  const form = useForm<StudentFormData>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: {
      membership_type: 'individual'
    }
  });

  // Load data
  const loadData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const { data, error: studentError } = await StudentService.getStudents();
      if (studentError) {
        setError(studentError.message);
        return;
      }
      
      setStudents(data);
      setStats(StudentService.getStats());
      setFilterOptions(StudentService.getFilterOptions());
    } catch (err) {
      setError('Failed to load student data');
      console.error('Error loading students:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Apply filters and sorting
  useEffect(() => {
    let result = [...students];

    // Apply filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        if (key === 'search') {
          const searchLower = value.toLowerCase();
          // Step 7: Updated search to include new fields
          result = result.filter(student =>
            // New fields
            student.first_name?.toLowerCase().includes(searchLower) ||
            student.last_name?.toLowerCase().includes(searchLower) ||
            student.phone_number?.toLowerCase().includes(searchLower) ||
            student.address?.toLowerCase().includes(searchLower) ||
            student.campus_id?.toLowerCase().includes(searchLower) ||
            student.program_id?.toLowerCase().includes(searchLower) ||
            student.year_of_study?.toLowerCase().includes(searchLower) ||
            student.department_id?.toLowerCase().includes(searchLower) ||
            
            // Legacy fields for backward compatibility
            student.full_name?.toLowerCase().includes(searchLower) ||
            student.email?.toLowerCase().includes(searchLower) ||
            student.student_id?.toLowerCase().includes(searchLower) ||
            student.project_title?.toLowerCase().includes(searchLower) ||
            student.college?.toLowerCase().includes(searchLower) ||
            student.phone?.toLowerCase().includes(searchLower)
          );
        } else {
          result = result.filter(student => 
            student[key as keyof Student] === value
          );
        }
      }
    });

    // Apply sorting
    result.sort((a, b) => {
      const aVal = a[sortField] || '';
      const bVal = b[sortField] || '';
      
      let comparison = 0;
      if (aVal < bVal) comparison = -1;
      if (aVal > bVal) comparison = 1;
      
      return sortDirection === 'asc' ? comparison : -comparison;
    });

    setFilteredStudents(result);
    setCurrentPage(1);
  }, [students, filters, sortField, sortDirection]);

  // Pagination
  const paginatedStudents = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredStudents.slice(startIndex, startIndex + pageSize);
  }, [filteredStudents, currentPage, pageSize]);

  const totalPages = Math.ceil(filteredStudents.length / pageSize);

  // Status badge
  const getStatusBadge = (status: string) => {
    const variants = {
      pending: { variant: 'warning' as const, icon: Clock },
      approved: { variant: 'success' as const, icon: CheckCircle },
      rejected: { variant: 'destructive' as const, icon: XCircle }
    };
    
    const { variant, icon: Icon } = variants[status as keyof typeof variants] || variants.pending;
    
    return (
      <Badge variant={variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  // Handle sorting
  const handleSort = (field: keyof Student) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Selection handlers
  const handleSelectStudent = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedStudents([...selectedStudents, id]);
    } else {
      setSelectedStudents(selectedStudents.filter(sid => sid !== id));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedStudents(paginatedStudents.map(s => s.id));
    } else {
      setSelectedStudents([]);
    }
  };

  // CRUD operations
  const handleCreate = async (data: StudentFormData) => {
    try {
      const technologies = data.technologies ? data.technologies.split(',').map(t => t.trim()) : [];
      
      // Step 5a: Map new schema to StudentService format
      const studentData = {
        // Build full_name from first_name and last_name for backward compatibility
        full_name: `${data.first_name || ''} ${data.last_name || ''}`.trim(),
        email: data.email,
        
        // Map new fields
        first_name: data.first_name,
        last_name: data.last_name,
        phone_number: data.phone_number,
        date_of_birth: data.date_of_birth,
        address: data.address,
        campus_id: data.campus_id,
        program_id: data.program_id,
        year_of_study: data.year_of_study,
        department_id: data.department_id,
        
        // Legacy fields for backward compatibility
        phone: data.phone_number || data.phone || undefined,
        student_id: data.student_id || undefined,
        year: data.year_of_study || data.year || undefined,
        status: 'pending', // Always set to pending to prevent bias
        membership_type: data.membership_type || undefined,
        team_name: data.team_name || undefined,
        team_size: data.team_size || undefined,
        project_title: data.project_title || undefined,
        project_description: data.project_description || undefined,
        technologies,
        github_url: data.github_url || undefined,
        linkedin_url: data.linkedin_url || undefined,
      };
      
      const { error } = await StudentService.createStudent(studentData);
      
      if (error) {
        setError(error.message);
      } else {
        setCreateModalOpen(false);
        form.reset();
        loadData();
      }
    } catch (err) {
      setError('Failed to create student');
    }
  };

  const handleUpdate = async (data: StudentFormData) => {
    if (!currentStudent) return;
    
    try {
      const technologies = data.technologies ? data.technologies.split(',').map(t => t.trim()) : [];
      
      // Step 5b: Map new schema to StudentService format for updates
      const updateData = {
        // Build full_name from first_name and last_name for backward compatibility
        full_name: `${data.first_name || ''} ${data.last_name || ''}`.trim(),
        email: data.email,
        
        // Map new fields
        first_name: data.first_name,
        last_name: data.last_name,
        phone_number: data.phone_number,
        date_of_birth: data.date_of_birth,
        address: data.address,
        campus_id: data.campus_id,
        program_id: data.program_id,
        year_of_study: data.year_of_study,
        department_id: data.department_id,
        
        // Legacy fields for backward compatibility
        phone: data.phone_number || data.phone || undefined,
        student_id: data.student_id || undefined,
        year: data.year_of_study || data.year || undefined,
        // Status is managed separately through admin actions, not in create/edit forms
        membership_type: data.membership_type || undefined,
        team_name: data.team_name || undefined,
        team_size: data.team_size || undefined,
        project_title: data.project_title || undefined,
        project_description: data.project_description || undefined,
        technologies,
        github_url: data.github_url || undefined,
        linkedin_url: data.linkedin_url || undefined,
      };
      
      const { error } = await StudentService.updateStudent(currentStudent.id, updateData);
      
      if (error) {
        setError(error.message);
      } else {
        setEditModalOpen(false);
        setCurrentStudent(null);
        form.reset();
        loadData();
      }
    } catch (err) {
      setError('Failed to update student');
    }
  };

  const handleDelete = async () => {
    if (!currentStudent) return;
    
    try {
      const { error } = await StudentService.deleteStudent(currentStudent.id);
      
      if (error) {
        setError(error.message);
      } else {
        setDeleteModalOpen(false);
        setCurrentStudent(null);
        loadData();
      }
    } catch (err) {
      setError('Failed to delete student');
    }
  };

  // Bulk operations
  const handleBulkAction = async () => {
    if (selectedStudents.length === 0 || !bulkAction) return;
    
    try {
      if (bulkAction === 'delete') {
        for (const id of selectedStudents) {
          await StudentService.deleteStudent(id);
        }
      } else {
        await StudentService.bulkUpdateStatus(
          selectedStudents, 
          bulkAction === 'approve' ? 'approved' : 'rejected',
          bulkAction === 'reject' ? rejectionReason : undefined
        );
      }
      
      setBulkActionModalOpen(false);
      setBulkAction(null);
      setRejectionReason('');
      setSelectedStudents([]);
      loadData();
    } catch (err) {
      setError('Failed to perform bulk action');
    }
  };

  // Export functions
  const handleExportCSV = () => {
    const csvContent = StudentService.exportToCSV(filteredStudents);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `avishkar_students_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleExportExcel = () => {
    // For Excel export, we'll use CSV format but with .xlsx extension
    // In a real app, you'd use a library like xlsx
    const csvContent = StudentService.exportToCSV(filteredStudents);
    const blob = new Blob([csvContent], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `avishkar_students_${new Date().toISOString().split('T')[0]}.xlsx`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // Open modals with data
  const openEditModal = (student: Student) => {
    setCurrentStudent(student);
    
    // Step 4: Map student data to new form schema
    form.reset({
      // New schema fields (map from legacy or set defaults)
      first_name: student.full_name?.split(' ')[0] || '',
      last_name: student.full_name?.split(' ').slice(1).join(' ') || '',
      phone_number: student.phone || '',
      date_of_birth: student.date_of_birth || '',
      address: student.address || '',
      campus_id: student.campus_id || '',
      program_id: student.program_id || '',
      year_of_study: student.year_of_study || student.year || '', // fallback to legacy field
      department_id: student.department_id || '',
      
      // Keep existing fields for compatibility
      email: student.email || '',
      student_id: student.student_id || '',
      // Status is not included in edit form to prevent bias
      membership_type: student.membership_type || 'individual',
      team_name: student.team_name || '',
      project_title: student.project_title || '',
      technologies: student.technologies?.join(', ') || '',
      github_url: student.github_url || '',
      linkedin_url: student.linkedin_url || '',
    });
    setEditModalOpen(true);
  };

  const openViewModal = (student: Student) => {
    setCurrentStudent(student);
    setViewModalOpen(true);
  };

  const openDeleteModal = (student: Student) => {
    setCurrentStudent(student);
    setDeleteModalOpen(true);
  };

  if (loading && students.length === 0) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
          <span className="ml-2">Loading student data...</span>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <Users className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Approved</p>
                <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Rejected</p>
                <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Individual</p>
                <p className="text-2xl font-bold">{stats.individual}</p>
              </div>
              <FileText className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Team</p>
                <p className="text-2xl font-bold">{stats.team}</p>
              </div>
              <Users className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Data Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <CardTitle>Student Registrations Management</CardTitle>
              <CardDescription>
                Manage student applications with full CRUD operations, filtering, and export capabilities
              </CardDescription>
            </div>
            
            <div className="flex gap-2 flex-wrap">
              <Button onClick={handleExportCSV} variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
              <Button onClick={handleExportExcel} variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export Excel
              </Button>
              <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Student
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
                  <div className="p-10">
                    <div className="mb-8">
                      <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shadow-lg">
                          <Plus className="h-5 w-5" />
                        </div>
                        Create New Registration
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">Add a new student registration to the system</p>
                    </div>

                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(handleCreate)} className="space-y-10">
                        {/* Personal Information Section */}
                        <div className="space-y-8">
                          <div className="flex items-center gap-4 pb-6 border-b-2 border-gray-200 dark:border-gray-700">
                            <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg">
                              <span className="font-bold text-lg">1</span>
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Personal Information</h3>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField
                              control={form.control}
                              name="first_name"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="block text-gray-700 dark:text-gray-300 font-medium mb-2">👤 First Name *</FormLabel>
                                  <FormControl>
                                    <Input 
                                      placeholder="Enter first name" 
                                      className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                      {...field} 
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="last_name"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="block text-gray-700 dark:text-gray-300 font-medium mb-2">👤 Last Name *</FormLabel>
                                  <FormControl>
                                    <Input 
                                      placeholder="Enter last name" 
                                      className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                      {...field} 
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="email"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="block text-gray-700 dark:text-gray-300 font-medium mb-2">📧 Email Address *</FormLabel>
                                  <FormControl>
                                    <Input 
                                      type="email" 
                                      placeholder="user@example.com" 
                                      className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                      {...field} 
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="phone_number"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="block text-gray-700 dark:text-gray-300 font-medium mb-2">📞 Phone Number *</FormLabel>
                                  <FormControl>
                                    <Input 
                                      placeholder="+91 99999 99999" 
                                      className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                      {...field} 
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="date_of_birth"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="block text-gray-700 dark:text-gray-300 font-medium mb-2">🎂 Date of Birth *</FormLabel>
                                  <FormControl>
                                    <Input 
                                      type="date" 
                                      className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                      {...field} 
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="student_id"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="block text-gray-700 dark:text-gray-300 font-medium mb-2">🎫 Student ID *</FormLabel>
                                  <FormControl>
                                    <Input 
                                      placeholder="S12345" 
                                      className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                      {...field} 
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="address"
                              render={({ field }) => (
                                <FormItem className="md:col-span-2">
                                  <FormLabel className="block text-gray-700 dark:text-gray-300 font-medium mb-2">🏠 Address *</FormLabel>
                                  <FormControl>
                                    <Input 
                                      placeholder="123 Main Street, City, State, PIN Code" 
                                      className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                      {...field} 
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>

                        {/* Academic Information Section */}
                        <div className="space-y-6">
                          <div className="flex items-center gap-3 pb-4 border-b border-gray-200 dark:border-gray-700">
                            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-blue-100 dark:bg-blue-900/30">
                              <span className="font-bold text-blue-600 dark:text-blue-400">2</span>
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Academic Information</h3>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField
                              control={form.control}
                              name="campus_id"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="block text-gray-700 dark:text-gray-300 font-medium mb-2">🏫 School/Institution Name *</FormLabel>
                                  <FormControl>
                                    <Input 
                                      placeholder="Enter school or institution name" 
                                      className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                      {...field} 
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="program_id"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="block text-gray-700 dark:text-gray-300 font-medium mb-2">📚 Program/Course Name *</FormLabel>
                                  <FormControl>
                                    <Input 
                                      placeholder="Enter program or course name" 
                                      className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                      {...field} 
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="department_id"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="block text-gray-700 dark:text-gray-300 font-medium mb-2">🏢 Department Name *</FormLabel>
                                  <FormControl>
                                    <Input 
                                      placeholder="Enter department name" 
                                      className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                      {...field} 
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="year_of_study"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="block text-gray-700 dark:text-gray-300 font-medium mb-2">📅 Year of Study *</FormLabel>
                                  <FormControl>
                                    <Input 
                                      type="number" 
                                      min="1" 
                                      max="5" 
                                      placeholder="1"
                                      className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                      {...field} 
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="membership_type"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="block text-gray-700 dark:text-gray-300 font-medium mb-2">⭐ Membership Type *</FormLabel>
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                      <SelectTrigger className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300">
                                        <SelectValue />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="individual">Basic Membership - TBD</SelectItem>
                                      <SelectItem value="team">Teachers Membership - Free</SelectItem>
                                      <SelectItem value="team">Alumni Membership - Free</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>

                        {/* Document Upload Section */}
                        <div className="space-y-6">
                          <div className="flex items-center gap-3 pb-4 border-b border-gray-200 dark:border-gray-700">
                            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-blue-100 dark:bg-blue-900/30">
                              <span className="font-bold text-blue-600 dark:text-blue-400">3</span>
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Document Upload</h3>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField
                              control={form.control}
                              name="photo_file"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="block text-gray-700 dark:text-gray-300 font-medium mb-2">📸 Student Photo *</FormLabel>
                                  <FormControl>
                                    <Input 
                                      type="file" 
                                      accept="image/*"
                                      className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                      {...field} 
                                    />
                                  </FormControl>
                                  <p className="text-xs text-gray-500 mt-1">Max file size: 5MB. Formats: JPG, PNG, WebP</p>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="id_card_file"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="block text-gray-700 dark:text-gray-300 font-medium mb-2">🆔 ID Card *</FormLabel>
                                  <FormControl>
                                    <Input 
                                      type="file" 
                                      accept="image/*"
                                      className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                      {...field} 
                                    />
                                  </FormControl>
                                  <p className="text-xs text-gray-500 mt-1">Max file size: 5MB. Formats: JPG, PNG, WebP</p>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="payment_screenshot"
                              render={({ field }) => (
                                <FormItem className="md:col-span-2">
                                  <FormLabel className="block text-gray-700 dark:text-gray-300 font-medium mb-2">💳 Payment Screenshot *</FormLabel>
                                  <FormControl>
                                    <Input 
                                      type="file" 
                                      accept="image/*"
                                      className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                      {...field} 
                                    />
                                  </FormControl>
                                  <p className="text-xs text-gray-500 mt-1">Max file size: 5MB. Formats: JPG, PNG, WebP</p>
                                  <div className="mt-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
                                    <div className="text-sm text-amber-700 dark:text-amber-300">
                                      <div className="font-medium mb-1">💡 Payment Required for Basic Membership</div>
                                      <div className="text-xs">Please upload a screenshot of the payment confirmation after completing the payment process.</div>
                                    </div>
                                  </div>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center pt-6 border-t border-gray-200 dark:border-gray-700">
                          <Button 
                            type="button" 
                            variant="outline" 
                            onClick={() => setCreateModalOpen(false)}
                            className="px-6 py-3 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
                          >
                            Cancel
                          </Button>
                          <Button 
                            type="submit"
                            className="px-8 py-3 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center gap-2"
                            style={{ background: 'linear-gradient(90deg, rgb(31, 50, 75) 0%, rgb(36, 53, 72) 50%, rgb(42, 63, 85) 100%)' }}
                          >
                            <Plus className="h-4 w-4" />
                            Create Registration
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {/* Filters and Search */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search students..."
                  className="pl-10"
                  value={filters.search || ''}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                />
              </div>
            </div>
            
            <div className="flex gap-2 flex-wrap">
              <Select
                value={filters.status || ''}
                onValueChange={(value) => setFilters({ ...filters, status: value || undefined })}
              >
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Statuses</SelectItem>
                  {filterOptions.statuses.map(status => (
                    <SelectItem key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={filters.membership_type || ''}
                onValueChange={(value) => setFilters({ ...filters, membership_type: value || undefined })}
              >
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Types</SelectItem>
                  {filterOptions.membershipTypes.map(type => (
                    <SelectItem key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={filters.course || ''}
                onValueChange={(value) => setFilters({ ...filters, course: value || undefined })}
              >
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Course" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Courses</SelectItem>
                  {filterOptions.courses.map(course => (
                    <SelectItem key={course} value={course}>
                      {course}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                onClick={() => setFilters({})}
                size="sm"
              >
                <Filter className="h-4 w-4 mr-2" />
                Clear
              </Button>
            </div>
          </div>

          {/* Bulk Actions */}
          {selectedStudents.length > 0 && (
            <div className="flex items-center gap-2 mb-4 p-3 bg-muted rounded-lg">
              <span className="text-sm font-medium">
                {selectedStudents.length} student{selectedStudents.length > 1 ? 's' : ''} selected
              </span>
              <div className="flex gap-2 ml-auto">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setBulkAction('approve');
                    setBulkActionModalOpen(true);
                  }}
                >
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setBulkAction('reject');
                    setBulkActionModalOpen(true);
                  }}
                >
                  <XCircle className="h-4 w-4 mr-1" />
                  Reject
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setBulkAction('delete');
                    setBulkActionModalOpen(true);
                  }}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </Button>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Data Table */}
          <div className="border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="p-3 text-left">
                      <Checkbox
                        checked={selectedStudents.length === paginatedStudents.length && paginatedStudents.length > 0}
                        onCheckedChange={handleSelectAll}
                      />
                    </th>
                    <th className="p-3 text-left">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSort('first_name')}
                        className="font-medium -ml-3"
                      >
                        Name
                        <ArrowUpDown className="ml-1 h-3 w-3" />
                      </Button>
                    </th>
                    <th className="p-3 text-left">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSort('email')}
                        className="font-medium -ml-3"
                      >
                        Email
                        <ArrowUpDown className="ml-1 h-3 w-3" />
                      </Button>
                    </th>
                    <th className="p-3 text-left">Phone</th>
                    <th className="p-3 text-left">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSort('status')}
                        className="font-medium -ml-3"
                      >
                        Status
                        <ArrowUpDown className="ml-1 h-3 w-3" />
                      </Button>
                    </th>
                    <th className="p-3 text-left">Academic</th>
                    <th className="p-3 text-left">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSort('created_at')}
                        className="font-medium -ml-3"
                      >
                        Created
                        <ArrowUpDown className="ml-1 h-3 w-3" />
                      </Button>
                    </th>
                    <th className="p-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedStudents.map((student) => (
                    <tr key={student.id} className="border-t hover:bg-muted/25">
                      <td className="p-3">
                        <Checkbox
                          checked={selectedStudents.includes(student.id)}
                          onCheckedChange={(checked) => handleSelectStudent(student.id, checked as boolean)}
                        />
                      </td>
                      <td className="p-3">
                        <div>
                          <div className="font-medium">
                            {student.first_name && student.last_name ? 
                              `${student.first_name} ${student.last_name}` : 
                              student.full_name || 'N/A'
                            }
                          </div>
                          <div className="text-sm text-muted-foreground">{student.student_id || 'No ID'}</div>
                        </div>
                      </td>
                      <td className="p-3 text-sm">{student.email}</td>
                      <td className="p-3 text-sm">
                        {student.phone_number || student.phone || 'N/A'}
                      </td>
                      <td className="p-3">{getStatusBadge(student.status)}</td>
                      <td className="p-3 text-sm">
                        <div>
                          <div className="font-medium">
                            {student.program_id || student.course || 'N/A'}
                          </div>
                          <div className="text-muted-foreground">
                            {student.year_of_study || student.year || 'N/A'} • {student.department_id || 'No Dept'}
                          </div>
                          {student.campus_id && (
                            <div className="text-xs text-muted-foreground">
                              Campus: {student.campus_id}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-3 text-sm text-muted-foreground">
                        {new Date(student.created_at).toLocaleDateString()}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openViewModal(student)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openEditModal(student)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openDeleteModal(student)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <div className="text-sm text-muted-foreground">
                Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, filteredStudents.length)} of {filteredStudents.length} entries
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <Button
                        key={pageNum}
                        size="sm"
                        variant={currentPage === pageNum ? "default" : "outline"}
                        onClick={() => setCurrentPage(pageNum)}
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                </div>
                
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Student Modal */}
      <Dialog open={viewModalOpen} onOpenChange={setViewModalOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Student Details</DialogTitle>
            <DialogDescription>
              Complete information for {currentStudent?.full_name}
            </DialogDescription>
          </DialogHeader>
          
          {currentStudent && (
            <div className="space-y-4">
              {/* Step 6: Updated view modal to show new field structure */}
              {/* Name Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">First Name</label>
                  <p className="text-sm">{currentStudent.first_name || currentStudent.full_name?.split(' ')[0] || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Last Name</label>
                  <p className="text-sm">{currentStudent.last_name || currentStudent.full_name?.split(' ').slice(1).join(' ') || 'N/A'}</p>
                </div>
              </div>
              
              {/* Contact Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Email</label>
                  <p className="text-sm">{currentStudent.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Phone Number</label>
                  <p className="text-sm">{currentStudent.phone_number || currentStudent.phone || 'N/A'}</p>
                </div>
              </div>

              {/* Personal Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Date of Birth</label>
                  <p className="text-sm">{currentStudent.date_of_birth || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Student ID</label>
                  <p className="text-sm">{currentStudent.student_id || 'N/A'}</p>
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">Address</label>
                <p className="text-sm">{currentStudent.address || 'N/A'}</p>
              </div>

              {/* Academic Information */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Campus ID</label>
                  <p className="text-sm">{currentStudent.campus_id || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Program ID</label>
                  <p className="text-sm">{currentStudent.program_id || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Year of Study</label>
                  <p className="text-sm">{currentStudent.year_of_study || currentStudent.year || 'N/A'}</p>
                </div>
              </div>

              {/* Department and Status */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Department ID</label>
                  <p className="text-sm">{currentStudent.department_id || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Status</label>
                  <div className="mt-1">{getStatusBadge(currentStudent.status)}</div>
                </div>
              </div>

              {/* Legacy fields for compatibility */}
              {(currentStudent.course || currentStudent.branch || currentStudent.college) && (
                <div className="border-t pt-4">
                  <h4 className="text-sm font-medium text-muted-foreground mb-3">Legacy Information</h4>
                  <div className="grid grid-cols-3 gap-4">
                    {currentStudent.course && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Course</label>
                        <p className="text-sm">{currentStudent.course}</p>
                      </div>
                    )}
                    {currentStudent.branch && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Branch</label>
                        <p className="text-sm">{currentStudent.branch}</p>
                      </div>
                    )}
                    {currentStudent.college && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">College</label>
                        <p className="text-sm">{currentStudent.college}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {currentStudent.project_title && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Project Title</label>
                  <p className="text-sm">{currentStudent.project_title}</p>
                </div>
              )}

              {currentStudent.project_description && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Project Description</label>
                  <p className="text-sm">{currentStudent.project_description}</p>
                </div>
              )}

              {currentStudent.technologies && currentStudent.technologies.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Technologies</label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {currentStudent.technologies.map((tech, index) => (
                      <Badge key={index} variant="secondary">{tech}</Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Created At</label>
                  <p className="text-sm">{new Date(currentStudent.created_at).toLocaleString()}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Updated At</label>
                  <p className="text-sm">{new Date(currentStudent.updated_at).toLocaleString()}</p>
                </div>
              </div>

              {currentStudent.approved_by && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Approved By</label>
                    <p className="text-sm">{currentStudent.approved_by}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Approved At</label>
                    <p className="text-sm">
                      {currentStudent.approved_at ? new Date(currentStudent.approved_at).toLocaleString() : 'N/A'}
                    </p>
                  </div>
                </div>
              )}

              {currentStudent.rejected_reason && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Rejection Reason</label>
                  <p className="text-sm text-red-600">{currentStudent.rejected_reason}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Student Modal */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Student</DialogTitle>
            <DialogDescription>
              Update student registration information
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleUpdate)} className="space-y-4">
              {/* Step 3: Updated edit form fields to match new registration schema */}
              {/* Name Fields */}
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="first_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>First Name*</FormLabel>
                      <FormControl>
                        <Input placeholder="John" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="last_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last Name*</FormLabel>
                      <FormControl>
                        <Input placeholder="Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              {/* Contact Information */}
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email*</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="john@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone_number"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="+91 9876543210" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Personal Information */}
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="date_of_birth"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date of Birth</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="student_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Student ID</FormLabel>
                      <FormControl>
                        <Input placeholder="CSE2021001" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Address */}
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Input placeholder="Street Address, City, State, PIN" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Academic Information */}
              <div className="grid grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="campus_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Campus ID</FormLabel>
                      <FormControl>
                        <Input placeholder="MAIN_CAMPUS" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="program_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Program ID</FormLabel>
                      <FormControl>
                        <Input placeholder="BTECH_CS" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="year_of_study"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Year of Study</FormLabel>
                      <FormControl>
                        <Input placeholder="2021" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Department and Status */}
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="department_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Department ID</FormLabel>
                      <FormControl>
                        <Input placeholder="CS" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status*</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="approved">Approved</SelectItem>
                          <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Optional project-related fields (keeping for compatibility) */}
              <FormField
                control={form.control}
                name="project_title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Project Title</FormLabel>
                    <FormControl>
                      <Input placeholder="AI-Based Healthcare System" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setEditModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Update Student</Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Student</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong>{currentStudent?.full_name}</strong>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bulk Action Modal */}
      <Dialog open={bulkActionModalOpen} onOpenChange={setBulkActionModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {bulkAction === 'approve' && 'Approve Students'}
              {bulkAction === 'reject' && 'Reject Students'}
              {bulkAction === 'delete' && 'Delete Students'}
            </DialogTitle>
            <DialogDescription>
              {bulkAction === 'approve' && `Approve ${selectedStudents.length} selected student(s)?`}
              {bulkAction === 'reject' && `Reject ${selectedStudents.length} selected student(s)?`}
              {bulkAction === 'delete' && `Delete ${selectedStudents.length} selected student(s)? This action cannot be undone.`}
            </DialogDescription>
          </DialogHeader>
          
          {bulkAction === 'reject' && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Rejection Reason</label>
              <Input
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Please provide a reason for rejection..."
              />
            </div>
          )}
          
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setBulkActionModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant={bulkAction === 'delete' ? 'destructive' : 'default'}
              onClick={handleBulkAction}
              disabled={bulkAction === 'reject' && !rejectionReason.trim()}
            >
              {bulkAction === 'approve' && 'Approve All'}
              {bulkAction === 'reject' && 'Reject All'}
              {bulkAction === 'delete' && 'Delete All'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
