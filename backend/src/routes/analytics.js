import express from 'express';
import { db } from '../utils/database.js';

const router = express.Router();

// GET /api/analytics/stats - Get comprehensive registration statistics
router.get('/stats', async (req, res) => {
  try {
    // Get all registrations for calculations
    const registrations = await db.all('SELECT * FROM registrations');
    
    // Basic counts
    const total = registrations.length;
    const pending = registrations.filter(r => r.status === 'pending').length;
    const approved = registrations.filter(r => r.status === 'approved').length;
    const rejected = registrations.filter(r => r.status === 'rejected').length;
    
    // Membership type distribution
    const basic = registrations.filter(r => r.membership_type === 'Basic').length;
    const teachers = registrations.filter(r => r.membership_type === 'Teachers').length;
    const alumni = registrations.filter(r => r.membership_type === 'Alumni').length;
    
    // Time-based statistics
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    const thisWeek = registrations.filter(r => {
      const createdAt = new Date(r.created_at);
      return createdAt > weekAgo;
    }).length;
    
    const thisMonth = registrations.filter(r => {
      const createdAt = new Date(r.created_at);
      return createdAt > monthAgo;
    }).length;
    
    // Calculate approval rate
    const processedRegistrations = approved + rejected;
    const approvalRate = processedRegistrations > 0 ? Math.round((approved / processedRegistrations) * 100) : 0;
    
    // Find most popular campus and program
    const campusCount = {};
    const programCount = {};
    const departmentCount = {};
    
    registrations.forEach(r => {
      if (r.campus_id) {
        campusCount[r.campus_id] = (campusCount[r.campus_id] || 0) + 1;
      }
      if (r.program_id) {
        programCount[r.program_id] = (programCount[r.program_id] || 0) + 1;
      }
      if (r.department_id) {
        departmentCount[r.department_id] = (departmentCount[r.department_id] || 0) + 1;
      }
    });
    
    const popularCampus = Object.keys(campusCount).length > 0 
      ? Object.keys(campusCount).reduce((a, b) => (campusCount[a] || 0) > (campusCount[b] || 0) ? a : b)
      : 'N/A';
    
    const popularProgram = Object.keys(programCount).length > 0
      ? Object.keys(programCount).reduce((a, b) => (programCount[a] || 0) > (programCount[b] || 0) ? a : b)
      : 'N/A';
    
    const popularDepartment = Object.keys(departmentCount).length > 0
      ? Object.keys(departmentCount).reduce((a, b) => (departmentCount[a] || 0) > (departmentCount[b] || 0) ? a : b)
      : 'N/A';
    
    // Calculate average processing time (mock calculation)
    const processedCount = approved + rejected;
    const avgProcessingTime = processedCount > 0 ? '2.3 days' : 'N/A';
    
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
      approvalRate,
      avgProcessingTime,
      popularCampus,
      popularProgram,
      popularDepartment,
      distributions: {
        status: {
          pending,
          approved,
          rejected
        },
        membership: {
          basic,
          teachers,
          alumni
        },
        campus: campusCount,
        program: programCount,
        department: departmentCount
      }
    };
    
    res.json({ data: stats });
  } catch (error) {
    console.error('Error fetching analytics stats:', error);
    res.status(500).json({
      error: 'Database Error',
      message: 'Failed to fetch analytics statistics'
    });
  }
});

// GET /api/analytics/trends - Get registration trends over time
router.get('/trends', async (req, res) => {
  try {
    const { period = 'daily', days = 30 } = req.query;
    
    // Get registrations from the specified time period
    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - parseInt(days));
    
    const registrations = await db.all(
      'SELECT created_at, status, membership_type FROM registrations WHERE created_at >= ? ORDER BY created_at',
      [daysAgo.toISOString()]
    );
    
    // Group by day/week/month based on period
    const trends = {};
    
    registrations.forEach(registration => {
      const date = new Date(registration.created_at);
      let key;
      
      switch (period) {
        case 'weekly':
          // Get start of week (Sunday)
          const startOfWeek = new Date(date);
          startOfWeek.setDate(date.getDate() - date.getDay());
          key = startOfWeek.toISOString().split('T')[0];
          break;
        case 'monthly':
          key = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
          break;
        default: // daily
          key = date.toISOString().split('T')[0];
      }
      
      if (!trends[key]) {
        trends[key] = {
          date: key,
          total: 0,
          pending: 0,
          approved: 0,
          rejected: 0,
          basic: 0,
          teachers: 0,
          alumni: 0
        };
      }
      
      trends[key].total++;
      trends[key][registration.status]++;
      trends[key][registration.membership_type.toLowerCase()]++;
    });
    
    const trendData = Object.values(trends).sort((a, b) => a.date.localeCompare(b.date));
    
    res.json({ data: trendData });
  } catch (error) {
    console.error('Error fetching trends:', error);
    res.status(500).json({
      error: 'Database Error',
      message: 'Failed to fetch trend data'
    });
  }
});

