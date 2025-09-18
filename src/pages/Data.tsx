import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { AnimatedBackground } from '../components/ui/animated-background';
import { ArrowLeft, Search, Eye, Download, Users, FileSpreadsheet, Filter, Plus, Edit, Trash2, BarChart3, TrendingUp, UserCheck, UserX, Calendar, Mail, Phone, MapPin, GraduationCap } from 'lucide-react';

// Sample data for demonstration (no database connectivity)
const sampleRegistrations = [
  {
    id: '1',
    first_name: 'John',
    last_name: 'Doe',
    email: 'john.doe@example.com',
    phone_number: '+91 98765 43210',
    student_id: 'S12345',
    membership_type: 'Basic',
    campus_id: 'Main Campus',
    program_id: 'Computer Science',
    department_id: 'Engineering',
    year_of_study: 3,
    status: 'pending',
    address: '123 Tech Street, Bangalore, Karnataka',
    date_of_birth: '2001-03-15',
    photo_url: null,
    id_card_url: null,
    created_at: '2024-01-15T10:30:00Z',
    updated_at: '2024-01-15T10:30:00Z'
  },
  {
    id: '2',
    first_name: 'Jane',
    last_name: 'Smith',
    email: 'jane.smith@example.com',
    phone_number: '+91 87654 32109',
    student_id: 'S12346',
    membership_type: 'Teachers',
    campus_id: 'North Campus',
    program_id: 'Information Technology',
    department_id: 'Engineering',
    year_of_study: 2,
    status: 'approved',
    address: '456 Innovation Road, Mumbai, Maharashtra',
    date_of_birth: '1985-07-22',
    photo_url: null,
    id_card_url: null,
    created_at: '2024-01-16T14:20:00Z',
    updated_at: '2024-01-16T16:45:00Z'
  },
  {
    id: '3',
    first_name: 'Alex',
    last_name: 'Johnson',
    email: 'alex.johnson@example.com',
    phone_number: '+91 76543 21098',
    student_id: 'S12347',
    membership_type: 'Alumni',
    campus_id: 'South Campus',
    program_id: 'Business Administration',
    department_id: 'Management',
    year_of_study: 4,
    status: 'approved',
    address: '789 Startup Avenue, Pune, Maharashtra',
    date_of_birth: '1998-12-10',
    photo_url: null,
    id_card_url: null,
    created_at: '2024-01-17T09:15:00Z',
    updated_at: '2024-01-17T09:15:00Z'
  },
  {
    id: '4',
    first_name: 'Priya',
    last_name: 'Patel',
    email: 'priya.patel@example.com',
    phone_number: '+91 65432 10987',
    student_id: 'S12348',
    membership_type: 'Basic',
    campus_id: 'East Campus',
    program_id: 'Data Science',
    department_id: 'Computer Science',
    year_of_study: 1,
    status: 'rejected',
    address: '321 Data Lane, Hyderabad, Telangana',
    date_of_birth: '2003-05-18',
    photo_url: null,
    id_card_url: null,
    created_at: '2024-01-18T11:30:00Z',
    updated_at: '2024-01-19T15:20:00Z'
  },
  {
    id: '5',
    first_name: 'Raj',
    last_name: 'Kumar',
    email: 'raj.kumar@example.com',
    phone_number: '+91 54321 09876',
    student_id: 'S12349',
    membership_type: 'Teachers',
    campus_id: 'Main Campus',
    program_id: 'Mechanical Engineering',
    department_id: 'Engineering',
    year_of_study: 5,
    status: 'pending',
    address: '654 Research Circle, Chennai, Tamil Nadu',
    date_of_birth: '1979-11-03',
    photo_url: null,
    id_card_url: null,
    created_at: '2024-01-19T08:45:00Z',
    updated_at: '2024-01-19T08:45:00Z'
  },
  {
    id: '6',
    first_name: 'Sneha',
    last_name: 'Sharma',
    email: 'sneha.sharma@example.com',
    phone_number: '+91 43210 98765',
    student_id: 'S12350',
    membership_type: 'Alumni',
    campus_id: 'West Campus',
    program_id: 'Biotechnology',
    department_id: 'Life Sciences',
    year_of_study: 3,
    status: 'approved',
    address: '987 Bio Park, Delhi, NCR',
    date_of_birth: '1995-08-14',
    photo_url: null,
    id_card_url: null,
    created_at: '2024-01-20T13:10:00Z',
    updated_at: '2024-01-20T14:25:00Z'
  }
];

type Registration = typeof sampleRegistrations[0];

