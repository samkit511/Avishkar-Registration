import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { StatCard, DashboardFilters, BulkActions } from '@/components/dashboard';
import { Users, Clock, CheckCircle, UserPlus, Shield } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatedBackground } from '@/components/ui/animated-background';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

// Define the Student type based on your database schema
type Student = {
  id: string;
  full_name: string | null;
  email: string | null;
  status: string | null;
  created_at?: string;
  membership_type?: string | null;
  student_id?: string | null;
};

// User creation form schema
const userFormSchema = z
  .object({
    fullName: z.string().min(2, { message: "Please enter full name (min 2 characters)." }),
    phone: z
      .string()
      .refine((v) => v === '' || /^\\+?[0-9\\-()\\s]{7,}$/.test(v), {
        message: "Please enter a valid phone number.",
      }),
    role: z.enum(["user", "admin"]),
    email: z.string().email({ message: "Invalid email address." }),
    password: z.string().min(6, { message: "Password must be at least 6 characters." }),
    confirmPassword: z.string().min(6, { message: "Password must be at least 6 characters." }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export default function Dashboard() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({ total: 0, pending: 0, active: 0 });
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [isCreateUserDialogOpen, setIsCreateUserDialogOpen] = useState(false);
  const [userCreationStatus, setUserCreationStatus] = useState<"idle" | "loading" | "error" | "success">("idle");
  const [userCreationMessage, setUserCreationMessage] = useState("");

  const userForm = useForm<z.infer<typeof userFormSchema>>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      role: "user",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch students for the table
        const { data: studentsData, error: studentsError } = await supabase
          .from('students')
          .select('id, full_name, email, status, created_at, membership_type, student_id')
          .order('created_at', { ascending: false });

        if (studentsError) throw studentsError;
        setStudents((studentsData ?? []) as Student[]);

        // Fetch stats
        const { count: totalCount, error: totalError } = await supabase
          .from('students')
          .select('*', { count: 'exact', head: true });

        if (totalError) throw totalError;

        const { count: pendingCount, error: pendingError } = await supabase
          .from('students')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'pending');

        if (pendingError) throw pendingError;

        const { count: activeCount, error: activeError } = await supabase
          .from('students')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'approved');

        if (activeError) throw activeError;

        setStats({
          total: totalCount ?? 0,
          pending: pendingCount ?? 0,
          active: activeCount ?? 0,
        });
      } catch (error: any) {
        console.error('Error fetching dashboard data:', error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleApproval = async (id: string, newStatus: string) => {
    const { error } = await supabase
      .from('students')
      .update({ status: newStatus })
      .eq('id', id);

    if (error) {
      console.error(`Error updating student status to ${newStatus}:`, error);
    } else {
      // Update the local state to reflect the change
      setStudents(students.map(student => 
        student.id === id ? { ...student, status: newStatus } : student
      ));
      
      // Update stats
      setStats(prev => {
        const newStats = { ...prev };
        if (newStatus === 'approved') {
          newStats.active += 1;
          newStats.pending -= 1;
        } else if (newStatus === 'rejected') {
          newStats.pending -= 1;
        }
        return newStats;
      });
    }
  };

  const handleSelectStudent = (id: string) => {
    setSelectedStudents(prev =>
      prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (checked: boolean | 'indeterminate') => {
    if (checked === true) {
      setSelectedStudents(students.map(s => s.id));
    } else {
      setSelectedStudents([]);
    }
  };

  const onUserSubmit = async (values: z.infer<typeof userFormSchema>) => {
    setUserCreationStatus("loading");
    setUserCreationMessage("Creating admin user account...");

    try {
      const { email, password, fullName, phone, role } = values;
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            phone: phone || undefined,
            role,
          },
        },
      });

      if (error) {
        setUserCreationStatus("error");
        setUserCreationMessage(error.message || "Could not create admin user. Please try again.");
        return;
      }

      // If user was created, try to create profile row
      const user = data.user;
      if (user) {
        const { error: profileError } = await supabase
          .from("profiles")
          .insert({ id: user.id, role })
          .select()
          .single();
        
        if (profileError && profileError.code !== "23505") {
          console.warn("Profile insert warning:", profileError.message);
        }
      }

      // Success
      setUserCreationStatus("success");
      setUserCreationMessage(
        data.session 
          ? "Admin user created and signed in successfully!" 
          : "Admin user created. Please check email to verify account."
      );

      // Reset form
      userForm.reset();
      
      // Close dialog after delay
      setTimeout(() => {
        setIsCreateUserDialogOpen(false);
        setUserCreationStatus("idle");
        setUserCreationMessage("");
      }, 2000);

    } catch (e) {
      console.error("Unexpected error creating admin user:", e);
      setUserCreationStatus("error");
      setUserCreationMessage("Something went wrong while creating the admin user. Please try again.");
    }
  };

  const getStatusBadge = (status: string | null) => {
    const statusValue = status || 'pending';
    const styles = {
      pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300",
      approved: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300", 
      rejected: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300"
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[statusValue as keyof typeof styles] || styles.pending}`}>
        {statusValue.charAt(0).toUpperCase() + statusValue.slice(1)}
      </span>
    );
  };

  return (
    <div className="relative min-h-screen">
      <AnimatedBackground />
      
      <div className="relative p-4 md:p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Admin Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400">Review and manage student registrations</p>
          </div>
          
          <Dialog open={isCreateUserDialogOpen} onOpenChange={setIsCreateUserDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
                <UserPlus className="mr-2 h-4 w-4" />
                Create Admin User
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md backdrop-blur-lg bg-white/95 dark:bg-gray-900/95">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-blue-600" />
                  Create Admin User
                </DialogTitle>
                <DialogDescription>
                  Create a new admin or user account. Only admins can access the dashboard.
                </DialogDescription>
              </DialogHeader>
              
              <Card>
                <CardContent className="pt-6">
                  <Form {...userForm}>
                    <form onSubmit={userForm.handleSubmit(onUserSubmit)} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={userForm.control}
                          name="fullName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Full Name</FormLabel>
                              <FormControl>
                                <Input placeholder="John Doe" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={userForm.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Phone (optional)</FormLabel>
                              <FormControl>
                                <Input placeholder="+1 555 123 4567" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <FormField
                        control={userForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="admin@example.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={userForm.control}
                        name="role"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Role</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select a role" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="user">User</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={userForm.control}
                          name="password"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Password</FormLabel>
                              <FormControl>
                                <Input type="password" placeholder="********" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={userForm.control}
                          name="confirmPassword"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Confirm Password</FormLabel>
                              <FormControl>
                                <Input type="password" placeholder="********" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {userCreationStatus !== "idle" && (
                        <div
                          className={`p-3 rounded-lg text-sm border ${
                            userCreationStatus === "error"
                              ? "border-red-200 bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300"
                              : userCreationStatus === "success"
                              ? "border-green-200 bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-300"
                              : "border-blue-200 bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300"
                          }`}
                        >
                          {userCreationMessage}
                        </div>
                      )}

                      <Button 
                        type="submit" 
                        className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800" 
                        disabled={userCreationStatus === "loading"}
                      >
                        {userCreationStatus === "loading" ? (
                          <>
                            <LoadingSpinner size="sm" className="mr-2" />
                            Creating...
                          </>
                        ) : (
                          "Create User"
                        )}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stat Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Students</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending Approvals</p>
                  <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">{stats.pending}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                  <Clock className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Students</p>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400">{stats.active}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {loading && (
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg border-0 shadow-lg">
            <CardContent className="p-12 text-center">
              <LoadingSpinner size="lg" className="mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400">Loading student data...</p>
            </CardContent>
          </Card>
        )}

        {error && (
          <Card className="bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
            <CardContent className="p-6">
              <p className="text-red-600 dark:text-red-400 font-medium">Error loading data: {error}</p>
            </CardContent>
          </Card>
        )}

        {!loading && !error && (
          students.length === 0 ? (
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg border-0 shadow-lg">
              <CardContent className="p-12 text-center">
                <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No Student Registrations</h3>
                <p className="text-gray-600 dark:text-gray-400">Student registrations will appear here once they start submitting applications.</p>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg border-0 shadow-lg overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-sky-50 dark:from-blue-900/20 dark:to-sky-900/20 border-b border-gray-200 dark:border-gray-700">
                <CardTitle className="text-xl font-semibold text-gray-900 dark:text-white">Student Registrations</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Manage and approve student applications
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-gray-200 dark:border-gray-700">
                        <TableHead className="w-12">
                          <Checkbox
                            checked={selectedStudents.length === students.length && students.length > 0}
                            onCheckedChange={handleSelectAll}
                          />
                        </TableHead>
                        <TableHead className="font-semibold">Name</TableHead>
                        <TableHead className="font-semibold">Email</TableHead>
                        <TableHead className="font-semibold">Student ID</TableHead>
                        <TableHead className="font-semibold">Status</TableHead>
                        <TableHead className="font-semibold">Registration Date</TableHead>
                        <TableHead className="font-semibold text-center">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {students.map((student) => (
                        <TableRow key={student.id} className="border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                          <TableCell>
                            <Checkbox
                              checked={selectedStudents.includes(student.id)}
                              onCheckedChange={() => handleSelectStudent(student.id)}
                            />
                          </TableCell>
                          <TableCell className="font-medium">{student.full_name ?? 'N/A'}</TableCell>
                          <TableCell className="text-gray-600 dark:text-gray-400">{student.email ?? 'N/A'}</TableCell>
                          <TableCell className="text-gray-600 dark:text-gray-400">{student.student_id ?? 'N/A'}</TableCell>
                          <TableCell>{getStatusBadge(student.status)}</TableCell>
                          <TableCell className="text-gray-600 dark:text-gray-400">
                            {student.created_at ? new Date(student.created_at).toLocaleDateString() : 'N/A'}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2 justify-center">
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => handleApproval(student.id, 'approved')}
                                className="text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-900/20 border-green-200 dark:border-green-800"
                                disabled={student.status === 'approved'}
                              >
                                Approve
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => handleApproval(student.id, 'rejected')}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 border-red-200 dark:border-red-800"
                                disabled={student.status === 'rejected'}
                              >
                                Reject
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )
        )}
      </div>
    </div>
  );
}
