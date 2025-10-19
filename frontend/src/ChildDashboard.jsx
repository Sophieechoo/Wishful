import React, { useState, useEffect, useCallback } from 'react';
import vector from "./img/Vector.png";

export const ChildDashboard = ({ onNavigate }) => {
  const [chores, setChores] = useState([]);
  const [balance, setBalance] = useState(0);
  const [childName] = useState('Alex'); // Mock child name

  const fetchChores = async () => {
    try {
      const response = await fetch('http://localhost:3002/chores?user_id=child_001'); // TODO: Get from auth context
      if (response.ok) {
        const data = await response.json();
        // Convert backend format to frontend format
        const formattedChores = data.map(chore => ({
          id: chore.chore_id,
          chore_id: chore.chore_id, // Keep original ID for API calls
          title: chore.title,
          description: chore.description || 'Complete this task',
          reward: chore.reward_coins,
          child: childName,
          status: chore.status
        }));
        setChores(formattedChores);
        console.log('✅ Loaded chores from server');
      }
    } catch (error) {
      console.error('Server not available:', error);
      // Keep empty array as fallback
    }
  };

  useEffect(() => {
    fetchChores();
    fetchBalance();
  }, []);

  const fetchBalance = async () => {
    try {
      const response = await fetch('http://localhost:3002/api/balance?user_id=child_001'); // TODO: Get from auth context
      const data = await response.json();
      setBalance(data.balance || 0);
    } catch (error) {
      console.error('Error fetching balance:', error);
      setBalance(0); // Fallback
    }
  };

  const completeChore = async (choreId) => {
    try {
      const response = await fetch('http://localhost:3002/chores/complete', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          chore_id: choreId,
          child_id: 'child_001'
        })
      });
      if (response.ok) {
        console.log('✅ Chore marked as completed');
        fetchChores(); // Refresh the chore list
      } else {
        console.error('Failed to complete chore');
      }
    } catch (error) {
      console.error('Error completing chore:', error);
    }
  };

  const getBalanceColor = () => {
    if (balance >= 50) return 'text-green-500';
    if (balance >= 20) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getBalanceEmoji = () => {
    if (balance >= 50) return '🤑';
    if (balance >= 20) return '😊';
    return '😅';
  };

  return (
    <main className="bg-gradient-to-br from-[#fcf5f3] to-[#f3ebe9] min-h-screen p-6 pb-24 relative">
      {/* Corner Logo */}
      <img src={vector} alt="Wishful" className="h-8 absolute top-4 left-4 animate-fade-in" />
      
      <div className="max-w-4xl mx-auto pt-16">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 animate-fade-in">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">My Dashboard 👋</h1>
          </div>
        </div>

        {/* Balance Card */}
        <div className="bg-gradient-to-r from-purple-400 to-pink-400 rounded-3xl p-6 shadow-xl mb-8 text-white animate-fade-in" style={{animationDelay: '0.2s'}}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">My Savings {getBalanceEmoji()}</h2>
              <p className={`text-4xl font-bold ${getBalanceColor()}`}>${balance}</p>
              <p className="text-purple-100 mt-2">Keep earning to reach your wishlist goals!</p>
            </div>
            <div className="text-6xl opacity-20">💰</div>
          </div>
          <button
            onClick={() => onNavigate('wishlist')}
            className="bg-white text-purple-600 px-6 py-3 rounded-xl font-bold hover:shadow-lg transform hover:scale-105 transition-all mt-4"
          >
            🎁 View My Wishlist
          </button>
        </div>

        {/* Available Chores */}
        <div className="bg-white rounded-3xl p-6 shadow-xl mb-6 animate-fade-in" style={{animationDelay: '0.4s'}}>
          <h2 className="text-2xl font-bold mb-6 text-gray-800">🎯 My Chores</h2>
          <div className="grid gap-4">
            {chores.filter(chore => chore.status === 'pending').map((chore, index) => (
              <div key={chore.id} className="bg-gradient-to-r from-blue-50 to-cyan-50 p-4 rounded-2xl border-l-4 border-blue-400">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-lg flex items-center gap-2">
                      📝 {chore.title}
                    </h3>
                    <p className="text-gray-600 mt-1">{chore.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-600">${chore.reward}</p>
                    <button
                      onClick={() => completeChore(chore.chore_id || chore.id)}
                      className="bg-blue-500 text-white px-6 py-2 rounded-xl font-bold hover:bg-blue-600 transform hover:scale-105 transition-all mt-2"
                    >
                      ✅ Mark Done
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {chores.filter(chore => chore.status === 'pending').length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <p className="text-xl">🎉 All caught up!</p>
                <p>No chores available right now. Great job!</p>
              </div>
            )}
          </div>
        </div>

        {/* Completed Chores */}
        <div className="bg-white rounded-3xl p-6 shadow-xl animate-fade-in" style={{animationDelay: '0.6s'}}>
          <h2 className="text-2xl font-bold mb-6 text-gray-800">⏳ Waiting for Approval</h2>
          <div className="space-y-4">
            {chores.filter(chore => chore.status === 'completed').map((chore, index) => (
              <div key={chore.id} className="bg-gradient-to-r from-yellow-50 to-orange-50 p-4 rounded-2xl border-l-4 border-yellow-400">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-lg flex items-center gap-2">
                      ⏰ {chore.title}
                    </h3>
                    <p className="text-gray-600">Waiting for parent approval...</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-orange-600">${chore.reward}</p>
                    <p className="text-sm text-gray-500">Pending</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
};