// GET /api/analytics/demographics - Get demographic breakdown
router.get('/demographics', async (req, res) => {
  try {
    const registrations = await db.all(`
      SELECT 
        campus_id, 
        program_id, 
        department_id, 
        year_of_study, 
        membership_type,
        date_of_birth,
        status
      FROM registrations
    `);
    
    // Age distribution (based on date_of_birth)
    const ageGroups = {
      '18-20': 0,
      '21-25': 0,
      '26-30': 0,
      '31-35': 0,
      '36-40': 0,
      '40+': 0,
      'unknown': 0
    };
    
    const currentYear = new Date().getFullYear();
    
    registrations.forEach(registration => {
      if (registration.date_of_birth) {
        const birthYear = new Date(registration.date_of_birth).getFullYear();
        const age = currentYear - birthYear;
        
        if (age >= 18 && age <= 20) ageGroups['18-20']++;
        else if (age >= 21 && age <= 25) ageGroups['21-25']++;
        else if (age >= 26 && age <= 30) ageGroups['26-30']++;
        else if (age >= 31 && age <= 35) ageGroups['31-35']++;
        else if (age >= 36 && age <= 40) ageGroups['36-40']++;
        else if (age > 40) ageGroups['40+']++;
        else ageGroups['unknown']++;
      } else {
        ageGroups['unknown']++;
      }
    });
    
    // Year of study distribution
    const yearDistribution = {
      1: 0, 2: 0, 3: 0, 4: 0, 5: 0
    };
    
    registrations.forEach(registration => {
      if (registration.year_of_study >= 1 && registration.year_of_study <= 5) {
        yearDistribution[registration.year_of_study]++;
      }
    });
    
    // Campus distribution
    const campusStats = {};
    registrations.forEach(registration => {
      if (registration.campus_id) {
        if (!campusStats[registration.campus_id]) {
          campusStats[registration.campus_id] = {
            total: 0,
            pending: 0,
            approved: 0,
            rejected: 0
          };
        }
        campusStats[registration.campus_id].total++;
        campusStats[registration.campus_id][registration.status]++;
      }
    });
    
    const demographics = {
      ageGroups,
      yearDistribution,
      campusStats,
      totalRegistrations: registrations.length
    };
    
    res.json({ data: demographics });
  } catch (error) {
    console.error('Error fetching demographics:', error);
    res.status(500).json({
      error: 'Database Error',
      message: 'Failed to fetch demographic data'
    });
  }
});

// GET /api/analytics/export - Export analytics data as CSV
router.get('/export', async (req, res) => {
  try {
    const { type = 'summary' } = req.query;
    
    let csvData = '';
    let filename = `avishkar-analytics-${new Date().toISOString().split('T')[0]}.csv`;
    
    if (type === 'summary') {
      // Export summary statistics
      const statsResponse = await fetch(`${req.protocol}://${req.get('host')}/api/analytics/stats`);
      const statsData = await statsResponse.json();
      const stats = statsData.data;
      
      csvData = [
        'Metric,Value',
        `Total Registrations,${stats.total}`,
        `Pending,${stats.pending}`,
        `Approved,${stats.approved}`,
        `Rejected,${stats.rejected}`,
        `Basic Membership,${stats.basic}`,
        `Teachers Membership,${stats.teachers}`,
        `Alumni Membership,${stats.alumni}`,
        `This Week,${stats.thisWeek}`,
        `This Month,${stats.thisMonth}`,
        `Approval Rate,${stats.approvalRate}%`,
        `Popular Campus,${stats.popularCampus}`,
        `Popular Program,${stats.popularProgram}`
      ].join('\\n');
      
      filename = `avishkar-analytics-summary-${new Date().toISOString().split('T')[0]}.csv`;
      
    } else if (type === 'trends') {
      // Export trend data
      const trendsResponse = await fetch(`${req.protocol}://${req.get('host')}/api/analytics/trends?days=30`);
      const trendsData = await trendsResponse.json();
      const trends = trendsData.data;
      
      const headers = ['Date', 'Total', 'Pending', 'Approved', 'Rejected', 'Basic', 'Teachers', 'Alumni'];
      const rows = trends.map(trend => [
        trend.date,
        trend.total,
        trend.pending,
        trend.approved,
        trend.rejected,
        trend.basic,
        trend.teachers,
        trend.alumni
      ]);
      
      csvData = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\\n');
      
      filename = `avishkar-analytics-trends-${new Date().toISOString().split('T')[0]}.csv`;
    }
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csvData);
    
  } catch (error) {
    console.error('Error exporting analytics:', error);
    res.status(500).json({
      error: 'Export Error',
      message: 'Failed to export analytics data'
    });
  }
});

export default router;