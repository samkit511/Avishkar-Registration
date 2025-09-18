import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AnimatedBackground } from '@/components/ui/animated-background';
import { Shield, AlertTriangle, CheckCircle, XCircle, RefreshCw, Download, Lock, Unlock } from 'lucide-react';
import securityAuditService, { SecurityAuditReport, SecurityCheck } from '@/lib/securityAudit';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export default function SecurityDashboard() {
  const [auditReport, setAuditReport] = useState<SecurityAuditReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [applyingFixes, setApplyingFixes] = useState(false);

  const loadSecurityAudit = async () => {
    setLoading(true);
    try {
      const report = await securityAuditService.performSecurityAudit();
      setAuditReport(report);
    } catch (error) {
      console.error('Security audit failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const applySecurityFixes = async () => {
    setApplyingFixes(true);
    try {
      const result = await securityAuditService.applySecurityFixes();
      alert(`Security fixes applied!\nApplied: ${result.applied.length}\nSkipped: ${result.skipped.length}\n\nRerunning audit...`);
      
      // Rerun audit after applying fixes
      await loadSecurityAudit();
    } catch (error) {
      console.error('Error applying security fixes:', error);
      alert('Error applying security fixes');
    } finally {
      setApplyingFixes(false);
    }
  };

  const downloadSecurityReport = () => {
    if (!auditReport) return;

    const reportData = {
      ...auditReport,
      recommendations: securityAuditService.getSecurityRecommendations(auditReport)
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `security_audit_report_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  useEffect(() => {
    loadSecurityAudit();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PASS':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'FAIL':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'WARNING':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return 'text-red-700 bg-red-100 dark:text-red-300 dark:bg-red-900/20';
      case 'HIGH':
        return 'text-orange-700 bg-orange-100 dark:text-orange-300 dark:bg-orange-900/20';
      case 'MEDIUM':
        return 'text-yellow-700 bg-yellow-100 dark:text-yellow-300 dark:bg-yellow-900/20';
      case 'LOW':
        return 'text-blue-700 bg-blue-100 dark:text-blue-300 dark:bg-blue-900/20';
      default:
        return 'text-gray-700 bg-gray-100 dark:text-gray-300 dark:bg-gray-900/20';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="relative min-h-screen">
      <AnimatedBackground />
      
      <div className="relative p-4 md:p-6 lg:p-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full mb-6 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300">
            <Shield className="h-5 w-5" />
            <span className="font-semibold">Security Audit</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6">
            Security Dashboard
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-4xl mx-auto leading-relaxed">
            Comprehensive security audit and vulnerability assessment for AVISHKAR registration system.
          </p>
        </div>

        <div className="max-w-7xl mx-auto space-y-8">
          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4 justify-center">
            <Button 
              onClick={loadSecurityAudit}
              disabled={loading}
              className="text-white"
              style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)' }}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Running Audit...' : 'Refresh Audit'}
            </Button>

            {auditReport && (
              <>
                <Button 
                  onClick={applySecurityFixes}
                  disabled={applyingFixes}
                  className="text-white"
                  style={{ background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)' }}
                >
                  <Lock className={`h-4 w-4 mr-2 ${applyingFixes ? 'animate-pulse' : ''}`} />
                  {applyingFixes ? 'Applying Fixes...' : 'Apply Security Fixes'}
                </Button>

                <Button 
                  onClick={downloadSecurityReport}
                  variant="outline"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download Report
                </Button>
              </>
            )}
          </div>

          {loading && (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-600 dark:text-gray-400">Performing security audit...</p>
            </div>
          )}

          {auditReport && (
            <>
              {/* Security Score Overview */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-100 text-sm font-medium uppercase tracking-wide">Overall Security Score</p>
                        <p className={`text-4xl font-bold ${getScoreColor(auditReport.overall_score)}`}>
                          {auditReport.overall_score}%
                        </p>
                      </div>
                      <Shield className="h-12 w-12 text-blue-200" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-green-100 text-sm font-medium uppercase tracking-wide">Passed Checks</p>
                        <p className="text-3xl font-bold">{auditReport.passed}/{auditReport.total_checks}</p>
                      </div>
                      <CheckCircle className="h-10 w-10 text-green-200" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-red-100 text-sm font-medium uppercase tracking-wide">Critical Issues</p>
                        <p className="text-3xl font-bold">{auditReport.critical_issues}</p>
                      </div>
                      <XCircle className="h-10 w-10 text-red-200" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-yellow-100 text-sm font-medium uppercase tracking-wide">Warnings</p>
                        <p className="text-3xl font-bold">{auditReport.warnings}</p>
                      </div>
                      <AlertTriangle className="h-10 w-10 text-yellow-200" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Security Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Status Distribution */}
                <Card className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-gray-200/50 dark:border-gray-700/50">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Shield className="w-5 h-5 text-blue-600" />
                      <span>Security Check Status</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={[
                            { name: 'Passed', value: auditReport.passed, fill: '#10B981' },
                            { name: 'Failed', value: auditReport.failed, fill: '#EF4444' },
                            { name: 'Warnings', value: auditReport.warnings, fill: '#F59E0B' }
                          ]}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          dataKey="value"
                        >
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Security Categories */}
                <Card className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-gray-200/50 dark:border-gray-700/50">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Lock className="w-5 h-5 text-green-600" />
                      <span>Issues by Category</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={(() => {
                        const categoryStats: { [key: string]: number } = {};
                        auditReport.checks.forEach(check => {
                          if (check.status === 'FAIL') {
                            categoryStats[check.category] = (categoryStats[check.category] || 0) + 1;
                          }
                        });
                        return Object.entries(categoryStats).map(([category, count]) => ({
                          category,
                          issues: count
                        }));
                      })()}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="category" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="issues" fill="#EF4444" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Detailed Security Checks */}
              <Card className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-gray-200/50 dark:border-gray-700/50">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Unlock className="w-5 h-5 text-orange-600" />
                    <span>Detailed Security Checks</span>
                  </CardTitle>
                  <CardDescription>
                    Complete breakdown of all security checks performed on the system
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {auditReport.checks.map((check, index) => (
                      <div 
                        key={index}
                        className={`p-4 rounded-lg border ${
                          check.status === 'PASS' ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/10' :
                          check.status === 'FAIL' ? 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/10' :
                          'border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/10'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-3">
                            {getStatusIcon(check.status)}
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <h3 className="font-semibold text-gray-900 dark:text-white">
                                  {check.description}
                                </h3>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(check.severity)}`}>
                                  {check.severity}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                <strong>Category:</strong> {check.category}
                              </p>
                              <p className="text-sm text-gray-700 dark:text-gray-300">
                                <strong>Recommendation:</strong> {check.recommendation}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Security Recommendations */}
              <Card className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-gray-200/50 dark:border-gray-700/50">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <AlertTriangle className="w-5 h-5 text-yellow-600" />
                    <span>Priority Security Recommendations</span>
                  </CardTitle>
                  <CardDescription>
                    Prioritized list of security improvements to implement
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {securityAuditService.getSecurityRecommendations(auditReport).map((recommendation, index) => (
                      <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400 mt-1">
                          {index + 1}.
                        </span>
                        <p className="text-sm text-gray-700 dark:text-gray-300 flex-1">
                          {recommendation}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Audit Metadata */}
              <Card className="bg-gray-50 dark:bg-gray-800/50 border border-gray-200/50 dark:border-gray-700/50">
                <CardContent className="p-6">
                  <div className="text-center text-sm text-gray-600 dark:text-gray-400">
                    <p>Security audit completed on: {new Date(auditReport.timestamp).toLocaleString()}</p>
                    <p className="mt-1">Report ID: {auditReport.timestamp}</p>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
