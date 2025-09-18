import React, { useState, useEffect } from 'react';
import StudentService, { StudentStats } from '@/lib/studentService';

export default function Dashboard() {
  const [stats, setStats] = useState<StudentStats>({ 
    total: 0, 
    pending: 0, 
    approved: 0, 
    rejected: 0, 
    individual: 0 
  });

  useEffect(() => {
    // Load student statistics
    const loadStats = () => {
      const currentStats = StudentService.getStats();
      setStats(currentStats);
    };
    
    loadStats();
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          🔧 Admin Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage student registrations and view statistics
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-500 rounded-lg">
              <span className="text-white text-xl">👥</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Students</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-500 rounded-lg">
              <span className="text-white text-xl">⏳</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.pending}</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-500 rounded-lg">
              <span className="text-white text-xl">✅</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Approved</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.approved}</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-2 bg-red-500 rounded-lg">
              <span className="text-white text-xl">❌</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Rejected</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.rejected}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          📊 Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="p-4 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors duration-200">
            <div className="text-center">
              <div className="text-2xl mb-2">👥</div>
              <div className="font-semibold">Manage Students</div>
              <div className="text-sm opacity-80">View and edit student data</div>
            </div>
          </button>
          
          <button className="p-4 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors duration-200">
            <div className="text-center">
              <div className="text-2xl mb-2">📊</div>
              <div className="font-semibold">View Reports</div>
              <div className="text-sm opacity-80">Generate analytics reports</div>
            </div>
          </button>
          
          <button className="p-4 bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition-colors duration-200">
            <div className="text-center">
              <div className="text-2xl mb-2">📄</div>
              <div className="font-semibold">Export Data</div>
              <div className="text-sm opacity-80">Download CSV files</div>
            </div>
          </button>
        </div>
      </div>
      
      {/* Status Message */}
      <div className="mt-8 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
        <div className="flex items-center">
          <span className="text-green-500 text-xl mr-3">✅</span>
          <div>
            <p className="text-green-800 dark:text-green-200 font-semibold">Admin Panel Active</p>
            <p className="text-green-600 dark:text-green-300 text-sm">Authentication disabled - Full access granted</p>
          </div>
        </div>
      </div>
    </div>
  );
}