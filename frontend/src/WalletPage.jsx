import React, { useState, useEffect } from 'react';
import vector from "./img/Vector.png";
import { StripePaymentForm } from './StripePaymentForm';

export const WalletPage = ({ onNavigate }) => {
  const [balance, setBalance] = useState(127);
  const [transactions, setTransactions] = useState([]);
  const [addFundsAmount, setAddFundsAmount] = useState('');
  const [showPaymentForm, setShowPaymentForm] = useState(false);

  useEffect(() => {
    fetchBalance();
    fetchTransactions();
  }, []);

  const fetchBalance = async () => {
    try {
      const response = await fetch('http://localhost:3002/api/balance?user_id=parent_001');
      const data = await response.json();
      setBalance(data.balance || 127);
    } catch (error) {
      console.error('Error fetching balance:', error);
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await fetch('http://localhost:3002/api/transactions?user_id=parent_001');
      if (response.ok) {
        const data = await response.json();
        setTransactions(data);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const handleAddFunds = (e) => {
    e.preventDefault();
    const amount = parseFloat(addFundsAmount);
    if (amount <= 0 || amount > 1000) {
      alert('Please enter a valid amount between $1 and $1000');
      return;
    }
    setShowPaymentForm(true);
  };

  const handlePaymentSuccess = async () => {
    const amount = parseFloat(addFundsAmount);
    setBalance(prev => prev + amount);
    setAddFundsAmount('');
    setShowPaymentForm(false);
    fetchTransactions();
    alert('💰 Funds added successfully!');
  };

  const handlePaymentError = (error) => {
    console.error('Payment error:', error);
    alert('❌ Payment failed. Please try again.');
  };

  return (
    <main className="bg-gradient-to-br from-[#fcf5f3] to-[#f3ebe9] min-h-screen p-6 pb-24 relative">
      <img src={vector} alt="Wishful" className="h-8 absolute top-4 left-4 animate-fade-in" />
      
      <button 
        onClick={() => onNavigate('parent')}
        className="absolute top-4 right-4 text-gray-600 hover:text-gray-800 text-2xl"
      >
        ✕
      </button>

      <div className="max-w-4xl mx-auto pt-16">
        {/* Wallet Header */}
        <div className="text-center mb-8 animate-fade-in">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Family Wallet 💳</h1>
          <p className="text-gray-600">Manage your family's allowance funds</p>
        </div>

        {/* Balance Card */}
        <div className="bg-gradient-to-r from-green-400 to-blue-500 rounded-3xl p-8 shadow-xl mb-8 text-white animate-fade-in" style={{animationDelay: '0.2s'}}>
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Current Balance</h2>
            <p className="text-6xl font-bold mb-4">${balance}</p>
            <p className="text-green-100">Available for chore payments</p>
          </div>
        </div>

        {/* Add Funds */}
        <div className="bg-white rounded-3xl p-6 shadow-xl mb-8 animate-fade-in" style={{animationDelay: '0.4s'}}>
          {!showPaymentForm ? (
            <>
              <h2 className="text-2xl font-bold mb-6 text-gray-800">💰 Add Funds</h2>
              <form onSubmit={handleAddFunds} className="space-y-4">
                <div className="flex gap-4">
                  <input
                    type="number"
                    placeholder="Amount ($)"
                    value={addFundsAmount}
                    onChange={(e) => setAddFundsAmount(e.target.value)}
                    className="flex-1 p-4 border-2 border-gray-200 rounded-xl focus:border-blue-400 transition-colors text-lg"
                    min="1"
                    max="1000"
                    step="0.01"
                    required
                  />
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
                  >
                    Continue
                  </button>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span>🔒</span>
                  <span>Secure payment powered by Stripe</span>
                </div>
              </form>
            </>
          ) : (
            <StripePaymentForm
              amount={parseFloat(addFundsAmount)}
              onSuccess={handlePaymentSuccess}
              onError={handlePaymentError}
              onCancel={() => setShowPaymentForm(false)}
            />
          )}
        </div>

        {/* Recent Transactions */}
        <div className="bg-white rounded-3xl p-6 shadow-xl animate-fade-in" style={{animationDelay: '0.6s'}}>
          <h2 className="text-2xl font-bold mb-6 text-gray-800">📊 Recent Transactions</h2>
          <div className="space-y-4">
            {transactions.length > 0 ? (
              transactions.map((transaction, index) => (
                <div key={transaction.transaction_id || index} className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
                  <div>
                    <h3 className="font-bold text-gray-800">
                      {transaction.type === 'chore_payment' ? '🎯 Chore Payment' : '💰 Funds Added'}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {new Date(transaction.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`text-xl font-bold ${transaction.type === 'chore_payment' ? 'text-red-600' : 'text-green-600'}`}>
                      {transaction.type === 'chore_payment' ? '-' : '+'}${transaction.amount}
                    </p>
                    <p className="text-sm text-gray-500">{transaction.status}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p className="text-xl">📝 No transactions yet</p>
                <p>Your transaction history will appear here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};