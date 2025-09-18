import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
// Google Auth removed - using mock data
import { Activity, Clock, Users, AlertTriangle } from 'lucide-react';

interface ActivityStats {
  activeUsers: number;
  totalUsers: number;
  inactiveUsers: number;
  lastActivity: string | null;
}

export const ActivityMonitor: React.FC = () => {
  const { user, timeUntilInactive } = useAuth();
  const [stats, setStats] = useState<ActivityStats>({
    activeUsers: 0,
    totalUsers: 0,
    inactiveUsers: 0,
    lastActivity: null
  });

  useEffect(() => {
    const updateStats = () => {
      // Mock activity stats since authentication is disabled
      const activityStats = {
        activeUsers: 1,
        totalUsers: 1,
        inactiveUsers: 0,
        lastActivity: new Date().toISOString()
      };
      setStats(activityStats);
    };

    // Update stats immediately
    updateStats();

    // Update stats every 5 seconds
    const interval = setInterval(updateStats, 5000);

    return () => clearInterval(interval);
  }, []);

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

  const formatLastActivity = (timestamp: string | null): string => {
    if (!timestamp) return 'Never';
    
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    
    if (diffMs < 60000) {
      return 'Just now';
    } else if (diffMs < 3600000) {
      const minutes = Math.floor(diffMs / 60000);
      return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
    } else if (diffMs < 86400000) {
      const hours = Math.floor(diffMs / 3600000);
      return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const getInactivityStatus = (timeRemaining: number) => {
    if (timeRemaining <= 0) {
      return { color: 'destructive', icon: AlertTriangle, text: 'Session Expired' };
    } else if (timeRemaining < 5 * 60 * 1000) { // Less than 5 minutes
      return { color: 'destructive', icon: AlertTriangle, text: 'About to Expire' };
    } else if (timeRemaining < 10 * 60 * 1000) { // Less than 10 minutes
      return { color: 'warning', icon: Clock, text: 'Warning' };
    } else {
      return { color: 'success', icon: Activity, text: 'Active' };
    }
  };

  if (!user || user.role !== 'admin') {
    return null;
  }

  const inactivityStatus = getInactivityStatus(timeUntilInactive);
  const StatusIcon = inactivityStatus.icon;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Current Session Status */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Session Status</CardTitle>
          <StatusIcon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Badge 
              variant={inactivityStatus.color === 'success' ? 'default' : 'destructive'}
              className="text-xs"
            >
              {inactivityStatus.text}
            </Badge>
            <p className="text-xs text-muted-foreground">
              Time remaining: {formatTimeRemaining(timeUntilInactive)}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Active Users */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Users</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">{stats.activeUsers}</div>
          <p className="text-xs text-muted-foreground">
            Currently logged in
          </p>
        </CardContent>
      </Card>

      {/* Total Users */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Users</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalUsers}</div>
          <p className="text-xs text-muted-foreground">
            Registered accounts
          </p>
        </CardContent>
      </Card>

      {/* Last Activity */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Last Activity</CardTitle>
          <Activity className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-sm font-semibold">
            {formatLastActivity(stats.lastActivity)}
          </div>
          <p className="text-xs text-muted-foreground">
            User interaction
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
