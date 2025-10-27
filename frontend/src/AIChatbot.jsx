import React, { useState, useRef, useEffect } from 'react';

export const AIChatbot = ({ showChatbot, toggleChatbot, chatMessages, setChatMessages }) => {
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollTo({
      top: messagesEndRef.current.scrollHeight,
      behavior: 'smooth'
    });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages, isTyping]);

  const generateAIResponse = async (message) => {
    // Try to use the backend AI service first
    try {
      const response = await fetch('http://localhost:3002/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: message,
          user_id: 'parent_001'
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        return data.reply || generateFallbackResponse(message);
      }
    } catch (error) {
      console.log('Backend AI unavailable, using enhanced fallback');
    }
    
    // Enhanced fallback logic
    return generateFallbackResponse(message);
  };

  const generateFallbackResponse = (message) => {
    const lowerMessage = message.toLowerCase();
    
    // Extract age and other context
    const ageMatch = lowerMessage.match(/\b(\d+)\s*(?:year|yr|y\.?o\.?)?\s*old|age\s*(\d+)|\b(\d+)\s*(?:year|yr)/);
    const age = ageMatch ? parseInt(ageMatch[1] || ageMatch[2] || ageMatch[3]) : null;
    
    // Enhanced keyword detection
    const hasChoreKeywords = /chore|task|job|work|help|clean|organize|do|housework|responsibility/.test(lowerMessage);
    const hasRewardKeywords = /reward|pay|money|dollar|fair|much|worth|allowance|earn|payment/.test(lowerMessage);
    const hasMotivationKeywords = /motivat|reluctant|won't|refuse|lazy|don't want|hate|boring|struggle|difficult/.test(lowerMessage);
    const hasTimeKeywords = /when|time|schedule|frequency|often|daily|weekly/.test(lowerMessage);
    const hasDifficultyKeywords = /hard|easy|difficult|simple|complex|challenging/.test(lowerMessage);
    
    // Specific age-based responses with more detail
    if (age && hasChoreKeywords) {
      if (age <= 4) {
        return `Perfect for ${age}-year-olds! 🌟\n\n• Put toys in bins ($1-2)\n• Help feed pets ($2)\n• Sort socks by color ($1)\n• Wipe low surfaces ($2)\n\nTip: Make it a game with songs and timers! At this age, focus on building habits rather than perfection.`;
      }
      if (age <= 7) {
        return `Great age for building responsibility! ${age}-year-olds can handle:\n\n• Make their bed ($3)\n• Set/clear table ($3)\n• Water plants ($2)\n• Match and fold socks ($3)\n• Organize backpack ($2)\n\nTip: Use visual checklists and celebrate completion with stickers or high-fives!`;
      }
      if (age <= 10) {
        return `${age}-year-olds are ready for real responsibility! 💪\n\n• Vacuum their room ($4-5)\n• Load/unload dishwasher ($4)\n• Take out trash ($3)\n• Fold and put away laundry ($5)\n• Clean bathroom sink/mirror ($4)\n\nTip: They can follow multi-step instructions and take pride in quality work!`;
      }
      if (age <= 13) {
        return `Excellent! ${age}-year-olds can handle complex tasks:\n\n• Complete laundry cycle ($6-7)\n• Clean entire bathroom ($7)\n• Vacuum multiple rooms ($6)\n• Prepare simple meals ($5-8)\n• Organize closets/drawers ($5)\n\nTip: Give them ownership of specific areas and let them develop their own systems!`;
      }
      return `${age}-year-olds can do almost adult-level work! 🏆\n\n• Deep clean rooms ($8-10)\n• Yard work/mowing ($10-15)\n• Meal planning & cooking ($8-12)\n• Car washing ($10)\n• Home maintenance tasks ($8-15)\n\nTip: Treat them as partners in household management!`;
    }
    
    // Reward calculation questions
    if (hasRewardKeywords) {
      if (age) {
        const baseRate = age <= 5 ? '$1-2' : age <= 8 ? '$2-4' : age <= 12 ? '$3-6' : '$5-10+';
        return `For ${age}-year-olds, I recommend ${baseRate} per chore. 💰\n\nFactors to consider:\n• Time required (15 min = $3-4)\n• Difficulty level\n• Your family budget\n• Local allowance standards\n\nRemember: The goal is teaching responsibility, not just payment!`;
      }
      return "Reward amounts depend on several factors! 🤔\n\n• Child's age and abilities\n• Time and effort required\n• Complexity of the task\n• Your family's budget\n\nWhat's your child's age? I can give you specific recommendations!";
    }
    
    // Motivation and resistance issues
    if (hasMotivationKeywords) {
      return "Dealing with chore resistance? Here are proven strategies: 🎯\n\n🎵 Play energetic music\n⏰ Use timers for 'beat the clock' games\n🎨 Let them choose from 2-3 options\n📊 Create visual progress charts\n🎉 Celebrate small wins immediately\n👥 Work alongside them initially\n🏆 Set up achievement levels\n\nWhat specific resistance are you seeing? I can give more targeted advice!";
    }
    
    // Timing and scheduling questions
    if (hasTimeKeywords) {
      return "Great question about timing! ⏰\n\n🌅 **Best times:**\n• After school (energy boost)\n• Weekend mornings\n• Before fun activities\n\n📅 **Frequency tips:**\n• Daily: Simple tasks (bed, dishes)\n• Weekly: Bigger jobs (vacuum, laundry)\n• Monthly: Deep cleaning\n\n🎯 **Pro tip:** Link chores to existing routines for automatic habits!";
    }
    
    // Difficulty assessment
    if (hasDifficultyKeywords) {
      return "Let me help you match difficulty to ability! 🎯\n\n**Easy (5-10 min):** Sorting, wiping, organizing\n**Medium (15-20 min):** Vacuuming, dishes, laundry folding\n**Hard (30+ min):** Deep cleaning, meal prep, yard work\n\nWhat specific task are you wondering about? I can break it down by age!";
    }
    
    // Greetings with more personality
    if (/^(hi|hello|hey|good morning|good afternoon|sup|yo)/.test(lowerMessage)) {
      const greetings = [
        "Hey there! 👋 I'm your family's chore coach! Ready to turn household tasks into fun achievements?",
        "Hello! 🌟 I'm here to help make chores work better for your family. What's your biggest challenge?",
        "Hi! 🎯 I specialize in age-appropriate chores and fair rewards. How can I help today?"
      ];
      return greetings[Math.floor(Math.random() * greetings.length)];
    }
    
    // Thanks responses
    if (/thank|thanks|appreciate|helpful/.test(lowerMessage)) {
      return "You're so welcome! 😊 I love helping families succeed with chores. Got any other questions? I'm here to help make household management easier!";
    }
    
    // General chore questions
    if (hasChoreKeywords && !age) {
      return "I'd love to help with chore planning! 🏠\n\nTo give you the best suggestions, could you tell me:\n• Your child's age?\n• Any specific areas they need help with?\n• Current challenges you're facing?\n\nI can suggest perfect tasks and fair rewards!";
    }
    
    // Default with more engagement
    return "I'm your family chore expert! 🏆 I can help with:\n\n🎯 Age-appropriate task suggestions\n💰 Fair reward calculations\n🎵 Motivation strategies\n📅 Scheduling tips\n🏅 Building responsibility\n\nWhat would you like to explore first?";
  };
  
  const sendChatMessage = async (message) => {
    setChatMessages(prev => [...prev, { type: 'user', text: message }]);
    setIsTyping(true);
    
    try {
      const response = await generateAIResponse(message);
      
      // Simulate typing delay for better UX
      setTimeout(() => {
        setChatMessages(prev => [...prev, { type: 'ai', text: response }]);
        setIsTyping(false);
      }, 1200);
    } catch (error) {
      setTimeout(() => {
        setChatMessages(prev => [...prev, { 
          type: 'ai', 
          text: "I'm having a moment! 😅 Could you try asking that again?" 
        }]);
        setIsTyping(false);
      }, 800);
    }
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
          
          <div className="flex-1 p-4 overflow-y-auto space-y-3" ref={messagesEndRef}>
            {chatMessages.map((msg, index) => (
              <div key={index} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs p-3 rounded-lg shadow-sm ${
                  msg.type === 'user' 
                    ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white' 
                    : 'bg-white text-gray-800 border border-gray-200'
                }`}>
                  <div className="whitespace-pre-line text-sm leading-relaxed">
                    {msg.text}
                  </div>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white text-gray-800 border border-gray-200 p-3 rounded-lg shadow-sm">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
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
                disabled={isTyping}
                className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all transform hover:scale-105 disabled:opacity-50 disabled:transform-none font-medium"
              >
                {isTyping ? '...' : 'Send'}
              </button>
            </form>
            <div className="grid grid-cols-2 gap-1">
              <button
                onClick={() => sendChatMessage('Chores for my 8 year old')}
                className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs hover:bg-blue-200 transition-colors font-medium"
                disabled={isTyping}
              >
                🎯 Age 8 ideas
              </button>
              <button
                onClick={() => sendChatMessage('Fair rewards for chores?')}
                className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs hover:bg-purple-200 transition-colors font-medium"
                disabled={isTyping}
              >
                💰 Fair rewards
              </button>
              <button
                onClick={() => sendChatMessage('My child won\'t do chores')}
                className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs hover:bg-green-200 transition-colors font-medium"
                disabled={isTyping}
              >
                🎵 Motivation tips
              </button>
              <button
                onClick={() => sendChatMessage('Best time for chores?')}
                className="bg-orange-100 text-orange-800 px-2 py-1 rounded text-xs hover:bg-orange-200 transition-colors font-medium"
                disabled={isTyping}
              >
                ⏰ Timing advice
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