import React, { useState, useEffect } from 'react';
import vector from "./img/Vector.png";

export const WishlistPage = ({ onNavigate }) => {
  const [wishlist, setWishlist] = useState([]);
  const [newItem, setNewItem] = useState({ name: '', cost: '' });
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    fetchWishlist();
    fetchBalance();
  }, []);

  const fetchWishlist = async () => {
    try {
      const response = await fetch('http://localhost:3002/api/wishlist');
      const data = await response.json();
      // Filter out redeemed items
      const activeItems = data.filter(item => item.status !== 'redeemed');
      setWishlist(activeItems);
    } catch (error) {
      console.error('Error fetching wishlist:', error);
    }
  };

  const fetchBalance = async () => {
    try {
      const response = await fetch('http://localhost:3002/api/balance?user_id=child_001');
      const data = await response.json();
      setBalance(data.balance);
    } catch (error) {
      console.error('Error fetching balance:', error);
    }
  };

  const addItem = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:3002/api/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem)
      });
      if (response.ok) {
        setNewItem({ name: '', cost: '' });
        fetchWishlist();
      }
    } catch (error) {
      console.error('Error adding item:', error);
    }
  };

  const redeemItem = async (itemId) => {
    const item = wishlist.find(w => w.id === itemId);
    console.log('🎁 Attempting to redeem:', { itemId, itemName: item?.name, itemCost: item?.cost, currentBalance: balance });
    
    try {
      const response = await fetch('http://localhost:3002/api/wishlist/redeem', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId })
      });
      
      const result = await response.json();
      
      if (response.ok) {
        console.log('✅ Item redeemed successfully:', result.message);
        alert(`🎉 ${result.message}`);
        fetchWishlist();
        fetchBalance();
      } else {
        console.error('❌ Redeem failed:', result.error);
        if (result.error === 'Not enough coins') {
          alert(`💰 You need ${item?.cost - balance} more coins to redeem "${item?.name}"!`);
        } else {
          alert(`Failed to redeem item: ${result.error}`);
        }
      }
    } catch (error) {
      console.error('Error redeeming item:', error);
      alert('Network error occurred while redeeming item');
    }
  };

  const getItemEmoji = (name) => {
    const lower = name.toLowerCase();
    if (lower.includes('robux') || lower.includes('game')) return '🎮';
    if (lower.includes('snack') || lower.includes('candy')) return '🍭';
    if (lower.includes('toy')) return '🧸';
    if (lower.includes('book')) return '📚';
    if (lower.includes('phone') || lower.includes('gadget')) return '📱';
    return '🎁';
  };

  const canAfford = (cost) => {
    const affordable = balance >= cost;
    console.log(`💰 Can afford ${cost} coins? ${affordable} (balance: ${balance})`);
    return affordable;
  };

  return (
    <main className="bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 min-h-screen p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 animate-fade-in">
          <div className="flex items-center gap-4 mb-4 md:mb-0">
            <button 
              onClick={() => onNavigate('child')}
              className="bg-white/80 backdrop-blur-sm p-3 rounded-full shadow-lg hover:shadow-xl hover:scale-110 transition-all text-gray-700"
            >
              ←
            </button>
            <img src={vector} alt="Wishful" className="h-14" />
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">My Wishlist ✨</h1>
              <p className="text-gray-600 text-lg">Dream big, save smart!</p>
            </div>
          </div>
          <div className="bg-gradient-to-r from-emerald-400 to-green-500 rounded-3xl px-8 py-4 shadow-xl text-white">
            <div className="text-center">
              <div className="text-3xl font-bold">${balance}</div>
              <p className="text-emerald-100 text-sm font-medium">💰 Available Balance</p>
            </div>
          </div>
        </div>

        {/* Add Item Form */}
        <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 shadow-2xl mb-10 border border-white/20 animate-fade-in" style={{animationDelay: '0.2s'}}>
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">🌟 Add New Dream</h2>
            <p className="text-gray-600">What would you like to save up for?</p>
          </div>
          <form onSubmit={addItem} className="flex flex-col md:flex-row gap-4">
            <input
              type="text"
              placeholder="✨ What's your dream? (e.g., Nintendo Switch, Art Supplies)"
              value={newItem.name}
              onChange={(e) => setNewItem({...newItem, name: e.target.value})}
              className="flex-1 p-5 border-2 border-purple-200 rounded-2xl focus:border-purple-400 focus:ring-4 focus:ring-purple-100 transition-all bg-white/80 text-lg"
              required
            />
            <input
              type="number"
              placeholder="💰 Price"
              value={newItem.cost}
              onChange={(e) => setNewItem({...newItem, cost: e.target.value})}
              className="md:w-40 p-5 border-2 border-purple-200 rounded-2xl focus:border-purple-400 focus:ring-4 focus:ring-purple-100 transition-all bg-white/80 text-lg"
              required
            />
            <button
              type="submit"
              className="bg-gradient-to-r from-purple-500 via-pink-500 to-purple-600 text-white px-8 py-5 rounded-2xl font-bold hover:shadow-2xl transform hover:scale-105 transition-all text-lg"
            >
              🎯 Add to Wishlist
            </button>
          </form>
        </div>

        {/* Wishlist Items */}
        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {wishlist.map((item, index) => (
            <div 
              key={item.id} 
              className={`group relative bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl animate-fade-in transform hover:scale-105 transition-all duration-300 border border-white/30 ${
                canAfford(item.cost) 
                  ? 'ring-4 ring-emerald-300 shadow-emerald-200/50' 
                  : 'hover:shadow-purple-200/50'
              }`}
              style={{animationDelay: `${0.4 + index * 0.1}s`}}
            >
              {canAfford(item.cost) && (
                <div className="absolute -top-3 -right-3 bg-gradient-to-r from-emerald-400 to-green-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg">
                  ✨ Ready!
                </div>
              )}
              
              <div className="text-center">
                <div className="text-8xl mb-6 group-hover:scale-110 transition-transform duration-300">
                  {getItemEmoji(item.name)}
                </div>
                <h3 className="font-bold text-2xl mb-3 text-gray-800 leading-tight">{item.name}</h3>
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent text-4xl font-bold mb-6">
                  ${item.cost}
                </div>
                
                {canAfford(item.cost_coins || item.cost) ? (
                  <button
                    onClick={() => redeemItem(item.id)}
                    className="w-full bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 text-white py-4 rounded-2xl font-bold hover:shadow-2xl transform hover:scale-105 transition-all text-lg"
                  >
                    🎉 Claim Your Dream!
                  </button>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 py-4 rounded-2xl font-bold border border-purple-200">
                      💰 Save ${item.cost - balance} more
                    </div>
                    <div className="space-y-3">
                      <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                        <div 
                          className="bg-gradient-to-r from-purple-500 via-pink-500 to-purple-600 h-4 rounded-full transition-all duration-700 shadow-lg"
                          style={{width: `${Math.min((balance / item.cost) * 100, 100)}%`}}
                        ></div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-600 font-medium">
                          {Math.round((balance / item.cost) * 100)}% saved
                        </span>
                        <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full font-bold">
                          ${balance} / ${item.cost}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          
          {wishlist.length === 0 && (
            <div className="col-span-full text-center py-16 animate-fade-in" style={{animationDelay: '0.4s'}}>
              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-12 shadow-xl border border-white/30">
                <div className="text-8xl mb-6">🌟</div>
                <h3 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
                  Your Dream List Awaits!
                </h3>
                <p className="text-gray-600 text-lg mb-6">Start adding the amazing things you want to save up for.</p>
                <div className="text-4xl">✨🎁🌈</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};