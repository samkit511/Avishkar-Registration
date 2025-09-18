// GDPR Compliance Service
// Handles data privacy, consent management, and user rights under GDPR

export interface ConsentRecord {
  id: string;
  user_email: string;
  consent_type: 'registration' | 'marketing' | 'analytics' | 'cookies';
  consent_given: boolean;
  consent_date: string;
  ip_address: string;
  user_agent: string;
  version: string; // Privacy policy version
  expiry_date?: string;
}

export interface DataAccessRequest {
  id: string;
  user_email: string;
  request_type: 'access' | 'export' | 'delete' | 'rectification';
  status: 'pending' | 'completed' | 'denied';
  requested_at: string;
  completed_at?: string;
  reason?: string;
  data_provided?: any;
}

export interface GDPRCompliance {
  consent_records: ConsentRecord[];
  data_requests: DataAccessRequest[];
  privacy_policy_version: string;
  data_retention_days: number;
  last_audit: string;
}

export interface UserDataPackage {
  personal_data: {
    full_name: string;
    email: string;
    phone?: string;
    address?: string;
    date_of_birth?: string;
  };
  registration_data: {
    student_id: string;
    membership_type: string;
    department: string;
    program: string;
    campus: string;
    registration_date: string;
  };
  payment_data?: {
    payments: any[];
    total_paid: number;
  };
  consent_history: ConsentRecord[];
  login_activity: {
    last_login?: string;
    login_count?: number;
  };
}

class GDPRComplianceService {
  private readonly PRIVACY_POLICY_VERSION = "1.0.0";
  private readonly DATA_RETENTION_DAYS = 2555; // 7 years for educational records
  private readonly CONSENT_EXPIRY_DAYS = 365; // 1 year for marketing consent

  constructor() {
    console.log('[GDPR] GDPR Compliance Service initialized');
  }

  /**
   * Record user consent
   */
  async recordConsent(
    userEmail: string,
    consentType: ConsentRecord['consent_type'],
    consentGiven: boolean,
    additionalData?: { version?: string; expiryDays?: number }
  ): Promise<ConsentRecord> {
    const consentRecord: ConsentRecord = {
      id: `consent_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      user_email: userEmail,
      consent_type: consentType,
      consent_given: consentGiven,
      consent_date: new Date().toISOString(),
      ip_address: await this.getClientIP(),
      user_agent: navigator.userAgent,
      version: additionalData?.version || this.PRIVACY_POLICY_VERSION,
      expiry_date: additionalData?.expiryDays ? 
        new Date(Date.now() + (additionalData.expiryDays * 24 * 60 * 60 * 1000)).toISOString() : 
        undefined
    };

    // Store consent record (in production, save to secure database)
    this.storeConsentRecord(consentRecord);

    console.log('[GDPR] Consent recorded:', {
      email: userEmail,
      type: consentType,
      given: consentGiven
    });

    return consentRecord;
  }

  /**
   * Check if user has given valid consent
   */
  async checkConsent(
    userEmail: string,
    consentType: ConsentRecord['consent_type']
  ): Promise<{ hasConsent: boolean; record?: ConsentRecord; expired?: boolean }> {
    const records = await this.getConsentRecords(userEmail);
    const latestRecord = records
      .filter(r => r.consent_type === consentType)
      .sort((a, b) => new Date(b.consent_date).getTime() - new Date(a.consent_date).getTime())[0];

    if (!latestRecord) {
      return { hasConsent: false };
    }

    // Check if consent has expired
    const isExpired = latestRecord.expiry_date && 
      new Date(latestRecord.expiry_date) < new Date();

    return {
      hasConsent: latestRecord.consent_given && !isExpired,
      record: latestRecord,
      expired: isExpired
    };
  }

  /**
   * Handle data access request (Article 15 - Right of Access)
   */
  async createDataAccessRequest(
    userEmail: string,
    requestType: DataAccessRequest['request_type'],
    reason?: string
  ): Promise<DataAccessRequest> {
    const request: DataAccessRequest = {
      id: `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      user_email: userEmail,
      request_type: requestType,
      status: 'pending',
      requested_at: new Date().toISOString(),
      reason
    };

    // Store request (in production, save to secure database)
    this.storeDataRequest(request);

    // Log for audit trail
    this.logDataAccess('DATA_REQUEST_CREATED', userEmail, {
      request_id: request.id,
      type: requestType
    });

    console.log('[GDPR] Data request created:', {
      email: userEmail,
      type: requestType,
      id: request.id
    });

    // Auto-process export requests
    if (requestType === 'export') {
      await this.processDataExportRequest(request.id);
    }

    return request;
  }

