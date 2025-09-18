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
import { Users, Clock, CheckCircle } from 'lucide-react';

// Define the Student type based on your database schema
type Student = {
  id: string; // uuid in DB
  full_name: string | null;
  email: string | null;
  status: string | null; // e.g., 'pending', 'approved', 'rejected'
};

export default function Dashboard() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({ total: 0, pending: 0, active: 0 });
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);

    useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch students for the table
        const { data: studentsData, error: studentsError } = await supabase
          .from('students')
          .select('id, full_name, email, status')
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

  return (
    <div className="p-4 md:p-6">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">Review and manage student registrations.</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
        <StatCard title="Total Students" value={stats.total} icon={<Users className="h-4 w-4 text-muted-foreground" />} />
        <StatCard title="Pending Approvals" value={stats.pending} icon={<Clock className="h-4 w-4 text-muted-foreground" />} />
        <StatCard title="Active Students" value={stats.active} icon={<CheckCircle className="h-4 w-4 text-muted-foreground" />} />
      </div>

      {loading && (
        <div className="text-slate-600">Loading students...</div>
      )}

      {error && (
        <div className="text-red-600">{error}</div>
      )}

      {!loading && !error && (
                students.length === 0 ? (
          <div className="text-slate-600 text-center py-10">No registrations yet.</div>
        ) : (
          <div className="border rounded-lg">
            <div className="p-4 flex justify-between items-center">
                <DashboardFilters />
                {selectedStudents.length > 0 && <BulkActions />}
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selectedStudents.length === students.length}
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
            <TableBody>
              {students.map((student) => (
                                <TableRow key={student.id}>
                  <TableCell>
                    <Checkbox
                      checked={selectedStudents.includes(student.id)}
                      onCheckedChange={() => handleSelectStudent(student.id)}
                    />
                  </TableCell>
                  <TableCell>{student.full_name ?? '-'}</TableCell>
                  <TableCell>{student.email ?? '-'}</TableCell>
                  <TableCell>{student.status ?? 'pending'}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleApproval(student.id, 'approved')}
                      >
                        Approve
                      </Button>
                      <Button 
                        variant="destructive" 
                        size="sm" 
                        onClick={() => handleApproval(student.id, 'rejected')}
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
        )
      )}
    </div>
  );
}
