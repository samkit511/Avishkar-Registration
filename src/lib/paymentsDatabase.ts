// Secure Payments Database Service
// READ-ONLY database for payment records with strict security constraints

export interface PaymentRecord {
  id: string;
  student_id: string;
  student_name: string;
  email: string;
  membership_type: string;
  amount: number;
  currency: string;
  payment_id: string;
  transaction_id?: string;
  payment_status: 'pending' | 'success' | 'failed' | 'refunded';
  payment_method: string;
  created_at: string;
  updated_at: string;
  gateway: 'jodo' | 'university_system';
  metadata?: Record<string, any>;
}

export interface PaymentSummary {
  total_revenue: number;
  total_transactions: number;
  revenue_by_membership: Record<string, number>;
  transactions_by_status: Record<string, number>;
  monthly_revenue: Record<string, number>;
}

class PaymentsDatabase {
  private readonly READ_ONLY_ERROR = 'Payments database is read-only. Modifications are not allowed.';
  private readonly ADMIN_ONLY_ERROR = 'Access denied. Admin privileges required.';

  constructor() {
    // Log database access for audit purposes
    console.log('[PaymentsDB] Database accessed at:', new Date().toISOString());
  }

  /**
   * SECURITY: All write operations are blocked
   */
  private preventModifications(): never {
    console.error('[PaymentsDB] SECURITY VIOLATION: Attempt to modify read-only payments database');
    throw new Error(this.READ_ONLY_ERROR);
  }

  /**
   * Blocked operations - will throw errors
   */
  async insert(record: any): Promise<never> { this.preventModifications(); }
  async update(id: string, data: any): Promise<never> { this.preventModifications(); }
  async delete(id: string): Promise<never> { this.preventModifications(); }
  async truncate(): Promise<never> { this.preventModifications(); }

  /**
   * Get all payment records (admin only)
   */
  async getAllPayments(adminToken?: string): Promise<PaymentRecord[]> {
    try {
      // In production, validate admin token here
      if (!this.validateAdminAccess(adminToken)) {
        throw new Error(this.ADMIN_ONLY_ERROR);
      }

      console.log('[PaymentsDB] Fetching all payment records');
      
      // MOCK DATA - Replace with actual Supabase query
      const mockPayments: PaymentRecord[] = [
        {
          id: 'pay_001',
          student_id: 'S12345',
          student_name: 'John Doe',
          email: 'john@example.com',
          membership_type: 'Basic',
          amount: 500,
          currency: 'INR',
          payment_id: 'jodo_1234567890',
          transaction_id: 'txn_abc123',
          payment_status: 'success',
          payment_method: 'UPI',
          created_at: '2024-01-15T10:00:00Z',
          updated_at: '2024-01-15T10:05:00Z',
          gateway: 'jodo',
          metadata: { 
            ip_address: '192.168.1.1',
            user_agent: 'Mozilla/5.0...' 
          }
        },
        {
          id: 'pay_002',
          student_id: 'S12346',
          student_name: 'Jane Smith',
          email: 'jane@example.com',
          membership_type: 'Teachers',
          amount: 0,
          currency: 'INR',
          payment_id: 'free_membership_001',
          payment_status: 'success',
          payment_method: 'free',
          created_at: '2024-01-16T14:30:00Z',
          updated_at: '2024-01-16T14:30:00Z',
          gateway: 'jodo',
        },
        {
          id: 'pay_003',
          student_id: 'S12347',
          student_name: 'Alice Johnson',
          email: 'alice@example.com',
          membership_type: 'Basic',
          amount: 500,
          currency: 'INR',
          payment_id: 'jodo_1234567891',
          payment_status: 'pending',
          payment_method: 'Credit Card',
          created_at: '2024-01-17T09:15:00Z',
          updated_at: '2024-01-17T09:15:00Z',
          gateway: 'jodo',
        }
      ];

      // Audit log
      this.logAccess('GET_ALL_PAYMENTS', adminToken);
      
      return mockPayments;

    } catch (error: any) {
      console.error('[PaymentsDB] Error fetching payments:', error);
      throw new Error(`Failed to fetch payments: ${error.message}`);
    }
  }

  /**
   * Get payment summary statistics
   */
  async getPaymentSummary(adminToken?: string): Promise<PaymentSummary> {
    try {
      if (!this.validateAdminAccess(adminToken)) {
        throw new Error(this.ADMIN_ONLY_ERROR);
      }

      const payments = await this.getAllPayments(adminToken);
      
      const summary: PaymentSummary = {
        total_revenue: 0,
        total_transactions: payments.length,
        revenue_by_membership: {},
        transactions_by_status: {},
        monthly_revenue: {}
      };

      payments.forEach(payment => {
        // Total revenue (only successful payments)
        if (payment.payment_status === 'success') {
          summary.total_revenue += payment.amount;
        }

        // Revenue by membership type
        if (payment.payment_status === 'success') {
          summary.revenue_by_membership[payment.membership_type] = 
            (summary.revenue_by_membership[payment.membership_type] || 0) + payment.amount;
        }

        // Transactions by status
        summary.transactions_by_status[payment.payment_status] = 
          (summary.transactions_by_status[payment.payment_status] || 0) + 1;

        // Monthly revenue
        const month = payment.created_at.substring(0, 7); // YYYY-MM
        if (payment.payment_status === 'success') {
          summary.monthly_revenue[month] = 
            (summary.monthly_revenue[month] || 0) + payment.amount;
        }
      });

      this.logAccess('GET_PAYMENT_SUMMARY', adminToken);
      return summary;

    } catch (error: any) {
      console.error('[PaymentsDB] Error generating summary:', error);
      throw new Error(`Failed to generate payment summary: ${error.message}`);
    }
  }

