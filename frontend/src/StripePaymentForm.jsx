import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  ExpressCheckoutElement,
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
        try {
          const response = await fetch('http://localhost:3002/api/process-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              amount: Math.round(amount * 100),
              user_id: 'parent_001'
            })
          });
          
          if (!response.ok) {
            throw new Error(`Backend error: ${response.status}`);
          }
          
          const result = await response.json();
          if (!result.success) {
            throw new Error('Payment processing failed');
          }
        } catch (backendError) {
          console.error('Backend processing error:', backendError);
          setMessage('Payment succeeded but failed to update balance. Please contact support.');
          onError(backendError);
          return;
        }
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
    <div className="space-y-6">
      <div style={{ minHeight: '60px' }}>
        <ExpressCheckoutElement 
          options={{
            buttonType: {
              applePay: 'pay',
              googlePay: 'pay'
            },
            layout: {
              maxColumns: 1,
              maxRows: 1
            }
          }}
          onConfirm={async (event) => {
            const { error: submitError } = await elements.submit();
            if (submitError) {
              setMessage(submitError.message);
              return;
            }
            
            const { error } = await stripe.confirmPayment({
              elements,
              confirmParams: {
                return_url: `${window.location.origin}/?page=wallet&payment=success`,
              },
              redirect: 'if_required',
            });
            
            if (error) {
              setMessage(error.message);
              onError(error);
            } else {
              onSuccess();
            }
          }}
        />
      </div>
      
      <div className="flex items-center gap-4">
        <div className="flex-1 h-px bg-gray-300"></div>
        <span className="text-gray-500 text-sm">or</span>
        <div className="flex-1 h-px bg-gray-300"></div>
      </div>
      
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
    </div>
  );
};

const DemoPaymentForm = ({ amount, onSuccess, onError }) => {
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [name, setName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errors, setErrors] = useState({});

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiry = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const validateCard = () => {
    const newErrors = {};
    
    if (!cardNumber || cardNumber.replace(/\s/g, '').length < 16) {
      newErrors.cardNumber = 'Card number must be 16 digits';
    }
    
    if (!expiry || expiry.length < 5) {
      newErrors.expiry = 'Enter valid expiry date';
    }
    
    if (!cvc || cvc.length < 3) {
      newErrors.cvc = 'Enter valid CVC';
    }
    
    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleWalletPayment = async (walletType) => {
    setIsProcessing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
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
        onSuccess();
      } else {
        throw new Error('Payment processing failed');
      }
    } catch (error) {
      onError(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateCard()) return;
    
    setIsProcessing(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const cardNum = cardNumber.replace(/\s/g, '');
      
      if (cardNum === '4000000000000002') {
        throw new Error('Your card was declined.');
      }
      
      if (cardNum === '4000000000000119') {
        throw new Error('Processing error occurred.');
      }
      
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
        onSuccess();
      } else {
        throw new Error('Payment processing failed');
      }
    } catch (error) {
      onError(error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => handleWalletPayment('apple_pay')}
          disabled={isProcessing}
          className="w-full bg-black text-white py-3 px-4 rounded-lg font-semibold hover:bg-gray-800 disabled:opacity-50 transition-colors"
        >
          Pay with Apple Pay
        </button>
        
        <button
          type="button"
          onClick={() => handleWalletPayment('google_pay')}
          disabled={isProcessing}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          Pay with Google Pay
        </button>
        
        <button
          type="button"
          onClick={() => handleWalletPayment('paypal')}
          disabled={isProcessing}
          className="w-full bg-yellow-500 text-white py-3 px-4 rounded-lg font-semibold hover:bg-yellow-600 disabled:opacity-50 transition-colors"
        >
          Pay with PayPal
        </button>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="flex-1 h-px bg-gray-300"></div>
        <span className="text-gray-500 text-sm">or pay with card</span>
        <div className="flex-1 h-px bg-gray-300"></div>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Card Number</label>
          <input
            type="text"
            value={cardNumber}
            onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
            placeholder="4242 4242 4242 4242"
            maxLength="19"
            className={`w-full p-3 border rounded-lg font-mono ${errors.cardNumber ? 'border-red-500' : 'border-gray-300'}`}
          />
          {errors.cardNumber && <p className="text-red-500 text-sm mt-1">{errors.cardNumber}</p>}
        </div>
        
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">Expiry</label>
            <input
              type="text"
              value={expiry}
              onChange={(e) => setExpiry(formatExpiry(e.target.value))}
              placeholder="MM/YY"
              maxLength="5"
              className={`w-full p-3 border rounded-lg font-mono ${errors.expiry ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.expiry && <p className="text-red-500 text-sm mt-1">{errors.expiry}</p>}
          </div>
          
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">CVC</label>
            <input
              type="text"
              value={cvc}
              onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').substring(0, 4))}
              placeholder="123"
              maxLength="4"
              className={`w-full p-3 border rounded-lg font-mono ${errors.cvc ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.cvc && <p className="text-red-500 text-sm mt-1">{errors.cvc}</p>}
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Cardholder Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
            className={`w-full p-3 border rounded-lg ${errors.name ? 'border-red-500' : 'border-gray-300'}`}
          />
          {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
        </div>
        
        <button
          type="submit"
          disabled={isProcessing}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isProcessing ? (
            <div className="flex items-center justify-center gap-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Processing Payment...
            </div>
          ) : (
            `Pay $${amount} with Card`
          )}
        </button>
      </form>
      
      <div className="text-xs text-gray-500 space-y-1">
        <p><strong>Test Cards:</strong></p>
        <p>• 4242 4242 4242 4242 - Success</p>
        <p>• 4000 0000 0000 0002 - Declined</p>
        <p>• 4000 0000 0000 0119 - Processing Error</p>
      </div>
    </div>
  );
};

export const StripePaymentForm = ({ amount, onSuccess, onError, onCancel }) => {
  const [clientSecret, setClientSecret] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [useDemoMode, setUseDemoMode] = useState(false);
  const [forceDemo, setForceDemo] = useState(false);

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

  if (useDemoMode || forceDemo) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-800">Add Funds</h3>
          <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>

        <DemoPaymentForm 
          amount={amount} 
          onSuccess={onSuccess} 
          onError={onError} 
        />
        
        {!useDemoMode && (
          <button
            onClick={() => setForceDemo(false)}
            className="w-full mt-4 text-sm text-gray-600 hover:text-gray-800"
          >
            ← Back to Real Stripe
          </button>
        )}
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
          <button
            onClick={() => setForceDemo(true)}
            className="mt-4 text-blue-600 hover:text-blue-800 underline"
          >
            Try Demo Mode Instead
          </button>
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
      
      <div className="mb-4 p-4 bg-green-50 rounded-lg">
        <div className="flex items-center gap-2 text-green-800">
          <span className="font-semibold">Live Stripe Payment</span>
        </div>
        <p className="text-sm text-green-600 mt-1">
          Supports Apple Pay, Google Pay, cards, and more • Secure encryption
        </p>
      </div>

      <Elements options={options} stripe={stripePromise}>
        <CheckoutForm 
          amount={amount} 
          onSuccess={onSuccess} 
          onError={onError} 
        />
      </Elements>
      
      <button
        onClick={() => setForceDemo(true)}
        className="w-full mt-4 text-sm text-gray-600 hover:text-gray-800"
      >
        Switch to Demo Mode →
      </button>
    </div>
  );
};