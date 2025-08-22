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

  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true);
      setError(null);
      const { data, error } = await supabase
        .from('students')
        .select('id, full_name, email, status')
        .order('created_at', { ascending: false });
      if (error) {
        console.error('Error fetching students:', error);
        setError(error.message);
      } else {
        setStudents((data ?? []) as Student[]);
      }
      setLoading(false);
    };

    fetchStudents();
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

  return (
    <div>
      <h1 className="text-3xl font-bold mb-4">Admin Dashboard</h1>
      <p className="mb-6">Review and approve student registrations.</p>

      {loading && (
        <div className="text-slate-600">Loading students...</div>
      )}

      {error && (
        <div className="text-red-600">{error}</div>
      )}

      {!loading && !error && (
        students.length === 0 ? (
          <div className="text-slate-600">No registrations yet.</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((student) => (
                <TableRow key={student.id}>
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
        )
      )}
    </div>
  );
}
