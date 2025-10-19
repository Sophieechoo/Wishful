import React, { useEffect, useState } from 'react';
import vector from "./img/Vector.png";

export const PaymentPage = ({ onNavigate }) => {
  const [status, setStatus] = useState('processing');
  const [choreDetails, setChoreDetails] = useState(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get('session_id');
    const choreId = urlParams.get('chore_id');

    if (sessionId) {
      verifyPayment(sessionId, choreId);
    } else {
      setStatus('error');
    }
  }, []);

  const verifyPayment = async (sessionId, choreId) => {
    try {
      const response = await fetch('http://localhost:3001/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId, chore_id: choreId })
      });

      if (response.ok) {
        const data = await response.json();
        setChoreDetails(data.chore);
        setStatus('success');
      } else {
        setStatus('error');
      }
    } catch (error) {
      console.error('Payment verification error:', error);
      setStatus('error');
    }
  };

  return (
    <main className="bg-gradient-to-br from-[#fcf5f3] to-[#f3ebe9] min-h-screen p-6 relative">
      <img src={vector} alt="Wishful" className="h-8 absolute top-4 left-4" />
      
      <div className="max-w-2xl mx-auto pt-20">
        <div className="bg-white rounded-3xl p-8 shadow-xl text-center">
          {status === 'processing' && (
            <>
              <div className="text-6xl mb-4">⏳</div>
              <h1 className="text-3xl font-bold text-gray-800 mb-4">Processing Payment...</h1>
              <p className="text-gray-600">Please wait while we verify your payment.</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="text-6xl mb-4">🎉</div>
              <h1 className="text-3xl font-bold text-green-600 mb-4">Payment Successful!</h1>
              <p className="text-gray-600 mb-6">
                Your child's allowance has been updated. They've earned their reward!
              </p>
              {choreDetails && (
                <div className="bg-green-50 p-4 rounded-xl mb-6">
                  <h3 className="font-bold text-green-800">Chore Completed:</h3>
                  <p className="text-green-700">{choreDetails.title}</p>
                  <p className="text-green-600">${choreDetails.reward_coins} added to child's balance</p>
                </div>
              )}
              <button
                onClick={() => onNavigate('parent')}
                className="bg-green-500 text-white px-8 py-3 rounded-xl font-bold hover:bg-green-600 transition-colors"
              >
                Return to Dashboard
              </button>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="text-6xl mb-4">❌</div>
              <h1 className="text-3xl font-bold text-red-600 mb-4">Payment Failed</h1>
              <p className="text-gray-600 mb-6">
                There was an issue processing your payment. Please try again.
              </p>
              <button
                onClick={() => onNavigate('parent')}
                className="bg-red-500 text-white px-8 py-3 rounded-xl font-bold hover:bg-red-600 transition-colors"
              >
                Return to Dashboard
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  );
};