export default function Data() {
  const [registrations, setRegistrations] = useState<Registration[]>(sampleRegistrations);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterMembership, setFilterMembership] = useState('all');
  const [sortField, setSortField] = useState<keyof Registration>('created_at');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  
  // Modal states
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [bulkActionModalOpen, setBulkActionModalOpen] = useState(false);
  const [currentRegistration, setCurrentRegistration] = useState<Registration | null>(null);
  const [selectedRegistrations, setSelectedRegistrations] = useState<string[]>([]);
  
  // Form data for creating/editing
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    student_id: '',
    membership_type: 'Basic',
    campus_id: '',
    program_id: '',
    department_id: '',
    year_of_study: 1,
    status: 'pending',
    address: '',
    date_of_birth: ''
  });
  
  // Loading states
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState('');
  
  // Section navigation
  const [activeSection, setActiveSection] = useState<'crud' | 'analytics' | 'export' | ''>('');

  // Filter registrations based on search and filters
  const filteredRegistrations = registrations.filter(registration => {
    const matchesSearch = 
      registration.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      registration.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      registration.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      registration.student_id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || registration.status === filterStatus;
    const matchesMembership = filterMembership === 'all' || registration.membership_type === filterMembership;
    
    return matchesSearch && matchesStatus && matchesMembership;
  });

  // Sorting functionality
  const sortedRegistrations = [...filteredRegistrations].sort((a, b) => {
    const aVal = a[sortField];
    const bVal = b[sortField];
    
    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }
    
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
    }
    
    return 0;
  });
  
  // Enhanced Statistics
  const total = registrations.length;
  const pending = registrations.filter(r => r.status === 'pending').length;
  const approved = registrations.filter(r => r.status === 'approved').length;
  const rejected = registrations.filter(r => r.status === 'rejected').length;
  const basic = registrations.filter(r => r.membership_type === 'Basic').length;
  const teachers = registrations.filter(r => r.membership_type === 'Teachers').length;
  const alumni = registrations.filter(r => r.membership_type === 'Alumni').length;
  const thisWeek = registrations.filter(r => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return new Date(r.created_at) > weekAgo;
  }).length;
  const thisMonth = registrations.filter(r => {
    const monthAgo = new Date();
    monthAgo.setMonth(monthAgo.getMonth() - 1);
    return new Date(r.created_at) > monthAgo;
  }).length;
  
  const stats = {
    total,
    pending,
    approved,
    rejected,
    basic,
    teachers,
    alumni,
    thisWeek,
    thisMonth,
    approvalRate: total > 0 ? Math.round((approved / total) * 100) : 0,
    avgProcessingTime: '2.3 days', // Mock data
    popularCampus: 'Main Campus', // Mock data
    popularProgram: 'Computer Science' // Mock data
  };

  // Status badge
  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
      approved: { color: 'bg-green-100 text-green-800 border-green-200' },
      rejected: { color: 'bg-red-100 text-red-800 border-red-200' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    
    return (
      <span className={`px-2 py-1 rounded-md text-xs font-medium border ${config.color}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getMembershipBadge = (membership: string) => {
    const membershipConfig = {
      Basic: { color: 'bg-blue-100 text-blue-800 border-blue-200' },
      Teachers: { color: 'bg-purple-100 text-purple-800 border-purple-200' },
      Alumni: { color: 'bg-orange-100 text-orange-800 border-orange-200' }
    };
    
    const config = membershipConfig[membership as keyof typeof membershipConfig] || membershipConfig.Basic;
    
    return (
      <span className={`px-2 py-1 rounded-md text-xs font-medium border ${config.color}`}>
        {membership}
      </span>
    );
  };

  const openViewModal = (registration: Registration) => {
    setCurrentRegistration(registration);
    setViewModalOpen(true);
  };
  
  const openEditModal = (registration: Registration) => {
    setCurrentRegistration(registration);
    setFormData({
      first_name: registration.first_name,
      last_name: registration.last_name,
      email: registration.email,
      phone_number: registration.phone_number,
      student_id: registration.student_id,
      membership_type: registration.membership_type,
      campus_id: registration.campus_id,
      program_id: registration.program_id,
      department_id: registration.department_id,
      year_of_study: registration.year_of_study,
      status: registration.status,
      address: registration.address,
      date_of_birth: registration.date_of_birth
    });
    setEditModalOpen(true);
  };
  
  const openDeleteModal = (registration: Registration) => {
    setCurrentRegistration(registration);
    setDeleteModalOpen(true);
  };
  
  const openCreateModal = () => {
    setFormData({
      first_name: '',
      last_name: '',
      email: '',
      phone_number: '',
      student_id: '',
      membership_type: 'Basic',
      campus_id: '',
      program_id: '',
      department_id: '',
      year_of_study: 1,
      status: 'pending',
      address: '',
      date_of_birth: ''
    });
    setCreateModalOpen(true);
  };
  
  // CRUD Operations (Frontend-only)
  const handleCreate = () => {
    setActionLoading('create');
    setTimeout(() => {
      const newRegistration: Registration = {
        id: Date.now().toString(),
        ...formData,
        photo_url: null,
        id_card_url: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      setRegistrations(prev => [newRegistration, ...prev]);
      setCreateModalOpen(false);
      setActionLoading('');
      alert('Registration created successfully!');
    }, 1000);
  };
  
  const handleUpdate = () => {
    if (!currentRegistration) return;
    setActionLoading('update');
    setTimeout(() => {
      setRegistrations(prev => prev.map(reg => 
        reg.id === currentRegistration.id 
          ? { ...reg, ...formData, updated_at: new Date().toISOString() }
          : reg
      ));
      setEditModalOpen(false);
      setCurrentRegistration(null);
      setActionLoading('');
      alert('Registration updated successfully!');
    }, 1000);
  };
  
  const handleDelete = () => {
    if (!currentRegistration) return;
    setActionLoading('delete');
    setTimeout(() => {
      setRegistrations(prev => prev.filter(reg => reg.id !== currentRegistration.id));
      setDeleteModalOpen(false);
      setCurrentRegistration(null);
      setActionLoading('');
      alert('Registration deleted successfully!');
    }, 1000);
  };
  
  const handleStatusChange = (registrationId: string, newStatus: string) => {
    setActionLoading(`status-${registrationId}`);
    setTimeout(() => {
      setRegistrations(prev => prev.map(reg => 
        reg.id === registrationId 
          ? { ...reg, status: newStatus, updated_at: new Date().toISOString() }
          : reg
      ));
      setActionLoading('');
      alert(`Status changed to ${newStatus}!`);
    }, 800);
  };
  
  const handleBulkAction = (action: string) => {
    setActionLoading('bulk');
    setTimeout(() => {
      if (action === 'delete') {
        setRegistrations(prev => prev.filter(reg => !selectedRegistrations.includes(reg.id)));
        alert(`${selectedRegistrations.length} registrations deleted!`);
      } else if (action === 'approve') {
        setRegistrations(prev => prev.map(reg => 
          selectedRegistrations.includes(reg.id)
            ? { ...reg, status: 'approved', updated_at: new Date().toISOString() }
            : reg
        ));
        alert(`${selectedRegistrations.length} registrations approved!`);
      } else if (action === 'reject') {
        setRegistrations(prev => prev.map(reg => 
          selectedRegistrations.includes(reg.id)
            ? { ...reg, status: 'rejected', updated_at: new Date().toISOString() }
            : reg
        ));
        alert(`${selectedRegistrations.length} registrations rejected!`);
      }
      setSelectedRegistrations([]);
      setBulkActionModalOpen(false);
      setActionLoading('');
    }, 1000);
  };
  
  const toggleSelectRegistration = (id: string) => {
    setSelectedRegistrations(prev => 
      prev.includes(id) 
        ? prev.filter(regId => regId !== id)
        : [...prev, id]
    );
  };
  
  const selectAllRegistrations = () => {
    if (selectedRegistrations.length === filteredRegistrations.length) {
      setSelectedRegistrations([]);
    } else {
      setSelectedRegistrations(filteredRegistrations.map(reg => reg.id));
    }
  };
  
  const handleSort = (field: keyof Registration) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleExport = () => {
    // Enhanced export functionality
    const exportData = filteredRegistrations.map(reg => ({
      'Name': `${reg.first_name} ${reg.last_name}`,
      'Email': reg.email,
      'Phone': reg.phone_number,
      'Student ID': reg.student_id,
      'Membership': reg.membership_type,
      'Status': reg.status,
      'Campus': reg.campus_id,
      'Program': reg.program_id,
      'Department': reg.department_id,
      'Year': reg.year_of_study,
      'Address': reg.address,
      'Date of Birth': reg.date_of_birth,
      'Registration Date': new Date(reg.created_at).toLocaleDateString(),
      'Last Updated': new Date(reg.updated_at).toLocaleDateString()
    }));
    
    const csv = [
      Object.keys(exportData[0] || {}).join(','),
      ...exportData.map(row => Object.values(row).map(val => `"${val}"`).join(','))
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `avishkar-registrations-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative min-h-screen">
      <AnimatedBackground />
      
      <div className="relative p-4 md:p-6 lg:p-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <Link
              to="/"
              className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              Back to Home
            </Link>
          </div>
          
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full mb-6 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
              <FileSpreadsheet className="h-5 w-5" />
              <span className="font-semibold">Registration Data</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              AVISHKAR Registrations
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
              View and explore student registration data for the AVISHKAR innovation program.
            </p>
          </div>
        </div>

        {/* Three Equal Sections Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* CRUD Operations Section */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-sky-400/5 to-indigo-500/10 rounded-3xl"></div>
            <div className="relative p-8">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Edit className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">CRUD Operations</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Create, Read, Update, and Delete student registrations</p>
              </div>
              
              {/* CRUD Action Buttons */}
              <div className="space-y-4">
                <Button 
                  onClick={() => setActiveSection('crud')}
                  className="w-full flex items-center gap-3 p-4 h-auto bg-white/80 hover:bg-white border border-blue-200 text-gray-900 hover:text-blue-600 transition-all duration-200"
                >
                  <Plus className="h-5 w-5" />
                  <div className="text-left">
                    <div className="font-semibold">Manage Data</div>
                    <div className="text-sm opacity-70">Add, edit, delete registrations</div>
                  </div>
                </Button>
                
                <div className="bg-white/50 backdrop-blur-sm rounded-lg p-4 border border-blue-100">
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-3">Quick Stats:</div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="text-center">
                      <div className="text-lg font-bold text-blue-600">{stats.total}</div>
                      <div className="text-xs text-gray-500">Total</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-yellow-600">{stats.pending}</div>
                      <div className="text-xs text-gray-500">Pending</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Analytics Section */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 via-emerald-400/5 to-teal-500/10 rounded-3xl"></div>
            <div className="relative p-8">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-green-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Analytics</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">View detailed statistics and insights</p>
              </div>
              
              {/* Analytics Preview */}
              <div className="space-y-4">
                <Button 
                  onClick={() => setActiveSection('analytics')}
                  className="w-full flex items-center gap-3 p-4 h-auto bg-white/80 hover:bg-white border border-green-200 text-gray-900 hover:text-green-600 transition-all duration-200"
                >
                  <BarChart3 className="h-5 w-5" />
                  <div className="text-left">
                    <div className="font-semibold">View Analytics</div>
                    <div className="text-sm opacity-70">Charts, graphs, and insights</div>
                  </div>
                </Button>
                
                {/* Mini Analytics Preview */}
                <div className="bg-white/50 backdrop-blur-sm rounded-lg p-4 border border-green-100">
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-3">Membership Distribution:</div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs">Basic</span>
                      <div className="flex items-center gap-2">
                        <div className="w-12 bg-gray-200 rounded-full h-1.5">
                          <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${stats.total > 0 ? (stats.basic / stats.total) * 100 : 0}%` }}></div>
                        </div>
                        <span className="text-xs font-medium w-4">{stats.basic}</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs">Teachers</span>
                      <div className="flex items-center gap-2">
                        <div className="w-12 bg-gray-200 rounded-full h-1.5">
                          <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: `${stats.total > 0 ? (stats.teachers / stats.total) * 100 : 0}%` }}></div>
                        </div>
                        <span className="text-xs font-medium w-4">{stats.teachers}</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs">Alumni</span>
                      <div className="flex items-center gap-2">
                        <div className="w-12 bg-gray-200 rounded-full h-1.5">
                          <div className="bg-orange-500 h-1.5 rounded-full" style={{ width: `${stats.total > 0 ? (stats.alumni / stats.total) * 100 : 0}%` }}></div>
                        </div>
                        <span className="text-xs font-medium w-4">{stats.alumni}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Data Export Section */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-violet-400/5 to-indigo-500/10 rounded-3xl"></div>
            <div className="relative p-8">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-purple-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Download className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Data Export</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Export and manage registration data</p>
              </div>
              
              {/* Export Action Buttons */}
              <div className="space-y-4">
                <Button 
                  onClick={() => setActiveSection('export')}
                  className="w-full flex items-center gap-3 p-4 h-auto bg-white/80 hover:bg-white border border-purple-200 text-gray-900 hover:text-purple-600 transition-all duration-200"
                >
                  <FileSpreadsheet className="h-5 w-5" />
                  <div className="text-left">
                    <div className="font-semibold">Export Options</div>
                    <div className="text-sm opacity-70">CSV, filtered exports</div>
                  </div>
                </Button>
                
                {/* Quick Export */}
                <div className="bg-white/50 backdrop-blur-sm rounded-lg p-4 border border-purple-100">
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-3">Quick Actions:</div>
                  <div className="space-y-2">
                    <Button 
                      onClick={handleExport} 
                      size="sm" 
                      variant="outline"
                      className="w-full text-xs h-8 border-purple-200 hover:bg-purple-50"
                    >
                      <Download className="h-3 w-3 mr-2" />
                      Export All ({stats.total})
                    </Button>
                    <div className="text-xs text-gray-500 text-center">
                      Includes all registration data
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CRUD Modal */}
        {activeSection === 'crud' && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-7xl max-h-[95vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                    <Edit className="h-8 w-8" />
                    CRUD Operations
                  </h2>
                  <Button 
                    onClick={() => setActiveSection('')}
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Data
                  </Button>
                </div>
                
                {/* CRUD Operations Header */}
                <Card className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-gray-200/50 dark:border-gray-700/50 mb-6">
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <Users className="h-5 w-5" />
                          Student Registration Management
                        </CardTitle>
                        <CardDescription>
                          Create, Read, Update, and Delete student registrations
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button onClick={openCreateModal} className="flex items-center gap-2">
                          <Plus className="h-4 w-4" />
                          Add Registration
                        </Button>
                        {selectedRegistrations.length > 0 && (
                          <Button
                            onClick={() => setBulkActionModalOpen(true)}
                            variant="outline"
                            className="flex items-center gap-2"
                          >
                            <UserCheck className="h-4 w-4" />
                            Bulk Actions ({selectedRegistrations.length})
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                </Card>

                {/* Filters and Search */}
                <Card className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-gray-200/50 dark:border-gray-700/50 mb-6">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Filter className="h-5 w-5" />
                      Filters & Search
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col md:flex-row gap-4">
                      <div className="flex-1">
                        <div className="relative">
                          <Search className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
                          <Input
                            placeholder="Search by name, email, or student ID..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                          />
                        </div>
                      </div>
                      
                      <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      >
                        <option value="all">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                      </select>
                      
                      <select
                        value={filterMembership}
                        onChange={(e) => setFilterMembership(e.target.value)}
                        className="px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      >
                        <option value="all">All Memberships</option>
                        <option value="Basic">Basic</option>
                        <option value="Teachers">Teachers</option>
                        <option value="Alumni">Alumni</option>
                      </select>
                    </div>
                  </CardContent>
                </Card>

                {/* Data Table */}
                <Card className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-gray-200/50 dark:border-gray-700/50">
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <Users className="h-5 w-5" />
                          Registration Data ({sortedRegistrations.length} entries)
                        </CardTitle>
                        <CardDescription>
                          Manage all registration data with advanced filtering, sorting and bulk operations.
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={`${sortField}-${sortDirection}`}
                          onChange={(e) => {
                            const [field, direction] = e.target.value.split('-');
                            setSortField(field as keyof Registration);
                            setSortDirection(direction as 'asc' | 'desc');
                          }}
                          className="px-3 py-1 text-sm border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        >
                          <option value="created_at-desc">Newest First</option>
                          <option value="created_at-asc">Oldest First</option>
                          <option value="first_name-asc">Name A-Z</option>
                          <option value="first_name-desc">Name Z-A</option>
                          <option value="status-asc">Status</option>
                        </select>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-gray-200 dark:border-gray-700">
                            <th className="w-10 py-3 px-2">
                              <input
                                type="checkbox"
                                checked={selectedRegistrations.length === filteredRegistrations.length && filteredRegistrations.length > 0}
                                onChange={selectAllRegistrations}
                                className="rounded border-gray-300 dark:border-gray-600"
                              />
                            </th>
                            <th className="text-left py-3 px-2 font-semibold text-gray-900 dark:text-white cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800" 
                                onClick={() => handleSort('first_name')}>
                              Name {sortField === 'first_name' && (sortDirection === 'asc' ? '↑' : '↓')}
                            </th>
                            <th className="text-left py-3 px-2 font-semibold text-gray-900 dark:text-white cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800" 
                                onClick={() => handleSort('email')}>
                              Email {sortField === 'email' && (sortDirection === 'asc' ? '↑' : '↓')}
                            </th>
                            <th className="text-left py-3 px-2 font-semibold text-gray-900 dark:text-white">Contact</th>
                            <th className="text-left py-3 px-2 font-semibold text-gray-900 dark:text-white cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800" 
                                onClick={() => handleSort('membership_type')}>
                              Membership {sortField === 'membership_type' && (sortDirection === 'asc' ? '↑' : '↓')}
                            </th>
                            <th className="text-left py-3 px-2 font-semibold text-gray-900 dark:text-white cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800" 
                                onClick={() => handleSort('status')}>
                              Status {sortField === 'status' && (sortDirection === 'asc' ? '↑' : '↓')}
                            </th>
                            <th className="text-left py-3 px-2 font-semibold text-gray-900 dark:text-white cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800" 
                                onClick={() => handleSort('created_at')}>
                              Date {sortField === 'created_at' && (sortDirection === 'asc' ? '↑' : '↓')}
                            </th>
                            <th className="text-left py-3 px-2 font-semibold text-gray-900 dark:text-white">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {sortedRegistrations.map((registration) => (
                            <tr
                              key={registration.id}
                              className={`border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${
                                selectedRegistrations.includes(registration.id) ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                              }`}
                            >
                              <td className="py-3 px-2">
                                <input
                                  type="checkbox"
                                  checked={selectedRegistrations.includes(registration.id)}
                                  onChange={() => toggleSelectRegistration(registration.id)}
                                  className="rounded border-gray-300 dark:border-gray-600"
                                />
                              </td>
                              <td className="py-3 px-2">
                                <div className="font-medium text-gray-900 dark:text-white">
                                  {registration.first_name} {registration.last_name}
                                </div>
                                <div className="text-xs text-gray-500">
                                  ID: {registration.student_id}
                                </div>
                              </td>
                              <td className="py-3 px-2">
                                <div className="text-gray-900 dark:text-white">{registration.email}</div>
                                <div className="text-xs text-gray-500">{registration.program_id}</div>
                              </td>
                              <td className="py-3 px-2">
                                <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                                  <Phone className="h-3 w-3" />
                                  {registration.phone_number || 'N/A'}
                                </div>
                                <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400 mt-1">
                                  <MapPin className="h-3 w-3" />
                                  {registration.campus_id || 'N/A'}
                                </div>
                              </td>
                              <td className="py-3 px-2">
                                {getMembershipBadge(registration.membership_type)}
                              </td>
                              <td className="py-3 px-2">
                                <div className="flex items-center gap-2">
                                  {getStatusBadge(registration.status)}
                                  {registration.status === 'pending' && (
                                    <div className="flex items-center gap-1">
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleStatusChange(registration.id, 'approved')}
                                        disabled={actionLoading === `status-${registration.id}`}
                                        className="text-xs px-2 py-1 h-6"
                                      >
                                        <UserCheck className="h-3 w-3" />
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleStatusChange(registration.id, 'rejected')}
                                        disabled={actionLoading === `status-${registration.id}`}
                                        className="text-xs px-2 py-1 h-6"
                                      >
                                        <UserX className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  )}
                                </div>
                              </td>
                              <td className="py-3 px-2">
                                <div className="text-xs text-gray-500">
                                  {new Date(registration.created_at).toLocaleDateString()}
                                </div>
                                <div className="text-xs text-gray-400">
                                  {new Date(registration.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                              </td>
                              <td className="py-3 px-2">
                                <div className="flex items-center gap-1">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => openViewModal(registration)}
                                    className="px-2 py-1 h-7 text-xs"
                                  >
                                    <Eye className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => openEditModal(registration)}
                                    className="px-2 py-1 h-7 text-xs"
                                  >
                                    <Edit className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => openDeleteModal(registration)}
                                    className="px-2 py-1 h-7 text-xs text-red-600 hover:text-red-700"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      
                      {sortedRegistrations.length === 0 && (
                        <div className="text-center py-12">
                          <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                          <div className="text-gray-500 dark:text-gray-400 text-lg mb-2">
                            No registrations found
                          </div>
                          <div className="text-gray-400 text-sm">
                            {searchTerm || filterStatus !== 'all' || filterMembership !== 'all'
                              ? 'Try adjusting your search or filters'
                              : 'Get started by adding your first registration'}
                          </div>
                          <Button onClick={openCreateModal} className="mt-4">
                            <Plus className="h-4 w-4 mr-2" />
                            Add Registration
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* Analytics Modal */}
        {activeSection === 'analytics' && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-7xl max-h-[95vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                    <TrendingUp className="h-8 w-8" />
                    Analytics Dashboard
                  </h2>
                  <Button 
                    onClick={() => setActiveSection('')}
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Data
                  </Button>
                </div>
                
                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <Card className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-gray-200/50 dark:border-gray-700/50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400 flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        Total Registrations
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-gray-900 dark:text-white">{stats.total}</div>
                      <p className="text-xs text-gray-500 mt-1">+{stats.thisWeek} this week</p>
                    </CardContent>
                  </Card>
                  
                  <Card className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-gray-200/50 dark:border-gray-700/50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400 flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        Pending Reviews
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-yellow-600">{stats.pending}</div>
                      <p className="text-xs text-gray-500 mt-1">Avg. {stats.avgProcessingTime}</p>
                    </CardContent>
                  </Card>
                  
                  <Card className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-gray-200/50 dark:border-gray-700/50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400 flex items-center gap-2">
                        <UserCheck className="h-4 w-4" />
                        Approved
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-green-600">{stats.approved}</div>
                      <p className="text-xs text-gray-500 mt-1">{stats.approvalRate}% approval rate</p>
                    </CardContent>
                  </Card>
                  
                  <Card className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-gray-200/50 dark:border-gray-700/50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400 flex items-center gap-2">
                        <UserX className="h-4 w-4" />
                        Rejected
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-red-600">{stats.rejected}</div>
                      <p className="text-xs text-gray-500 mt-1">Requires attention</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Detailed Analytics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <Card className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-gray-200/50 dark:border-gray-700/50">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <GraduationCap className="h-5 w-5" />
                        Membership Distribution
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Basic</span>
                          <div className="flex items-center gap-2">
                            <div className="w-20 bg-gray-200 rounded-full h-2">
                              <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${stats.total > 0 ? (stats.basic / stats.total) * 100 : 0}%` }}></div>
                            </div>
                            <span className="text-sm font-medium">{stats.basic}</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Teachers</span>
                          <div className="flex items-center gap-2">
                            <div className="w-20 bg-gray-200 rounded-full h-2">
                              <div className="bg-purple-600 h-2 rounded-full" style={{ width: `${stats.total > 0 ? (stats.teachers / stats.total) * 100 : 0}%` }}></div>
                            </div>
                            <span className="text-sm font-medium">{stats.teachers}</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Alumni</span>
                          <div className="flex items-center gap-2">
                            <div className="w-20 bg-gray-200 rounded-full h-2">
                              <div className="bg-orange-600 h-2 rounded-full" style={{ width: `${stats.total > 0 ? (stats.alumni / stats.total) * 100 : 0}%` }}></div>
                            </div>
                            <span className="text-sm font-medium">{stats.alumni}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-gray-200/50 dark:border-gray-700/50">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <MapPin className="h-5 w-5" />
                        Campus Distribution
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600 mb-2">{stats.popularCampus}</div>
                        <p className="text-sm text-gray-500">Most Popular Campus</p>
                        <div className="mt-4 space-y-2">
                          <div className="flex justify-between text-xs">
                            <span>Main Campus</span>
                            <span className="font-medium">45%</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span>North Campus</span>
                            <span className="font-medium">25%</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span>Other</span>
                            <span className="font-medium">30%</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-gray-200/50 dark:border-gray-700/50">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        Recent Activity
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-600 mb-1">{stats.thisWeek}</div>
                          <p className="text-sm text-gray-500">This Week</p>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600 mb-1">{stats.thisMonth}</div>
                          <p className="text-sm text-gray-500">This Month</p>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-purple-600 mb-1">{stats.popularProgram}</div>
                          <p className="text-xs text-gray-500">Popular Program</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Export Modal */}
        {activeSection === 'export' && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-5xl max-h-[95vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                    <Download className="h-8 w-8" />
                    Data Export & Management
                  </h2>
                  <Button 
                    onClick={() => setActiveSection('')}
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Data
                  </Button>
                </div>
                
                {/* Export Options */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <Card className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-gray-200/50 dark:border-gray-700/50">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <FileSpreadsheet className="h-5 w-5" />
                        Export Data
                      </CardTitle>
                      <CardDescription>Download registration data in CSV format</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Export includes all registration fields:
                        </div>
                        <ul className="text-xs text-gray-500 space-y-1 ml-4">
                          <li>• Personal information (Name, Email, Phone)</li>
                          <li>• Academic details (Student ID, Program, Campus)</li>
                          <li>• Membership type and status</li>
                          <li>• Registration and update timestamps</li>
                        </ul>
                        <Button onClick={handleExport} className="w-full flex items-center gap-2">
                          <Download className="h-4 w-4" />
                          Export All Data ({stats.total} records)
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-gray-200/50 dark:border-gray-700/50">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Filter className="h-5 w-5" />
                        Filtered Export
                      </CardTitle>
                      <CardDescription>Export specific data based on filters</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                          <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                          >
                            <option value="all">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                          </select>
                          
                          <select
                            value={filterMembership}
                            onChange={(e) => setFilterMembership(e.target.value)}
                            className="px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                          >
                            <option value="all">All Memberships</option>
                            <option value="Basic">Basic</option>
                            <option value="Teachers">Teachers</option>
                            <option value="Alumni">Alumni</option>
                          </select>
                        </div>
                        <Button onClick={handleExport} variant="outline" className="w-full flex items-center gap-2">
                          <Download className="h-4 w-4" />
                          Export Filtered Data ({filteredRegistrations.length} records)
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Data Summary */}
                <Card className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-gray-200/50 dark:border-gray-700/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5" />
                      Data Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
                        <div className="text-sm text-gray-500">Total Records</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
                        <div className="text-sm text-gray-500">Pending</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
                        <div className="text-sm text-gray-500">Approved</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
                        <div className="text-sm text-gray-500">Rejected</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* View Modal */}
        {viewModalOpen && currentRegistration && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <Eye className="h-6 w-6" />
                    Registration Details
                  </h3>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(currentRegistration.status)}
                    {getMembershipBadge(currentRegistration.membership_type)}
                  </div>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Personal Information */}
                  <Card className="lg:col-span-2">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        Personal Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                          <p className="text-gray-900 dark:text-white font-semibold">
                            {currentRegistration.first_name} {currentRegistration.last_name}
                          </p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Student ID</label>
                          <p className="text-gray-900 dark:text-white font-mono">{currentRegistration.student_id}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
                          <p className="text-gray-900 dark:text-white">{currentRegistration.email}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone Number</label>
                          <p className="text-gray-900 dark:text-white">{currentRegistration.phone_number || 'Not provided'}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date of Birth</label>
                          <p className="text-gray-900 dark:text-white">{currentRegistration.date_of_birth || 'Not provided'}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Year of Study</label>
                          <p className="text-gray-900 dark:text-white">{currentRegistration.year_of_study}</p>
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address</label>
                          <p className="text-gray-900 dark:text-white">{currentRegistration.address || 'Not provided'}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Academic & System Info */}
                  <div className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <GraduationCap className="h-5 w-5" />
                          Academic Info
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400">Campus</label>
                          <p className="text-gray-900 dark:text-white text-sm">{currentRegistration.campus_id || 'N/A'}</p>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400">Program</label>
                          <p className="text-gray-900 dark:text-white text-sm">{currentRegistration.program_id || 'N/A'}</p>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400">Department</label>
                          <p className="text-gray-900 dark:text-white text-sm">{currentRegistration.department_id || 'N/A'}</p>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Calendar className="h-5 w-5" />
                          System Info
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400">Registered</label>
                          <p className="text-gray-900 dark:text-white text-sm">
                            {new Date(currentRegistration.created_at).toLocaleDateString()}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(currentRegistration.created_at).toLocaleTimeString()}
                          </p>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400">Last Updated</label>
                          <p className="text-gray-900 dark:text-white text-sm">
                            {new Date(currentRegistration.updated_at).toLocaleDateString()}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(currentRegistration.updated_at).toLocaleTimeString()}
                          </p>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400">Record ID</label>
                          <p className="text-gray-900 dark:text-white text-xs font-mono">{currentRegistration.id}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
                
                <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => {
                        setViewModalOpen(false);
                        openEditModal(currentRegistration);
                      }}
                      className="flex items-center gap-2"
                    >
                      <Edit className="h-4 w-4" />
                      Edit Registration
                    </Button>
                    <Button
                      onClick={() => {
                        setViewModalOpen(false);
                        openDeleteModal(currentRegistration);
                      }}
                      variant="outline"
                      className="flex items-center gap-2 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </Button>
                  </div>
                  <Button
                    onClick={() => setViewModalOpen(false)}
                    variant="outline"
                  >
                    Close
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Create Modal */}
        {createModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                  <Plus className="h-6 w-6" />
                  Create New Registration
                </h3>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Personal Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">First Name*</label>
                          <Input
                            value={formData.first_name}
                            onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                            placeholder="John"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Last Name*</label>
                          <Input
                            value={formData.last_name}
                            onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                            placeholder="Doe"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email*</label>
                        <Input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                          placeholder="john.doe@example.com"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone Number</label>
                        <Input
                          value={formData.phone_number}
                          onChange={(e) => setFormData(prev => ({ ...prev, phone_number: e.target.value }))}
                          placeholder="+91 98765 43210"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date of Birth</label>
                        <Input
                          type="date"
                          value={formData.date_of_birth}
                          onChange={(e) => setFormData(prev => ({ ...prev, date_of_birth: e.target.value }))}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address</label>
                        <textarea
                          value={formData.address}
                          onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                          rows={3}
                          placeholder="Full address"
                        />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Academic Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Student ID*</label>
                        <Input
                          value={formData.student_id}
                          onChange={(e) => setFormData(prev => ({ ...prev, student_id: e.target.value }))}
                          placeholder="S12345"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Campus</label>
                        <select
                          value={formData.campus_id}
                          onChange={(e) => setFormData(prev => ({ ...prev, campus_id: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        >
                          <option value="">Select Campus</option>
                          <option value="Main Campus">Main Campus</option>
                          <option value="North Campus">North Campus</option>
                          <option value="South Campus">South Campus</option>
                          <option value="East Campus">East Campus</option>
                          <option value="West Campus">West Campus</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Program</label>
                        <Input
                          value={formData.program_id}
                          onChange={(e) => setFormData(prev => ({ ...prev, program_id: e.target.value }))}
                          placeholder="Computer Science"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Department</label>
                        <Input
                          value={formData.department_id}
                          onChange={(e) => setFormData(prev => ({ ...prev, department_id: e.target.value }))}
                          placeholder="Engineering"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Year of Study</label>
                        <select
                          value={formData.year_of_study}
                          onChange={(e) => setFormData(prev => ({ ...prev, year_of_study: parseInt(e.target.value) }))}
                          className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        >
                          <option value={1}>1st Year</option>
                          <option value={2}>2nd Year</option>
                          <option value={3}>3rd Year</option>
                          <option value={4}>4th Year</option>
                          <option value={5}>5th Year</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Membership Type*</label>
                        <select
                          value={formData.membership_type}
                          onChange={(e) => setFormData(prev => ({ ...prev, membership_type: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        >
                          <option value="Basic">Basic Membership</option>
                          <option value="Teachers">Teachers Membership (Free)</option>
                          <option value="Alumni">Alumni Membership (Free)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Initial Status</label>
                        <select
                          value={formData.status}
                          onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        >
                          <option value="pending">Pending Review</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>
                    </CardContent>
                  </Card>
                </div>
                
                <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <Button
                    onClick={() => setCreateModalOpen(false)}
                    variant="outline"
                    disabled={actionLoading === 'create'}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreate}
                    disabled={!formData.first_name || !formData.last_name || !formData.email || !formData.student_id || actionLoading === 'create'}
                    className="flex items-center gap-2"
                  >
                    {actionLoading === 'create' ? (
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                    Create Registration
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {editModalOpen && currentRegistration && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                  <Edit className="h-6 w-6" />
                  Edit Registration - {currentRegistration.first_name} {currentRegistration.last_name}
                </h3>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Personal Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">First Name*</label>
                          <Input
                            value={formData.first_name}
                            onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Last Name*</label>
                          <Input
                            value={formData.last_name}
                            onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email*</label>
                        <Input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone Number</label>
                        <Input
                          value={formData.phone_number}
                          onChange={(e) => setFormData(prev => ({ ...prev, phone_number: e.target.value }))}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date of Birth</label>
                        <Input
                          type="date"
                          value={formData.date_of_birth}
                          onChange={(e) => setFormData(prev => ({ ...prev, date_of_birth: e.target.value }))}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address</label>
                        <textarea
                          value={formData.address}
                          onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                          rows={3}
                        />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Academic Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Student ID*</label>
                        <Input
                          value={formData.student_id}
                          onChange={(e) => setFormData(prev => ({ ...prev, student_id: e.target.value }))}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Campus</label>
                        <select
                          value={formData.campus_id}
                          onChange={(e) => setFormData(prev => ({ ...prev, campus_id: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        >
                          <option value="">Select Campus</option>
                          <option value="Main Campus">Main Campus</option>
                          <option value="North Campus">North Campus</option>
                          <option value="South Campus">South Campus</option>
                          <option value="East Campus">East Campus</option>
                          <option value="West Campus">West Campus</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Program</label>
                        <Input
                          value={formData.program_id}
                          onChange={(e) => setFormData(prev => ({ ...prev, program_id: e.target.value }))}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Department</label>
                        <Input
                          value={formData.department_id}
                          onChange={(e) => setFormData(prev => ({ ...prev, department_id: e.target.value }))}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Year of Study</label>
                        <select
                          value={formData.year_of_study}
                          onChange={(e) => setFormData(prev => ({ ...prev, year_of_study: parseInt(e.target.value) }))}
                          className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        >
                          <option value={1}>1st Year</option>
                          <option value={2}>2nd Year</option>
                          <option value={3}>3rd Year</option>
                          <option value={4}>4th Year</option>
                          <option value={5}>5th Year</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Membership Type*</label>
                        <select
                          value={formData.membership_type}
                          onChange={(e) => setFormData(prev => ({ ...prev, membership_type: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        >
                          <option value="Basic">Basic Membership</option>
                          <option value="Teachers">Teachers Membership (Free)</option>
                          <option value="Alumni">Alumni Membership (Free)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                        <select
                          value={formData.status}
                          onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        >
                          <option value="pending">Pending Review</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>
                    </CardContent>
                  </Card>
                </div>
                
                <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <Button
                    onClick={() => setEditModalOpen(false)}
                    variant="outline"
                    disabled={actionLoading === 'update'}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleUpdate}
                    disabled={!formData.first_name || !formData.last_name || !formData.email || !formData.student_id || actionLoading === 'update'}
                    className="flex items-center gap-2"
                  >
                    {actionLoading === 'update' ? (
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    ) : (
                      <Edit className="h-4 w-4" />
                    )}
                    Update Registration
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete Modal */}
        {deleteModalOpen && currentRegistration && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                    <Trash2 className="h-5 w-5 text-red-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Delete Registration
                    </h3>
                    <p className="text-sm text-gray-500">
                      This action cannot be undone
                    </p>
                  </div>
                </div>
                
                <p className="text-gray-700 dark:text-gray-300 mb-6">
                  Are you sure you want to delete the registration for{' '}
                  <span className="font-semibold">
                    {currentRegistration.first_name} {currentRegistration.last_name}
                  </span>{' '}
                  (ID: {currentRegistration.student_id})? This will permanently remove all their data.
                </p>
                
                <div className="flex justify-end gap-3">
                  <Button
                    onClick={() => setDeleteModalOpen(false)}
                    variant="outline"
                    disabled={actionLoading === 'delete'}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleDelete}
                    disabled={actionLoading === 'delete'}
                    className="bg-red-600 hover:bg-red-700 text-white flex items-center gap-2"
                  >
                    {actionLoading === 'delete' ? (
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                    Delete Registration
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bulk Actions Modal */}
        {bulkActionModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                    <UserCheck className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Bulk Actions
                    </h3>
                    <p className="text-sm text-gray-500">
                      {selectedRegistrations.length} registration{selectedRegistrations.length > 1 ? 's' : ''} selected
                    </p>
                  </div>
                </div>
                
                <p className="text-gray-700 dark:text-gray-300 mb-6">
                  What action would you like to perform on the selected registrations?
                </p>
                
                <div className="space-y-3 mb-6">
                  <Button
                    onClick={() => handleBulkAction('approve')}
                    disabled={actionLoading === 'bulk'}
                    className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700"
                  >
                    <UserCheck className="h-4 w-4" />
                    Approve All ({selectedRegistrations.length})
                  </Button>
                  <Button
                    onClick={() => handleBulkAction('reject')}
                    disabled={actionLoading === 'bulk'}
                    className="w-full flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700"
                  >
                    <UserX className="h-4 w-4" />
                    Reject All ({selectedRegistrations.length})
                  </Button>
                  <Button
                    onClick={() => handleBulkAction('delete')}
                    disabled={actionLoading === 'bulk'}
                    className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete All ({selectedRegistrations.length})
                  </Button>
                </div>
                
                <div className="flex justify-end gap-3">
                  <Button
                    onClick={() => setBulkActionModalOpen(false)}
                    variant="outline"
                    disabled={actionLoading === 'bulk'}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}