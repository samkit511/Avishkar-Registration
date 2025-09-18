import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AnimatedBackground } from '@/components/ui/animated-background';
import { CheckCircle, AlertCircle, Clock, Home, FileText } from 'lucide-react';
import jodoPaymentService from '@/lib/jodoPayment';

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const [paymentStatus, setPaymentStatus] = useState<'loading' | 'success' | 'failed' | 'pending'>('loading');
  const [paymentDetails, setPaymentDetails] = useState<any>(null);
  const [error, setError] = useState<string>('');

  const paymentId = searchParams.get('payment_id') || searchParams.get('paymentId');

  useEffect(() => {
    const verifyPayment = async () => {
      if (!paymentId) {
        setPaymentStatus('failed');
        setError('Payment ID not found');
        return;
      }

      try {
        console.log('[PaymentSuccess] Verifying payment:', paymentId);
        const verification = await jodoPaymentService.verifyPayment(paymentId);
        
        setPaymentDetails(verification);
        setPaymentStatus(verification.status);
        
        if (verification.status === 'failed') {
          setError('Payment verification failed');
        }
      } catch (error: any) {
        console.error('[PaymentSuccess] Verification error:', error);
        setPaymentStatus('failed');
        setError(error.message || 'Payment verification failed');
      }
    };

    verifyPayment();
  }, [paymentId]);

  const getStatusIcon = () => {
    switch (paymentStatus) {
      case 'success':
        return <CheckCircle className="h-16 w-16 text-green-500" />;
      case 'failed':
        return <AlertCircle className="h-16 w-16 text-red-500" />;
      case 'pending':
        return <Clock className="h-16 w-16 text-yellow-500" />;
      default:
        return <Clock className="h-16 w-16 text-gray-400 animate-spin" />;
    }
  };

  const getStatusMessage = () => {
    switch (paymentStatus) {
      case 'success':
        return {
          title: 'Payment Successful! 🎉',
          message: 'Your Basic membership payment has been processed successfully. Welcome to AVISHKAR!',
          color: 'text-green-700 dark:text-green-300'
        };
      case 'failed':
        return {
          title: 'Payment Failed 😞',
          message: 'Unfortunately, your payment could not be processed. Please try again or contact support.',
          color: 'text-red-700 dark:text-red-300'
        };
      case 'pending':
        return {
          title: 'Payment Pending ⏳',
          message: 'Your payment is being processed. You will receive a confirmation email once completed.',
          color: 'text-yellow-700 dark:text-yellow-300'
        };
      default:
        return {
          title: 'Processing Payment...',
          message: 'Please wait while we verify your payment status.',
          color: 'text-gray-700 dark:text-gray-300'
        };
    }
  };

  const statusInfo = getStatusMessage();

  return (
    <div className="relative min-h-screen">
      <AnimatedBackground />
      
      <div className="relative py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto">
            <Card className="backdrop-blur-lg bg-white/90 dark:bg-gray-900/90 border-0 shadow-2xl rounded-3xl overflow-hidden">
              <CardHeader className="text-center p-8">
                <div className="flex justify-center mb-6">
                  {getStatusIcon()}
                </div>
                <CardTitle className={`text-3xl font-bold mb-4 ${statusInfo.color}`}>
                  {statusInfo.title}
                </CardTitle>
                <p className="text-lg text-gray-600 dark:text-gray-400">
                  {statusInfo.message}
                </p>
              </CardHeader>

              <CardContent className="p-8 pt-0">
                {paymentDetails && (
                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-6 mb-6">
                    <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                      Payment Details
                    </h3>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Payment ID:</span>
                        <span className="font-mono text-sm">{paymentDetails.paymentId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Amount:</span>
                        <span className="font-semibold">₹{paymentDetails.amount}</span>
                      </div>
                      {paymentDetails.transactionId && (
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Transaction ID:</span>
                          <span className="font-mono text-sm">{paymentDetails.transactionId}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Timestamp:</span>
                        <span className="text-sm">
                          {new Date(paymentDetails.timestamp).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6">
                    <p className="text-red-700 dark:text-red-300 text-sm">
                      <strong>Error:</strong> {error}
                    </p>
                  </div>
                )}

                {paymentStatus === 'success' && (
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 mb-6">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-green-800 dark:text-green-200 mb-2">
                          What's Next?
                        </h4>
                        <ul className="text-sm text-green-700 dark:text-green-300 space-y-1">
                          <li>• Your Basic membership is now active</li>
                          <li>• You'll receive a confirmation email shortly</li>
                          <li>• Access your dashboard to explore innovation resources</li>
                          <li>• Connect with mentors and fellow innovators</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                  <Link to="/">
                    <Button variant="outline" className="flex items-center gap-2">
                      <Home className="h-4 w-4" />
                      Back to Home
                    </Button>
                  </Link>

                  {paymentStatus === 'success' && (
                    <Link to="/admin">
                      <Button className="flex items-center gap-2" 
                        style={{ background: 'linear-gradient(90deg, #1F324B 0%, #243548 50%, #2A3F55 100%)' }}>
                        <FileText className="h-4 w-4" />
                        View Dashboard
                      </Button>
                    </Link>
                  )}

                  {paymentStatus === 'failed' && (
                    <Link to="/register">
                      <Button className="flex items-center gap-2"
                        style={{ background: 'linear-gradient(90deg, #1F324B 0%, #243548 50%, #2A3F55 100%)' }}>
                        Try Again
                      </Button>
                    </Link>
                  )}
                </div>

                {paymentStatus === 'loading' && (
                  <div className="text-center mt-4">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      This page will automatically update when verification is complete...
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* TEMPORARY Notice */}
            <div className="mt-6 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300 rounded-full text-sm">
                <AlertCircle className="h-4 w-4" />
                <span>
                  <strong>Note:</strong> This is a temporary payment system that will be replaced by university system later
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