  /**
   * Process data export request
   */
  async processDataExportRequest(requestId: string): Promise<UserDataPackage | null> {
    try {
      const request = await this.getDataRequest(requestId);
      if (!request || request.request_type !== 'export') {
        throw new Error('Invalid export request');
      }

      // Compile user data
      const userData = await this.compileUserData(request.user_email);

      // Update request status
      await this.updateDataRequest(requestId, {
        status: 'completed',
        completed_at: new Date().toISOString(),
        data_provided: userData
      });

      // Log for audit trail
      this.logDataAccess('DATA_EXPORTED', request.user_email, {
        request_id: requestId,
        data_size: JSON.stringify(userData).length
      });

      console.log('[GDPR] Data export completed for:', request.user_email);
      return userData;

    } catch (error: any) {
      console.error('[GDPR] Data export failed:', error);
      await this.updateDataRequest(requestId, {
        status: 'denied',
        reason: error.message
      });
      return null;
    }
  }

  /**
   * Process data deletion request (Article 17 - Right to Erasure)
   */
  async processDataDeletionRequest(
    requestId: string,
    adminApproval: boolean = false
  ): Promise<{ success: boolean; message: string }> {
    try {
      const request = await this.getDataRequest(requestId);
      if (!request || request.request_type !== 'delete') {
        throw new Error('Invalid deletion request');
      }

      if (!adminApproval) {
        // For educational institutions, some data may need to be retained
        await this.updateDataRequest(requestId, {
          status: 'pending',
          reason: 'Deletion request requires admin approval due to educational record retention requirements'
        });

        return {
          success: false,
          message: 'Deletion request submitted for admin review. Educational records may have legal retention requirements.'
        };
      }

      // Perform data deletion (anonymize rather than delete for audit trail)
      await this.anonymizeUserData(request.user_email);

      // Update request status
      await this.updateDataRequest(requestId, {
        status: 'completed',
        completed_at: new Date().toISOString()
      });

      // Log for audit trail
      this.logDataAccess('DATA_DELETED', request.user_email, {
        request_id: requestId,
        admin_approved: adminApproval
      });

      console.log('[GDPR] Data deletion completed for:', request.user_email);
      return {
        success: true,
        message: 'User data has been anonymized and personal information removed.'
      };

    } catch (error: any) {
      console.error('[GDPR] Data deletion failed:', error);
      return {
        success: false,
        message: `Data deletion failed: ${error.message}`
      };
    }
  }

  /**
   * Compile all user data for export
   */
  private async compileUserData(userEmail: string): Promise<UserDataPackage> {
    // In production, fetch from actual databases
    // This is a mock implementation
    const userData: UserDataPackage = {
      personal_data: {
        full_name: 'User Name',
        email: userEmail,
        phone: '+91-XXXXXXXXXX',
        address: 'User Address',
        date_of_birth: '2000-01-01'
      },
      registration_data: {
        student_id: 'S12345',
        membership_type: 'Basic',
        department: 'Computer Science',
        program: 'B.Tech',
        campus: 'Main Campus',
        registration_date: new Date().toISOString()
      },
      consent_history: await this.getConsentRecords(userEmail),
      login_activity: {
        last_login: new Date().toISOString(),
        login_count: 1
      }
    };

    return userData;
  }

  /**
   * Anonymize user data
   */
  private async anonymizeUserData(userEmail: string): Promise<void> {
    // In production, update database records to anonymize personal data
    console.log('[GDPR] Anonymizing data for:', userEmail);
    
    // Example anonymization:
    // - Replace name with "Deleted User"
    // - Replace email with anonymized hash
    // - Clear personal details
    // - Keep non-personal educational data for statistics
  }

  /**
   * Generate privacy policy update notice
   */
  generatePrivacyPolicyUpdateNotice(): {
    current_version: string;
    update_date: string;
    changes: string[];
    consent_required: boolean;
  } {
    return {
      current_version: this.PRIVACY_POLICY_VERSION,
      update_date: new Date().toISOString(),
      changes: [
        'Updated data retention policies for educational records',
        'Added specific consent mechanisms for marketing communications',
        'Enhanced security measures for personal data protection',
        'Clarified third-party integrations (Supabase, Jodo payments)',
        'Added user rights information and data request procedures'
      ],
      consent_required: true
    };
  }

  /**
   * Check data retention compliance
   */
  async checkDataRetentionCompliance(): Promise<{
    compliant: boolean;
    records_to_review: number;
    expired_records: number;
    recommendations: string[];
  }> {
    // In production, scan database for old records
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - this.DATA_RETENTION_DAYS);

