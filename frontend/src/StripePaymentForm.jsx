import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js';

const stripePromise = loadStripe('pk_test_51SJg7mHJ3tWy7GUEPrTx65NhX0v3hBgcQoIfeAoRMXJWVAMFLM8pxrs176D5m6hNOeXpI6GzdzJWxEeIXugjhcVM00i2AteMF5');

const CheckoutForm = ({ amount, onSuccess, onError }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);
    setMessage(null);

    const { error: submitError } = await elements.submit();
    if (submitError) {
      setMessage(submitError.message);
      setIsLoading(false);
      return;
    }

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/?page=wallet&payment=success`,
        },
        redirect: 'if_required',
      });

      if (error) {
        console.error('Payment error:', error);
        setMessage(error.message);
        onError(error);
      } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        console.log('Payment succeeded!');
        await fetch('http://localhost:3002/api/process-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            amount: Math.round(amount * 100),
            user_id: 'parent_001'
          })
        });
        onSuccess();
      } else {
        setMessage('Payment processing...');
      }
    } catch (err) {
      console.error('Payment processing error:', err);
      setMessage(`Payment failed: ${err.message}`);
      onError(err);
    }

    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div style={{ minHeight: '200px' }}>
        <PaymentElement 
          options={{
            layout: {
              type: 'tabs',
              defaultCollapsed: false,
            },
            fields: {
              billingDetails: 'auto'
            }
          }} 
        />
      </div>
      
      {message && (
        <div className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">
          {message}
        </div>
      )}
      
      <button
        disabled={isLoading || !stripe || !elements}
        className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? 'Processing...' : `Pay $${amount}`}
      </button>
    </form>
  );
};

export const StripePaymentForm = ({ amount, onSuccess, onError, onCancel }) => {
  const [clientSecret, setClientSecret] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [useDemoMode, setUseDemoMode] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    console.log('Setting up Stripe payment for amount:', amount);
    
    fetch('http://localhost:3002/api/create-payment-intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        amount: Math.round(amount * 100),
        currency: 'usd'
      })
    })
    .then((res) => {
      if (res.status === 503) {
        setUseDemoMode(true);
        setIsLoading(false);
        return;
      }
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }
      return res.json();
    })
    .then((data) => {
      if (data && data.client_secret) {
        // Check if it's a mock client secret
        if (data.client_secret.includes('pi_mock_')) {
          console.log('Mock client secret detected, switching to demo mode');
          setUseDemoMode(true);
          setIsLoading(false);
        } else {
          console.log('Real payment intent created:', data.client_secret.substring(0, 20) + '...');
          setClientSecret(data.client_secret);
          setIsLoading(false);
        }
      }
    })
    .catch((error) => {
      console.error('Payment setup error:', error);
      setUseDemoMode(true);
      setIsLoading(false);
    });
  }, [amount]);

  const handleDemoPayment = async () => {
    setIsProcessing(true);
    
    try {
      console.log('Processing demo payment for $', amount);
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const response = await fetch('http://localhost:3002/api/process-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          amount: Math.round(amount * 100),
          user_id: 'parent_001'
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        console.log('Demo payment succeeded!');
        onSuccess();
      } else {
        throw new Error('Payment failed');
      }
    } catch (error) {
      console.error('Payment error:', error);
      onError(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const appearance = {
    theme: 'stripe',
    variables: {
      colorPrimary: '#2563eb',
      colorBackground: '#ffffff',
      colorText: '#1f2937',
      colorDanger: '#ef4444',
      fontFamily: 'system-ui, sans-serif',
      spacingUnit: '8px',
      borderRadius: '8px',
      fontSizeBase: '16px',
    },
  };

  const options = {
    clientSecret,
    appearance,
    loader: 'auto',
  };

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-800">Add Funds</h3>
          <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Setting up secure payment...</p>
        </div>
      </div>
    );
  }

  if (useDemoMode) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-800">Add Funds</h3>
          <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>
        
        <div className="mb-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
          <div className="flex items-center gap-2 text-yellow-800 mb-2">
            <span className="text-lg">⚠️</span>
            <span className="font-semibold">Demo Mode</span>
          </div>
          <p className="text-sm text-yellow-700">
            Stripe is not available. Using demo payment for testing.
          </p>
        </div>

        <div className="bg-gray-50 p-6 rounded-lg border-2 border-dashed border-gray-300 mb-6">
          <div className="text-center">
            <div className="text-4xl mb-4">💳</div>
            <h4 className="text-lg font-semibold text-gray-800 mb-2">Demo Card Details</h4>
            <div className="bg-white p-4 rounded border">
              <p className="text-sm text-gray-500 mb-2">Card Number</p>
              <p className="font-mono text-gray-800">4242 4242 4242 4242</p>
              <div className="flex gap-4 mt-2">
                <div>
                  <p className="text-sm text-gray-500">Expiry</p>
                  <p className="font-mono text-gray-800">12/25</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">CVC</p>
                  <p className="font-mono text-gray-800">123</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <button
          onClick={handleDemoPayment}
          disabled={isProcessing}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isProcessing ? (
            <div className="flex items-center justify-center gap-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Processing Demo Payment...
            </div>
          ) : (
            `Add $${amount} to Wallet (Demo)`
          )}
        </button>
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-800">Add Funds</h3>
          <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>
        <div className="text-center py-8">
          <p className="text-red-600">Unable to initialize payment. Please try again.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-gray-800">Add Funds</h3>
        <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">
          ✕
        </button>
      </div>
      
      <div className="mb-4 p-4 bg-blue-50 rounded-lg">
        <div className="flex items-center gap-2 text-blue-800">
          <span className="text-lg">🔒</span>
          <span className="font-semibold">Secure Payment</span>
        </div>
        <p className="text-sm text-blue-600 mt-1">
          Powered by Stripe • Your payment information is encrypted and secure
        </p>
      </div>

      <Elements options={options} stripe={stripePromise}>
        <CheckoutForm 
          amount={amount} 
          onSuccess={onSuccess} 
          onError={onError} 
        />
      </Elements>
    </div>
  );
};  return (
    <div className="bg-white p-6 rounded-xl shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-gray-800">Add Funds</h3>
        <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">
          ✕
        </button>
      </div>
      
      <div className="mb-4 p-4 bg-blue-50 rounded-lg">
        <div className="flex items-center gap-2 text-blue-800">
          <span className="text-lg">🔒</span>
          <span className="font-semibold">Secure Payment</span>
        </div>
        <p className="text-sm text-blue-600 mt-1">
          Powered by Stripe • Your payment information is encrypted and secure
        </p>
      </div>

      <Elements options={options} stripe={stripePromise}>
        <CheckoutForm 
          amount={amount} 
          onSuccess={onSuccess} 
          onError={onError} 
        />
      </Elements>
    </div>
  );
};