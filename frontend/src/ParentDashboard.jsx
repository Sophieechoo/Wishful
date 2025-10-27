import React, { useState, useEffect } from 'react';
import vector from "./img/Vector.png";
import { AIChatbot } from './AIChatbot';

export const ParentDashboard = ({ onNavigate }) => {
  const [chores, setChores] = useState([
    { id: 1, title: 'Clean bedroom', description: 'Make bed, organize toys, vacuum floor', reward: 5, child: 'Alex', status: 'completed' },
    { id: 2, title: 'Take out trash', description: 'Empty all trash cans and take to curb', reward: 3, child: 'Sam', status: 'pending' }
  ]);
  const [newChore, setNewChore] = useState({ title: '', description: '', reward: '', child: '' });
  const [balance, setBalance] = useState(127);
  const [showChatbot, setShowChatbot] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);

  useEffect(() => {
    fetchChores();
    fetchBalance();
  }, []);

  const fetchChores = async () => {
    try {
      const response = await fetch('http://localhost:3002/chores?user_id=parent_001');
      if (response.ok) {
        const data = await response.json();
        const formattedChores = data.map(chore => ({
          id: chore.chore_id,
          title: chore.title,
          description: chore.description || 'No description provided',
          reward: chore.reward_coins,
          child: chore.child_name || 'Unknown',
          status: chore.status
        }));
        setChores(formattedChores);
        console.log('✅ Loaded chores from server');
      }
    } catch (error) {
      console.error('Server not available, using fallback data:', error);
      // Keep the existing hardcoded chores as fallback
    }
  };

  const fetchBalance = async () => {
    try {
      const response = await fetch('http://localhost:3002/api/balance?user_id=parent_001');
      const data = await response.json();
      setBalance(data.balance || 127);
    } catch (error) {
      console.error('Error fetching balance:', error);
      setBalance(127);
    }
  };

  const toggleChatbot = () => {
    setShowChatbot(!showChatbot);
    if (!showChatbot && chatMessages.length === 0) {
      setChatMessages([
        { type: 'ai', text: 'Hey there! 👋 I\'m your family chore expert! I can help you:\n\n🎯 Create age-appropriate chores\n💰 Calculate fair rewards\n🎵 Find motivation strategies\n📅 Plan chore schedules\n\nWhat\'s your biggest chore challenge right now?' }
      ]);
    }
  };





  const createChore = async (e) => {
    e.preventDefault();
    console.log('🎯 Creating chore:', newChore);
    
    try {
      const requestData = {
        parent_id: 'parent_001',
        child_id: 'child_001',
        title: newChore.title,
        reward_coins: parseFloat(newChore.reward)
      };
      console.log('📤 Sending to API:', requestData);
      
      const response = await fetch('http://localhost:3002/chores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestData)
      });
      
      console.log('📥 API Response status:', response.status);
      
      if (response.ok) {
        const result = await response.json();
        console.log('✅ Server Success:', result);
        
        const choreForDisplay = {
          id: result.chore.chore_id,
          title: result.chore.title,
          description: newChore.description,
          reward: result.chore.reward_coins,
          child: newChore.child,
          status: result.chore.status
        };
        setChores([...chores, choreForDisplay]);
        setNewChore({ title: '', description: '', reward: '', child: '' });
        
        // Check if it was saved to DynamoDB or locally
        if (result.message.includes('DynamoDB') || result.message.includes('created')) {
          alert('✅ Chore created successfully!');
        } else {
          alert('✅ Chore created and saved locally!');
        }
      } else {
        const errorText = await response.text();
        console.error('❌ API Error:', errorText);
        throw new Error(`API failed: ${response.status}`);
      }
    } catch (error) {
      console.error('❌ Network error:', error);
      
      // Only create local fallback if server is truly unreachable
      if (error.message.includes('fetch') || error.message.includes('NetworkError')) {
        const choreForDisplay = {
          id: Date.now(),
          title: newChore.title,
          description: newChore.description,
          reward: parseFloat(newChore.reward),
          child: newChore.child,
          status: 'pending'
        };
        setChores([...chores, choreForDisplay]);
        setNewChore({ title: '', description: '', reward: '', child: '' });
        alert('⚠️ Server offline - chore created locally only');
      } else {
        alert('❌ Failed to create chore. Please try again.');
      }
    }
  };

  const approveChore = async (choreId) => {
    try {
      const response = await fetch('http://localhost:3002/chores/approve', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          chore_id: choreId,
          parent_id: 'parent_001'
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Chore approved:', data);
        
        // Payment completed from wallet
        fetchChores();
        fetchBalance();
        alert(`💰 Paid $${data.reward_amount} from wallet! Child\'s allowance updated.`);
      } else {
        const errorData = await response.json();
        if (errorData.error === "Insufficient wallet balance") {
          alert('⚠️ Insufficient wallet balance. Please add funds first.');
        } else {
          alert('❌ Failed to approve chore');
        }
      }
    } catch (error) {
      console.error('Error approving chore:', error);
      alert('❌ Network error');
    }
  };

  return (
    <main className="bg-gradient-to-br from-[#fcf5f3] to-[#f3ebe9] min-h-screen p-6 pb-24 relative">
      {/* Corner Logo */}
      <img src={vector} alt="Wishful" className="h-8 absolute top-4 left-4 animate-fade-in" />
      
      {/* Family Balance - Top Right */}
      <div 
        className="absolute top-4 right-4 animate-fade-in cursor-pointer hover:bg-white hover:shadow-lg rounded-xl p-3 transition-all" 
        style={{animationDelay: '0.1s'}}
        onClick={() => onNavigate('wallet')}
      >
        <span className="text-2xl font-bold text-green-600">${balance}</span>
        <p className="text-sm text-gray-600">Family Wallet 💳</p>
      </div>
      
      <div className="max-w-4xl mx-auto pt-16">

        {/* Create Chore Form */}
        <div className="bg-white rounded-3xl p-6 shadow-xl mb-8 animate-fade-in" style={{animationDelay: '0.2s'}}>
          <h2 className="text-2xl font-bold mb-6 text-gray-800">✨ Create New Chore</h2>
          <form onSubmit={createChore} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Chore title (e.g., Clean room)"
              value={newChore.title}
              onChange={(e) => setNewChore({...newChore, title: e.target.value})}
              className="p-4 border-2 border-gray-200 rounded-xl focus:border-purple-400 transition-colors"
              required
            />
            <input
              type="text"
              placeholder="Child's name"
              value={newChore.child}
              onChange={(e) => setNewChore({...newChore, child: e.target.value})}
              className="p-4 border-2 border-gray-200 rounded-xl focus:border-purple-400 transition-colors"
              required
            />
            <textarea
              placeholder="Description and instructions..."
              value={newChore.description}
              onChange={(e) => setNewChore({...newChore, description: e.target.value})}
              className="p-4 border-2 border-gray-200 rounded-xl focus:border-purple-400 transition-colors md:col-span-2"
              rows="3"
              required
            />
            <input
              type="number"
              placeholder="Reward amount ($)"
              value={newChore.reward}
              onChange={(e) => setNewChore({...newChore, reward: e.target.value})}
              className="p-4 border-2 border-gray-200 rounded-xl focus:border-purple-400 transition-colors"
              required
            />
            <button
              type="submit"
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-4 rounded-xl font-bold hover:shadow-lg transform hover:scale-105 transition-all"
            >
              🎯 Create Chore
            </button>
          </form>
        </div>

        {/* Pending Chores */}
        <div className="bg-white rounded-3xl p-6 shadow-xl animate-fade-in" style={{animationDelay: '0.4s'}}>
          <h2 className="text-2xl font-bold mb-6 text-gray-800">📋 Pending Approvals</h2>
          <div className="space-y-4">
            {chores.filter(chore => chore.status === 'completed').map((chore, index) => (
              <div key={chore.id} className="bg-gradient-to-r from-yellow-50 to-orange-50 p-4 rounded-2xl border-l-4 border-yellow-400">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-lg">{chore.title}</h3>
                    <p className="text-gray-600">{chore.description}</p>
                    <p className="text-sm text-gray-500">Completed by: {chore.child}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-600">${chore.reward}</p>
                    <button
                      onClick={() => approveChore(chore.id)}
                      className="bg-green-500 text-white px-6 py-2 rounded-xl font-bold hover:bg-green-600 transform hover:scale-105 transition-all mt-2"
                    >
                      💰 Approve & Pay
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {chores.filter(chore => chore.status === 'completed').length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <p className="text-xl">🎉 No pending approvals!</p>
                <p>Your kids are working hard on their chores.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <AIChatbot 
        showChatbot={showChatbot} 
        toggleChatbot={toggleChatbot} 
        chatMessages={chatMessages} 
        setChatMessages={setChatMessages} 
      />
    </main>
  );
};