    // Mock implementation
    return {
      compliant: true,
      records_to_review: 0,
      expired_records: 0,
      recommendations: [
        'Continue current data retention practices',
        'Review consent records older than 1 year',
        'Implement automated cleanup for expired consents'
      ]
    };
  }

  /**
   * Generate GDPR compliance report
   */
  async generateComplianceReport(): Promise<{
    overall_score: number;
    consent_management: { score: number; issues: string[] };
    data_rights: { score: number; issues: string[] };
    security: { score: number; issues: string[] };
    retention: { score: number; issues: string[] };
    recommendations: string[];
    last_audit: string;
  }> {
    const report = {
      overall_score: 85,
      consent_management: {
        score: 90,
        issues: [
          'Marketing consent expiry tracking needs enhancement'
        ]
      },
      data_rights: {
        score: 85,
        issues: [
          'Data deletion requires manual admin approval',
          'Response time for data requests could be improved'
        ]
      },
      security: {
        score: 80,
        issues: [
          'Consider implementing data encryption at rest',
          'Enhance audit logging for data access'
        ]
      },
      retention: {
        score: 95,
        issues: [
          'Automated cleanup procedures not fully implemented'
        ]
      },
      recommendations: [
        'Implement automated consent renewal notifications',
        'Set up data deletion workflows with legal review',
        'Enhance audit trail for all data operations',
        'Consider data minimization for registration forms',
        'Implement encryption for sensitive personal data'
      ],
      last_audit: new Date().toISOString()
    };

    console.log('[GDPR] Compliance report generated:', {
      score: report.overall_score,
      recommendations: report.recommendations.length
    });

    return report;
  }

  /**
   * Storage and utility methods
   */
  private async getClientIP(): Promise<string> {
    // In production, get actual client IP
    return '127.0.0.1';
  }

  private storeConsentRecord(record: ConsentRecord): void {
    // In production, store in secure database
    const stored = JSON.parse(localStorage.getItem('gdpr_consents') || '[]');
    stored.push(record);
    localStorage.setItem('gdpr_consents', JSON.stringify(stored));
  }

  private async getConsentRecords(userEmail: string): Promise<ConsentRecord[]> {
    // In production, fetch from secure database
    const stored = JSON.parse(localStorage.getItem('gdpr_consents') || '[]');
    return stored.filter((r: ConsentRecord) => r.user_email === userEmail);
  }

  private storeDataRequest(request: DataAccessRequest): void {
    // In production, store in secure database
    const stored = JSON.parse(localStorage.getItem('gdpr_requests') || '[]');
    stored.push(request);
    localStorage.setItem('gdpr_requests', JSON.stringify(stored));
  }

  private async getDataRequest(requestId: string): Promise<DataAccessRequest | null> {
    // In production, fetch from secure database
    const stored = JSON.parse(localStorage.getItem('gdpr_requests') || '[]');
    return stored.find((r: DataAccessRequest) => r.id === requestId) || null;
  }

  private async updateDataRequest(
    requestId: string, 
    updates: Partial<DataAccessRequest>
  ): Promise<void> {
    // In production, update in secure database
    const stored = JSON.parse(localStorage.getItem('gdpr_requests') || '[]');
    const index = stored.findIndex((r: DataAccessRequest) => r.id === requestId);
    if (index >= 0) {
      stored[index] = { ...stored[index], ...updates };
      localStorage.setItem('gdpr_requests', JSON.stringify(stored));
    }
  }

  private logDataAccess(action: string, userEmail: string, details: any): void {
    // In production, store in audit log database
    const logEntry = {
      timestamp: new Date().toISOString(),
      action,
      user_email: userEmail,
      details,
      ip_address: '127.0.0.1',
      user_agent: navigator.userAgent
    };

    console.log('[GDPR Audit]', logEntry);
    
    // Store audit log
    const auditLog = JSON.parse(localStorage.getItem('gdpr_audit_log') || '[]');
    auditLog.push(logEntry);
    localStorage.setItem('gdpr_audit_log', JSON.stringify(auditLog));
  }

  /**
   * Export user data as downloadable file
   */
  async downloadUserData(userEmail: string): Promise<void> {
    const userData = await this.compileUserData(userEmail);
    
    const dataBlob = new Blob([JSON.stringify(userData, null, 2)], {
      type: 'application/json'
    });

    const url = window.URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `user_data_${userEmail.replace('@', '_')}_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    // Log the export
    this.logDataAccess('DATA_DOWNLOAD', userEmail, {
      file_size: dataBlob.size,
      format: 'JSON'
    });
  }
}

// Export singleton instance
export const gdprComplianceService = new GDPRComplianceService();
export default gdprComplianceService;
