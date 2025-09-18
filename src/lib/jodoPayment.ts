// TEMPORARY: Jodo Payment Gateway Integration
// This will be replaced by university system later
// Based on Jodo documentation: https://www.jodo.in/

export interface PaymentRequest {
  amount: number;
  currency: string;
  studentId: string;
  email: string;
  phone: string;
  description: string;
  membershipType: string;
}

export interface PaymentResponse {
  paymentId: string;
  status: 'pending' | 'success' | 'failed';
  paymentUrl?: string;
  message: string;
}

export interface PaymentVerificationResponse {
  paymentId: string;
  status: 'success' | 'failed' | 'pending';
  amount: number;
  transactionId?: string;
  timestamp: string;
}

class JodoPaymentService {
  private baseUrl: string;
  private apiKey: string;
  private instituteName: string;

  constructor() {
    // TODO: Move these to environment variables
    this.baseUrl = process.env.VITE_JODO_API_URL || 'https://api.jodo.in';
    this.apiKey = process.env.VITE_JODO_API_KEY || 'TEMP_API_KEY';
    this.instituteName = 'GD Goenka University - AVISHKAR';
    
    console.warn('[JodoPayment] TEMPORARY: Using mock Jodo integration - replace with actual API when credentials are provided');
  }

  /**
   * Create a payment request for Basic membership
   */
  async createPayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
      console.log('[JodoPayment] Creating payment request:', {
        amount: request.amount,
        studentId: request.studentId,
        membershipType: request.membershipType
      });

      // MOCK IMPLEMENTATION - Replace with actual Jodo API call
      if (this.apiKey === 'TEMP_API_KEY') {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const mockPaymentId = `jodo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const mockPaymentUrl = `https://payments.jodo.in/pay/${mockPaymentId}`;
        
        return {
          paymentId: mockPaymentId,
          status: 'pending',
          paymentUrl: mockPaymentUrl,
          message: 'Payment created successfully (MOCK)'
        };
      }

      // ACTUAL IMPLEMENTATION (to be uncommented when API keys are available)
      /*
      const response = await fetch(`${this.baseUrl}/v1/payments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: request.amount,
          currency: request.currency,
          student_id: request.studentId,
          email: request.email,
          phone: request.phone,
          description: `${this.instituteName} - ${request.description}`,
          membership_type: request.membershipType,
          callback_url: `${window.location.origin}/payment/callback`,
          return_url: `${window.location.origin}/payment/success`
        })
      });

      if (!response.ok) {
        throw new Error(`Payment creation failed: ${response.statusText}`);
      }

      const data = await response.json();
      
      return {
        paymentId: data.payment_id,
        status: data.status,
        paymentUrl: data.payment_url,
        message: 'Payment created successfully'
      };
      */

      throw new Error('Actual Jodo API implementation pending - API keys not configured');

    } catch (error: any) {
      console.error('[JodoPayment] Payment creation error:', error);
      return {
        paymentId: '',
        status: 'failed',
        message: error.message || 'Payment creation failed'
      };
    }
  }

  /**
   * Verify payment status
   */
  async verifyPayment(paymentId: string): Promise<PaymentVerificationResponse> {
    try {
      console.log('[JodoPayment] Verifying payment:', paymentId);

      // MOCK IMPLEMENTATION
      if (this.apiKey === 'TEMP_API_KEY') {
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Simulate different payment outcomes
        const outcomes = ['success', 'failed', 'pending'] as const;
        const randomOutcome = outcomes[Math.floor(Math.random() * outcomes.length)];
        
        return {
          paymentId,
          status: randomOutcome,
          amount: 500, // Mock amount
          transactionId: randomOutcome === 'success' ? `txn_${Date.now()}` : undefined,
          timestamp: new Date().toISOString()
        };
      }

      // ACTUAL IMPLEMENTATION
      /*
      const response = await fetch(`${this.baseUrl}/v1/payments/${paymentId}/verify`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        throw new Error(`Payment verification failed: ${response.statusText}`);
      }

      const data = await response.json();
      
      return {
        paymentId: data.payment_id,
        status: data.status,
        amount: data.amount,
        transactionId: data.transaction_id,
        timestamp: data.timestamp
      };
      */

      throw new Error('Actual Jodo API implementation pending');

    } catch (error: any) {
      console.error('[JodoPayment] Payment verification error:', error);
      return {
        paymentId,
        status: 'failed',
        amount: 0,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Get payment pricing for membership types
   */
  getMembershipPricing(): Record<string, { amount: number; currency: string; description: string }> {
    return {
      'Basic': {
        amount: 500, // ₹500 - TBD, update when pricing is finalized
        currency: 'INR',
        description: 'Basic Membership - Access to innovation resources and mentorship'
      },
      'Teachers': {
        amount: 0,
        currency: 'INR',
        description: 'Teachers Membership - Free access for educators'
      },
      'Alumni': {
        amount: 0,
        currency: 'INR',
        description: 'Alumni Membership - Free access for university alumni'
      }
    };
  }

  /**
   * Check if membership type requires payment
   */
  requiresPayment(membershipType: string): boolean {
    const pricing = this.getMembershipPricing();
    return pricing[membershipType]?.amount > 0;
  }
}

// Export singleton instance
export const jodoPaymentService = new JodoPaymentService();
export default jodoPaymentService;