  /**
   * Export payments data as CSV
   */
  async exportToCSV(adminToken?: string): Promise<string> {
    try {
      if (!this.validateAdminAccess(adminToken)) {
        throw new Error(this.ADMIN_ONLY_ERROR);
      }

      const payments = await this.getAllPayments(adminToken);
      
      // CSV headers
      const headers = [
        'ID',
        'Student ID',
        'Student Name', 
        'Email',
        'Membership Type',
        'Amount',
        'Currency',
        'Payment ID',
        'Transaction ID',
        'Status',
        'Payment Method',
        'Gateway',
        'Created At',
        'Updated At'
      ].join(',');

      // CSV rows
      const rows = payments.map(payment => [
        payment.id,
        payment.student_id,
        `"${payment.student_name}"`,
        payment.email,
        payment.membership_type,
        payment.amount,
        payment.currency,
        payment.payment_id,
        payment.transaction_id || '',
        payment.payment_status,
        payment.payment_method,
        payment.gateway,
        payment.created_at,
        payment.updated_at
      ].join(','));

      const csv = [headers, ...rows].join('\n');

      // Audit log
      this.logAccess('EXPORT_CSV', adminToken);
      
      console.log('[PaymentsDB] CSV export completed for', payments.length, 'records');
      return csv;

    } catch (error: any) {
      console.error('[PaymentsDB] Error exporting CSV:', error);
      throw new Error(`Failed to export CSV: ${error.message}`);
    }
  }

  /**
   * Download CSV file (browser-friendly)
   */
  async downloadCSV(adminToken?: string, filename?: string): Promise<void> {
    try {
      const csv = await this.exportToCSV(adminToken);
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = filename || `avishkar_payments_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      window.URL.revokeObjectURL(url);
      
      console.log('[PaymentsDB] CSV download initiated');
      
    } catch (error: any) {
      console.error('[PaymentsDB] Error downloading CSV:', error);
      throw new Error(`Failed to download CSV: ${error.message}`);
    }
  }

  /**
   * Validate admin access (placeholder - implement with actual auth)
   */
  private validateAdminAccess(token?: string): boolean {
    // TEMPORARY: Allow access without token for development
    // TODO: Implement proper admin token validation when authentication is enabled
    if (!token) {
      console.warn('[PaymentsDB] No admin token provided - allowing access in development mode');
      return true;
    }
    
    // In production, validate the admin JWT token here
    return true;
  }

  /**
   * Log database access for audit purposes
   */
  private logAccess(action: string, adminToken?: string): void {
    const logEntry = {
      action,
      timestamp: new Date().toISOString(),
      admin_token: adminToken ? 'PROVIDED' : 'NOT_PROVIDED',
      ip: 'N/A', // In production, capture actual IP
    };
    
    console.log('[PaymentsDB] AUDIT LOG:', logEntry);
    
    // In production, store this in a separate audit log table
  }

  /**
   * Get filtered payments (for specific queries)
   */
  async getPaymentsByFilter(
    filter: {
      status?: string;
      membership_type?: string;
      date_from?: string;
      date_to?: string;
    },
    adminToken?: string
  ): Promise<PaymentRecord[]> {
    try {
      if (!this.validateAdminAccess(adminToken)) {
        throw new Error(this.ADMIN_ONLY_ERROR);
      }

      const allPayments = await this.getAllPayments(adminToken);
      
      let filtered = allPayments;
      
      if (filter.status) {
        filtered = filtered.filter(p => p.payment_status === filter.status);
      }
      
      if (filter.membership_type) {
        filtered = filtered.filter(p => p.membership_type === filter.membership_type);
      }
      
      if (filter.date_from) {
        filtered = filtered.filter(p => p.created_at >= filter.date_from!);
      }
      
      if (filter.date_to) {
        filtered = filtered.filter(p => p.created_at <= filter.date_to!);
      }

      this.logAccess('GET_FILTERED_PAYMENTS', adminToken);
      return filtered;

    } catch (error: any) {
      console.error('[PaymentsDB] Error filtering payments:', error);
      throw new Error(`Failed to filter payments: ${error.message}`);
    }
  }
}

// Export singleton instance
export const paymentsDatabase = new PaymentsDatabase();
export default paymentsDatabase;
