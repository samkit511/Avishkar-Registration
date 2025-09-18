import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  Database, 
  Home, 
  Users, 
  GraduationCap, 
  LogOut, 
  Settings,
  Activity,
  BarChart3,
  FileSpreadsheet,
  ChevronDown,
  User
} from 'lucide-react';

interface AdminNavigationProps {
  currentSection?: string;
  onSectionChange?: (section: string) => void;
}

export const AdminNavigation: React.FC<AdminNavigationProps> = ({ 
  currentSection = 'dashboard',
  onSectionChange 
}) => {
  const { user, logout, timeUntilInactive } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const formatTimeRemaining = (milliseconds: number): string => {
    if (milliseconds <= 0) return 'Expired';
    
    const minutes = Math.floor(milliseconds / 60000);
    const seconds = Math.floor((milliseconds % 60000) / 1000);
    
    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const getStatusColor = (timeRemaining: number) => {
    if (timeRemaining <= 0) return 'destructive';
    if (timeRemaining < 5 * 60 * 1000) return 'destructive';
    if (timeRemaining < 10 * 60 * 1000) return 'warning';
    return 'success';
  };

  const dataMenuItems = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      description: 'Main dashboard and overview',
      onClick: () => {
        navigate('/');
        onSectionChange?.('home');
      }
    },
    {
      id: 'student-registration',
      label: 'Student Registration',
      icon: Users,
      description: 'Manage student applications and registrations',
      onClick: () => {
        onSectionChange?.('student-registration');
      }
    },
    {
      id: 'alumni',
      label: 'Alumni',
      icon: GraduationCap,
      description: 'Innovation Council and Alumni information',
      onClick: () => {
        navigate('/alumni');
        onSectionChange?.('alumni');
      }
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: BarChart3,
      description: 'Statistics and performance metrics',
      onClick: () => {
        onSectionChange?.('analytics');
      }
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: FileSpreadsheet,
      description: 'Generate and export reports',
      onClick: () => {
        onSectionChange?.('reports');
      }
    }
  ];

  return (
    <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg border-b border-gray-200/50 dark:border-gray-700/50 sticky top-0 z-50">
      <div className="flex items-center justify-between px-6 py-3">
        {/* Left section - Logo and Title */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <span className="text-white text-sm font-bold">A</span>
            </div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              AVISHKAR Admin Panel
            </h1>
          </div>
          
          <div className="h-6 w-px bg-gray-300 dark:bg-gray-600" />
          
          {/* Data Button with Hover Dropdown */}
          <div className="relative group">
            <Button 
              variant="ghost" 
              className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <Database className="h-4 w-4" />
              Data
              <ChevronDown className="h-3 w-3" />
            </Button>
            
            {/* Hover Dropdown Menu */}
            <div className="absolute top-full left-0 mt-1 w-72 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
              <div className="p-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 rounded-t-lg">
                <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white">
                  <Database className="h-4 w-4" />
                  Data Management
                </div>
              </div>
              
              <div className="py-2">
                {dataMenuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button 
                      key={item.id}
                      onClick={item.onClick}
                      className="w-full flex flex-col items-start gap-1 px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 w-full">
                        <Icon className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                        <span className="font-medium text-gray-900 dark:text-white">{item.label}</span>
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-400 ml-7 leading-relaxed">
                        {item.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right section - User info and controls */}
        <div className="flex items-center gap-4">
          {/* Session Timer */}
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-muted-foreground" />
            <Badge variant={getStatusColor(timeUntilInactive)} className="text-xs">
              {formatTimeRemaining(timeUntilInactive)}
            </Badge>
          </div>

          <div className="h-6 w-px bg-gray-300 dark:bg-gray-600" />

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <User className="h-4 w-4 text-white" />
                </div>
                <div className="text-left">
                  <div className="text-sm font-medium">{user?.full_name}</div>
                  <div className="text-xs text-muted-foreground">{user?.role}</div>
                </div>
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xl" align="end">
              <DropdownMenuLabel className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{user?.full_name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{user?.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              
              <DropdownMenuItem className="cursor-pointer text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700">
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              
              <DropdownMenuSeparator />
              
              <DropdownMenuItem 
                onClick={handleLogout}
                className="cursor-pointer text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Current Section Indicator */}
      {currentSection && (
        <div className="px-6 py-2 bg-gray-50/50 dark:bg-gray-800/50 border-t border-gray-200/30 dark:border-gray-700/30">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Database className="h-3 w-3" />
            <span>Current Section:</span>
            <Badge variant="outline" className="text-xs">
              {currentSection.split('-').map(word => 
                word.charAt(0).toUpperCase() + word.slice(1)
              ).join(' ')}
            </Badge>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminNavigation;
