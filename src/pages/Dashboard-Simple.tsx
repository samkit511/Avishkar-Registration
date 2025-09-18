import { useState } from 'react';
import { AnimatedBackground } from '@/components/ui/animated-background';
import AdminNavigation from '@/components/AdminNavigation';

export default function DashboardSimple() {
  const [currentSection, setCurrentSection] = useState('student-registration');

  const renderSectionContent = () => {
    switch (currentSection) {
      case 'student-registration':
        return (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg">
              <h2 className="text-2xl font-bold mb-4">Student Registration</h2>
              <p>Student management interface will load here.</p>
            </div>
          </div>
        );
      case 'alumni':
        return (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg">
              <h2 className="text-2xl font-bold mb-4">Alumni Council</h2>
              <p>Alumni information will load here.</p>
            </div>
          </div>
        );
      case 'analytics':
        return (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg">
              <h2 className="text-2xl font-bold mb-4">Analytics Dashboard</h2>
              <p className="text-muted-foreground">Analytics coming soon...</p>
            </div>
          </div>
        );
      case 'reports':
        return (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg">
              <h2 className="text-2xl font-bold mb-4">Reports</h2>
              <p className="text-muted-foreground">Reports coming soon...</p>
            </div>
          </div>
        );
      default:
        return (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg">
              <h2 className="text-2xl font-bold mb-4">Admin Dashboard</h2>
              <p>Welcome to the admin panel.</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="relative min-h-screen">
      <AnimatedBackground />
      
      {/* Admin Navigation */}
      <AdminNavigation 
        currentSection={currentSection} 
        onSectionChange={setCurrentSection} 
      />
      
      <div className="relative p-4 md:p-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-2">
              {currentSection === 'student-registration' && 'Student Registration Management'}
              {currentSection === 'alumni' && 'AVISHKAR Innovation Council'}
              {currentSection === 'analytics' && 'Analytics Dashboard'}
              {currentSection === 'reports' && 'Reports & Export'}
              {!['student-registration', 'alumni', 'analytics', 'reports'].includes(currentSection) && 'Admin Dashboard'}
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-400">
              {currentSection === 'student-registration' && 'Manage student applications with full CRUD operations'}
              {currentSection === 'alumni' && 'Meet our distinguished alumni and faculty leading innovation & incubation'}
              {currentSection === 'analytics' && 'System performance and usage statistics'}
              {currentSection === 'reports' && 'Generate comprehensive reports for data analysis'}
              {!['student-registration', 'alumni', 'analytics', 'reports'].includes(currentSection) && 'Administrative control panel'}
            </p>
          </div>
        </div>

        {/* Main Content */}
        {renderSectionContent()}
      </div>
    </div>
  );
}
