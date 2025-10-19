import React, { useState } from 'react';

export const AIChatbot = ({ showChatbot, toggleChatbot, chatMessages, setChatMessages }) => {
  const [chatInput, setChatInput] = useState('');

  const generateAIResponse = (message) => {
    const lowerMessage = message.toLowerCase();
    
    // Extract age from various formats
    const ageMatch = lowerMessage.match(/\b(\d+)\b/);
    const age = ageMatch ? parseInt(ageMatch[1]) : null;
    
    // More flexible keyword matching
    const hasChoreKeywords = /chore|task|job|work|help|clean|organize|do/.test(lowerMessage);
    const hasRewardKeywords = /reward|pay|money|dollar|fair|much|worth|allowance/.test(lowerMessage);
    const hasMotivationKeywords = /motivat|reluctant|won't|refuse|lazy|don't want|hate|boring/.test(lowerMessage);
    const hasAgeKeywords = /year|age|old|kid|child|teen/.test(lowerMessage);
    
    // Handle specific questions and scenarios
    if (lowerMessage.includes('10') && hasChoreKeywords) {
      return "Perfect! For 10-year-olds, try: Vacuum their room ($4), Load dishwasher ($4), Take out trash ($3), Fold their laundry ($5), Clean bathroom sink ($4), Organize closet ($5). They can handle real responsibility!";
    }
    
    if (lowerMessage.includes('7') && hasChoreKeywords) {
      return "Great age! 7-year-olds can do: Make bed ($3), Set table ($3), Water plants ($3), Feed pets ($3), Sort toys ($2), Match socks ($2). Perfect for building good habits!";
    }
    
    // General chore suggestions
    if (hasChoreKeywords) {
      if (age) {
        if (age <= 5) return `For ${age}-year-olds: Put toys away ($1), Help set table ($2), Feed pets with help ($2), Sort colors ($1). Keep it simple and fun!`;
        if (age <= 8) return `${age}-year-olds can handle: Make bed ($3), Clear table ($3), Water plants ($3), Organize backpack ($2), Simple dusting ($3).`;
        if (age <= 12) return `Great age for responsibility! ${age}-year-olds: Vacuum room ($4), Load dishwasher ($4), Take out trash ($3), Fold laundry ($5), Clean mirrors ($3).`;
        return `${age}-year-olds can do almost anything: Full laundry ($6), Clean bathrooms ($7), Mow lawn ($8), Cook meals ($6), Deep clean rooms ($7).`;
      }
      return "I'd love to suggest chores! What's your child's age? Different ages can handle different tasks and rewards.";
    }
    
    // Reward questions
    if (hasRewardKeywords) {
      if (age) {
        if (age <= 6) return `For ${age}-year-olds, $1-2 per chore is fair. Focus more on praise and stickers than money at this age!`;
        if (age <= 9) return `${age}-year-olds typically earn $2-4 per chore. Consider their effort and time spent!`;
        if (age <= 12) return `Fair range for ${age}-year-olds is $3-6 per chore, depending on difficulty and time required.`;
        return `Teens can earn $4-8+ per chore. They can handle bigger tasks that deserve better pay!`;
      }
      return "Rewards depend on age and task difficulty. What age child are we talking about? I can suggest fair amounts!";
    }
    
    // Motivation issues
    if (hasMotivationKeywords) {
      return "Try these tricks: Play their favorite music, set a timer for races, let them choose between 2-3 chores, make a colorful chart, celebrate wins with high-fives, and start with just 5 minutes. What specific issue are you facing?";
    }
    
    // Age-specific responses
    if (age && hasAgeKeywords) {
      return `${age} is a wonderful age for learning responsibility! Would you like chore ideas, reward suggestions, or motivation tips for your ${age}-year-old?`;
    }
    
    // Common questions
    if (/how|what|when|where|why/.test(lowerMessage)) {
      if (lowerMessage.includes('start')) return "Start with 1-2 simple chores and build up gradually. Even 3-year-olds can put toys away!";
      if (lowerMessage.includes('often')) return "Daily chores build habits best, but 2-3 times per week works too. Consistency matters more than frequency!";
      return "I can help with chore planning! What specifically would you like to know about chores, rewards, or motivation?";
    }
    
    // Greetings
    if (/^(hi|hello|hey|good morning|good afternoon)/.test(lowerMessage)) {
      return "Hi! I'm your chore assistant. I can suggest age-appropriate tasks, fair rewards, and motivation tips. What can I help you with?";
    }
    
    // Thanks
    if (/thank|thanks|appreciate/.test(lowerMessage)) {
      return "You're so welcome! I love helping families make chores work better. Need anything else?";
    }
    
    // Yes/No responses
    if (/^(yes|yeah|yep|sure|ok|okay)/.test(lowerMessage)) {
      return "Great! What would you like to know more about - specific chore ideas, reward amounts, or motivation strategies?";
    }
    
    // Default conversational response
    return "I'm here to help with all things chores! I can suggest tasks by age, recommend fair rewards, share motivation tips, or answer specific questions. What's on your mind?";
  };
  
  const sendChatMessage = (message) => {
    setChatMessages(prev => [...prev, { type: 'user', text: message }]);
    
    setTimeout(() => {
      const response = generateAIResponse(message);
      setChatMessages(prev => [...prev, { type: 'ai', text: response }]);
    }, 800);
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (chatInput.trim()) {
      sendChatMessage(chatInput);
      setChatInput('');
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {showChatbot && (
        <div className="bg-white rounded-2xl shadow-2xl w-80 h-96 mb-4 flex flex-col animate-fade-in">
          <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white p-4 rounded-t-2xl">
            <div className="flex justify-between items-center">
              <h3 className="font-bold flex items-center gap-2">
                🤖 AI Assistant
              </h3>
              <button onClick={toggleChatbot} className="text-white hover:text-gray-200">
                ✕
              </button>
            </div>
          </div>
          
          <div className="flex-1 p-4 overflow-y-auto space-y-3">
            {chatMessages.map((msg, index) => (
              <div key={index} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs p-3 rounded-lg ${
                  msg.type === 'user' 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
          </div>
          
          <div className="p-4 border-t">
            <form onSubmit={handleChatSubmit} className="flex gap-2 mb-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask me anything..."
                className="flex-1 p-2 border border-gray-300 rounded-lg focus:border-blue-400 transition-colors"
              />
              <button
                type="submit"
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
              >
                Send
              </button>
            </form>
            <div className="grid grid-cols-2 gap-1">
              <button
                onClick={() => sendChatMessage('Chores for 10 year old')}
                className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs hover:bg-blue-200 transition-colors"
              >
                Age 10 ideas
              </button>
              <button
                onClick={() => sendChatMessage('How much should I pay?')}
                className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs hover:bg-purple-200 transition-colors"
              >
                Fair pay
              </button>
              <button
                onClick={() => sendChatMessage('My kid refuses to help')}
                className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs hover:bg-green-200 transition-colors"
              >
                Won't help
              </button>
              <button
                onClick={() => sendChatMessage('When should kids start chores?')}
                className="bg-orange-100 text-orange-800 px-2 py-1 rounded text-xs hover:bg-orange-200 transition-colors"
              >
                When to start
              </button>
            </div>
          </div>
        </div>
      )}
      
      <button
        onClick={toggleChatbot}
        className="bg-gradient-to-r from-blue-500 to-purple-500 text-white w-14 h-14 rounded-full shadow-lg hover:shadow-xl transform hover:scale-110 transition-all flex items-center justify-center text-2xl"
      >
        🤖
      </button>
    </div>
  );
};