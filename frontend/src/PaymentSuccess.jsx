import React, { useEffect } from 'react';
import vector from "./img/Vector.png";

export const PaymentSuccess = ({ onNavigate }) => {
  useEffect(() => {
    // Confetti animation
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    function randomInRange(min, max) {
      return Math.random() * (max - min) + min;
    }

    const interval = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      
      // Create confetti effect (simplified version)
      console.log('🎉 Confetti!', particleCount);
    }, 250);

    return () => clearInterval(interval);
  }, []);

  return (
    <main className="bg-gradient-to-br from-green-100 to-emerald-100 min-h-screen flex items-center justify-center p-6">
      <div className="max-w-2xl mx-auto text-center">
        {/* Success Animation */}
        <div className="animate-bounce mb-8">
          <div className="text-8xl mb-4">🎉</div>
          <div className="text-6xl mb-4">💰</div>
        </div>

        {/* Success Message */}
        <div className="bg-white rounded-3xl p-8 shadow-2xl animate-fade-in">
          <img src={vector} alt="Wishful" className="h-16 mx-auto mb-6" />
          
          <h1 className="text-4xl font-bold text-green-600 mb-4">
            Payment Successful! 🎊
          </h1>
          
          <p className="text-xl text-gray-700 mb-6">
            Coins have been added to your child's balance!
          </p>
          
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 mb-8">
            <div className="flex items-center justify-center gap-4 text-2xl font-bold text-green-700">
              <span>💎</span>
              <span>Reward Delivered</span>
              <span>💎</span>
            </div>
            <p className="text-green-600 mt-2">
              Your child can now use their earned coins for wishlist items!
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => onNavigate('parent')}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-4 rounded-xl font-bold hover:shadow-lg transform hover:scale-105 transition-all"
            >
              👨‍👩‍👧‍👦 Back to Parent Dashboard
            </button>
            
            <button
              onClick={() => onNavigate('child')}
              className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-8 py-4 rounded-xl font-bold hover:shadow-lg transform hover:scale-105 transition-all"
            >
              👧 View Child Dashboard
            </button>
          </div>

          {/* Fun Stats */}
          <div className="mt-8 grid grid-cols-3 gap-4 text-center">
            <div className="bg-yellow-50 rounded-xl p-4">
              <div className="text-2xl">🏆</div>
              <p className="font-bold text-yellow-600">Great Job!</p>
              <p className="text-sm text-gray-600">Teaching responsibility</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-4">
              <div className="text-2xl">💡</div>
              <p className="font-bold text-blue-600">Learning</p>
              <p className="text-sm text-gray-600">Financial literacy</p>
            </div>
            <div className="bg-green-50 rounded-xl p-4">
              <div className="text-2xl">🎯</div>
              <p className="font-bold text-green-600">Goals</p>
              <p className="text-sm text-gray-600">Achieved together</p>
            </div>
          </div>
        </div>

        {/* Floating Elements */}
        <div className="fixed top-10 left-10 text-4xl animate-bounce" style={{animationDelay: '0.5s'}}>🌟</div>
        <div className="fixed top-20 right-10 text-4xl animate-bounce" style={{animationDelay: '1s'}}>💫</div>
        <div className="fixed bottom-20 left-20 text-4xl animate-bounce" style={{animationDelay: '1.5s'}}>🎈</div>
        <div className="fixed bottom-10 right-20 text-4xl animate-bounce" style={{animationDelay: '2s'}}>🎊</div>
      </div>
    </main>
  );
};