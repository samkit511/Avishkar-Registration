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
  id: number;
  full_name: string;
  email: string;
  phone_number: string;
  date_of_birth: string;
  address: string;
  department: string;
  program: string;
  campus: string;
  year_of_study: number;
  student_id: string;
  membership_type: string;
  status: string; // e.g., 'pending', 'approved', 'rejected'
};

export default function Dashboard() {
  const [students, setStudents] = useState<Student[]>([]);

  useEffect(() => {
    const fetchStudents = async () => {
      const { data, error } = await supabase.from('students').select('*');
      if (error) {
        console.error('Error fetching students:', error);
      } else {
        setStudents(data as Student[]);
      }
    };

    fetchStudents();
  }, []);

  const handleApproval = async (id: number, newStatus: string) => {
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
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Department</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {students.map((student) => (
            <TableRow key={student.id}>
              <TableCell>{student.full_name}</TableCell>
              <TableCell>{student.email}</TableCell>
              <TableCell>{student.department}</TableCell>
              <TableCell>{student.status}</TableCell>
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
  );
}
