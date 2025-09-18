import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Search, Eye, Edit, Trash2, Plus, Download } from 'lucide-react';
import StudentService, { Student, StudentStats } from '@/lib/studentService';

interface AdminDataTableSimpleProps {
  className?: string;
}

export const AdminDataTableSimple: React.FC<AdminDataTableSimpleProps> = ({ className }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [stats, setStats] = useState<StudentStats>({ total: 0, pending: 0, approved: 0, rejected: 0, individual: 0, team: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal states
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);
  
  // Form data for editing/creating
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    date_of_birth: '',
    student_id: '',
    address: '',
    campus_id: '',
    program_id: '',
    department_id: '',
    year_of_study: 1,
    membership_type: 'Basic',
    status: 'pending' as const
  });

  // Load data
  const loadData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('Loading students...');
      const { data, error: studentError } = await StudentService.getStudents();
      console.log('Loaded:', data, 'Error:', studentError);
      
      if (studentError) {
        setError(studentError.message);
        return;
      }
      
      setStudents(data);
      setStats(StudentService.getStats());
    } catch (err) {
      console.error('Error loading students:', err);
      setError('Failed to load student data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter students based on search
  const filteredStudents = students.filter(student =>
    student.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (student.project_title && student.project_title.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Status badge
  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { variant: 'warning' as const, color: 'bg-yellow-100 text-yellow-800' },
      approved: { variant: 'success' as const, color: 'bg-green-100 text-green-800' },
      rejected: { variant: 'destructive' as const, color: 'bg-red-100 text-red-800' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    
    return (
      <span className={`px-2 py-1 rounded text-xs font-semibold ${config.color}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  // CRUD Operations
  const handleCreate = async () => {
    try {
      const { error } = await StudentService.createStudent({
        ...formData,
        technologies: formData.project_description ? ['React', 'Node.js'] : []
      });
      
      if (error) {
        setError(error.message);
      } else {
        setCreateModalOpen(false);
        resetForm();
        loadData(); // Refresh data
      }
    } catch (err) {
      setError('Failed to create student');
    }
  };
  
  const handleUpdate = async () => {
    if (!currentStudent) return;
    
    try {
      const { error } = await StudentService.updateStudent(currentStudent.id, formData);
      
      if (error) {
        setError(error.message);
      } else {
        setEditModalOpen(false);
        setCurrentStudent(null);
        resetForm();
        loadData(); // Refresh data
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
        loadData(); // Refresh data
      }
    } catch (err) {
      setError('Failed to delete student');
    }
  };
  
  // Helper functions
  const resetForm = () => {
    setFormData({
      first_name: '',
      last_name: '',
      email: '',
      phone_number: '',
      date_of_birth: '',
      student_id: '',
      address: '',
      campus_id: '',
      program_id: '',
      department_id: '',
      year_of_study: 1,
      membership_type: 'Basic',
      status: 'pending'
    });
  };
  
  const openEditModal = (student: Student) => {
    setCurrentStudent(student);
    setFormData({
      first_name: (student as any).first_name || '',
      last_name: (student as any).last_name || '',
      email: student.email,
      phone_number: (student as any).phone_number || '',
      date_of_birth: (student as any).date_of_birth || '',
      student_id: student.student_id || '',
      address: (student as any).address || '',
      campus_id: (student as any).campus_id || '',
      program_id: (student as any).program_id || '',
      department_id: (student as any).department_id || '',
      year_of_study: (student as any).year_of_study || 1,
      membership_type: student.membership_type || 'Basic',
      status: student.status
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
  
  const handleExportCSV = () => {
    const csvContent = StudentService.exportToCSV(filteredStudents);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `students_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-8 text-center">
          <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Loading student data...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-sm font-medium text-gray-600">Total</p>
              <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-sm font-medium text-gray-600">Approved</p>
              <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-sm font-medium text-gray-600">Rejected</p>
              <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Data Table */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Student Management - Simple Version</CardTitle>
              <CardDescription>
                Simplified view of student registrations ({filteredStudents.length} students)
              </CardDescription>
            </div>
            
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={handleExportCSV}>
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
              <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" onClick={() => resetForm()}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Student
                  </Button>
                </DialogTrigger>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              <strong>Error:</strong> {error}
            </div>
          )}

          {/* Search */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search students..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3 font-medium">Name</th>
                  <th className="text-left p-3 font-medium">Email</th>
                  <th className="text-left p-3 font-medium">Status</th>
                  <th className="text-left p-3 font-medium">Course</th>
                  <th className="text-left p-3 font-medium">Project</th>
                  <th className="text-left p-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-gray-500">
                      {searchTerm ? 'No students match your search' : 'No students found'}
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => (
                    <tr key={student.id} className="border-b hover:bg-gray-50">
                      <td className="p-3">
                        <div>
                          <div className="font-medium text-gray-900">{student.full_name}</div>
                          <div className="text-sm text-gray-500">{student.student_id}</div>
                        </div>
                      </td>
                      <td className="p-3 text-sm">{student.email}</td>
                      <td className="p-3">{getStatusBadge(student.status)}</td>
                      <td className="p-3 text-sm">
                        {student.course ? (
                          <div>
                            <div>{student.course}</div>
                            <div className="text-gray-500">{student.year}</div>
                          </div>
                        ) : (
                          'N/A'
                        )}
                      </td>
                      <td className="p-3 text-sm max-w-48">
                        {student.project_title ? (
                          <div className="truncate" title={student.project_title}>
                            {student.project_title}
                          </div>
                        ) : (
                          'N/A'
                        )}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="ghost" title="View Details" onClick={() => openViewModal(student)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost" title="Edit" onClick={() => openEditModal(student)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost" title="Delete" onClick={() => openDeleteModal(student)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </CardContent>
      </Card>
      
      {/* Create Student Modal */}
      <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white">Add New Student</DialogTitle>
            <DialogDescription className="text-gray-600 dark:text-gray-400">Create a new student registration record</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            {/* Personal Information */}
            <div>
              <Label htmlFor="create-first-name" className="text-gray-700 dark:text-gray-300">👤 First Name *</Label>
              <Input
                id="create-first-name"
                value={formData.first_name}
                onChange={(e) => setFormData({...formData, first_name: e.target.value})}
                placeholder="Enter your first name"
              />
            </div>
            <div>
              <Label htmlFor="create-last-name" className="text-gray-700 dark:text-gray-300">👤 Last Name *</Label>
              <Input
                id="create-last-name"
                value={formData.last_name}
                onChange={(e) => setFormData({...formData, last_name: e.target.value})}
                placeholder="Enter your last name"
              />
            </div>
            <div>
              <Label htmlFor="create-email" className="text-gray-700 dark:text-gray-300">📧 Email Address *</Label>
              <Input
                id="create-email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="your.email@example.com"
              />
            </div>
            <div>
              <Label htmlFor="create-phone" className="text-gray-700 dark:text-gray-300">📞 Phone Number *</Label>
              <Input
                id="create-phone"
                value={formData.phone_number}
                onChange={(e) => setFormData({...formData, phone_number: e.target.value})}
                placeholder="+91 99999 99999"
              />
            </div>
            <div>
              <Label htmlFor="create-dob" className="text-gray-700 dark:text-gray-300">🎂 Date of Birth *</Label>
              <Input
                id="create-dob"
                type="date"
                value={formData.date_of_birth}
                onChange={(e) => setFormData({...formData, date_of_birth: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="create-student-id" className="text-gray-700 dark:text-gray-300">🎫 Student ID *</Label>
              <Input
                id="create-student-id"
                value={formData.student_id}
                onChange={(e) => setFormData({...formData, student_id: e.target.value})}
                placeholder="S12345"
              />
            </div>
            <div className="col-span-2">
              <Label htmlFor="create-address" className="text-gray-700 dark:text-gray-300">🏠 Address *</Label>
              <Input
                id="create-address"
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                placeholder="123 Main Street, City, State, PIN Code"
              />
            </div>
            {/* Academic Information */}
            <div>
              <Label htmlFor="create-campus" className="text-gray-700 dark:text-gray-300">🏫 School/Institution Name *</Label>
              <Input
                id="create-campus"
                value={formData.campus_id}
                onChange={(e) => setFormData({...formData, campus_id: e.target.value})}
                placeholder="GD Goenka University - Gurugram Campus"
              />
            </div>
            <div>
              <Label htmlFor="create-program" className="text-gray-700 dark:text-gray-300">📚 Program/Course Name *</Label>
              <Input
                id="create-program"
                value={formData.program_id}
                onChange={(e) => setFormData({...formData, program_id: e.target.value})}
                placeholder="Bachelor of Technology"
              />
            </div>
            <div>
              <Label htmlFor="create-department" className="text-gray-700 dark:text-gray-300">🏢 Department Name *</Label>
              <Input
                id="create-department"
                value={formData.department_id}
                onChange={(e) => setFormData({...formData, department_id: e.target.value})}
                placeholder="Computer Science Engineering"
              />
            </div>
            <div>
              <Label htmlFor="create-year" className="text-gray-700 dark:text-gray-300">📅 Year of Study *</Label>
              <Input
                id="create-year"
                type="number"
                value={formData.year_of_study}
                onChange={(e) => setFormData({...formData, year_of_study: parseInt(e.target.value) || 1})}
                placeholder="1"
                min="1"
                max="8"
              />
            </div>
            <div>
              <Label htmlFor="create-membership" className="text-gray-700 dark:text-gray-300">⭐ Membership Type *</Label>
              <Input
                id="create-membership"
                value={formData.membership_type}
                onChange={(e) => setFormData({...formData, membership_type: e.target.value})}
                placeholder="Basic, Premium, Alumni"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setCreateModalOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={!formData.full_name || !formData.email}>Create Student</Button>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Edit Student Modal */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white">Edit Student</DialogTitle>
            <DialogDescription className="text-gray-600 dark:text-gray-400">Update student information</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="edit-name" className="text-gray-700 dark:text-gray-300">Full Name *</Label>
              <Input
                id="edit-name"
                value={formData.full_name}
                onChange={(e) => setFormData({...formData, full_name: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="edit-email" className="text-gray-700 dark:text-gray-300">Email *</Label>
              <Input
                id="edit-email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="edit-phone" className="text-gray-700 dark:text-gray-300">Phone</Label>
              <Input
                id="edit-phone"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="edit-student-id" className="text-gray-700 dark:text-gray-300">Student ID</Label>
              <Input
                id="edit-student-id"
                value={formData.student_id}
                onChange={(e) => setFormData({...formData, student_id: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="edit-course" className="text-gray-700 dark:text-gray-300">Course</Label>
              <Input
                id="edit-course"
                value={formData.course}
                onChange={(e) => setFormData({...formData, course: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="edit-year" className="text-gray-700 dark:text-gray-300">Year</Label>
              <Input
                id="edit-year"
                value={formData.year}
                onChange={(e) => setFormData({...formData, year: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="edit-status">Status</Label>
              <select
                id="edit-status"
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value as 'pending' | 'approved' | 'rejected'})}
                className="w-full p-2 border border-gray-300 rounded-md"
              >
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div className="col-span-2">
              <Label htmlFor="edit-college" className="text-gray-700 dark:text-gray-300">College</Label>
              <Input
                id="edit-college"
                value={formData.college}
                onChange={(e) => setFormData({...formData, college: e.target.value})}
              />
            </div>
            <div className="col-span-2">
              <Label htmlFor="edit-project" className="text-gray-700 dark:text-gray-300">Project Title</Label>
              <Input
                id="edit-project"
                value={formData.project_title}
                onChange={(e) => setFormData({...formData, project_title: e.target.value})}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setEditModalOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdate}>Update Student</Button>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* View Student Modal */}
      <Dialog open={viewModalOpen} onOpenChange={setViewModalOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white">Student Details</DialogTitle>
            <DialogDescription className="text-gray-600 dark:text-gray-400">
              Complete information for {currentStudent?.full_name}
            </DialogDescription>
          </DialogHeader>
          {currentStudent && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-gray-600">Full Name</Label>
                  <p className="text-sm">{currentStudent.full_name}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600">Email</Label>
                  <p className="text-sm">{currentStudent.email}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600">Phone</Label>
                  <p className="text-sm">{currentStudent.phone || 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600">Student ID</Label>
                  <p className="text-sm">{currentStudent.student_id || 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600">Course</Label>
                  <p className="text-sm">{currentStudent.course || 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600">Year</Label>
                  <p className="text-sm">{currentStudent.year || 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600">Status</Label>
                  <div className="mt-1">{getStatusBadge(currentStudent.status)}</div>
                </div>
              </div>
              {currentStudent.college && (
                <div>
                  <Label className="text-sm font-medium text-gray-600">College</Label>
                  <p className="text-sm">{currentStudent.college}</p>
                </div>
              )}
              {currentStudent.project_title && (
                <div>
                  <Label className="text-sm font-medium text-gray-600">Project Title</Label>
                  <p className="text-sm">{currentStudent.project_title}</p>
                </div>
              )}
              {currentStudent.project_description && (
                <div>
                  <Label className="text-sm font-medium text-gray-600">Project Description</Label>
                  <p className="text-sm">{currentStudent.project_description}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-gray-600">Created At</Label>
                  <p className="text-sm">{new Date(currentStudent.created_at).toLocaleString()}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600">Updated At</Label>
                  <p className="text-sm">{new Date(currentStudent.updated_at).toLocaleString()}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      
      {/* Delete Confirmation Modal */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white">Delete Student</DialogTitle>
            <DialogDescription className="text-gray-600 dark:text-gray-400">
              Are you sure you want to delete <strong className="text-gray-900 dark:text-white">{currentStudent?.full_name}</strong>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteModalOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
