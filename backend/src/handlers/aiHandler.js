/**
 * @fileoverview AI agent handler using AWS Bedrock for chore management assistance
 */

import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";
import { getData, saveData } from "../utils/dbUtils.js";
import dotenv from "dotenv";

dotenv.config();

const bedrock = new BedrockRuntimeClient({ 
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});
const MODEL_ID = process.env.MODEL_ID || "anthropic.claude-3-5-sonnet-20240620";

const SYSTEM_PROMPT = `You are an expert family chore management AI assistant specializing in child development and household responsibility. You help parents create age-appropriate chore systems that build life skills while being fair and motivating.

Your expertise includes:
- Child development stages and appropriate responsibilities
- Fair reward systems that teach money management
- Motivation strategies for reluctant children
- Building sustainable family routines
- Positive reinforcement techniques

If a tool is needed, respond with ONLY this JSON (no extra text):
{"tool":"<name>","args":{...}}

Available tools:
- suggest_chores(child_age, interests?) -> suggests age-appropriate chores with detailed explanations
- calculate_reward(difficulty, time_minutes) -> calculates fair rewards based on effort and time
- get_family_stats(user_id) -> provides family progress and achievement insights
- motivate_child(child_name, completed_chores) -> creates personalized encouragement

If no tool is needed, provide helpful, encouraging, and practical advice. Use emojis sparingly but effectively. Keep responses conversational but informative. Focus on building family success and child confidence.`;

/**
 * Calls AWS Bedrock to get AI response
 * @param {string} userMsg - User's message
 * @returns {string} AI response
 */
async function callBedrock(userMsg) {
  try {
    console.log("Calling Bedrock with model:", MODEL_ID);
    
    const body = {
      anthropic_version: "bedrock-2023-05-31",
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userMsg }],
      max_tokens: 400,
      temperature: 0.2,
    };

    const command = new InvokeModelCommand({
      modelId: MODEL_ID,
      contentType: "application/json",
      accept: "application/json",
      body: new TextEncoder().encode(JSON.stringify(body)),
    });

    const response = await bedrock.send(command);
    const payload = JSON.parse(new TextDecoder().decode(response.body));
    console.log("Bedrock response:", payload);
    return payload.content?.[0]?.text?.trim() || "";
  } catch (error) {
    console.error("Bedrock error details:", {
      message: error.message,
      code: error.name,
      region: process.env.AWS_REGION,
      modelId: MODEL_ID,
      hasCredentials: !!(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY)
    });
    return "I'm having trouble connecting to my AI brain right now.";
  }
}

/**
 * Suggests age-appropriate chores
 * @param {number} child_age - Age of the child
 * @param {string} interests - Child's interests (optional)
 * @returns {Object} Suggested chores with rewards
 */
function toolSuggestChores(child_age, interests = "") {
  const choresByAge = {
    "3-5": {
      chores: [
        { task: "Put toys in designated bins", coins: 2, time: "5-10 min", skills: "Organization, following directions" },
        { task: "Help feed pets (with supervision)", coins: 3, time: "5 min", skills: "Responsibility, animal care" },
        { task: "Match socks by color/pattern", coins: 2, time: "10 min", skills: "Sorting, pattern recognition" },
        { task: "Wipe low surfaces with cloth", coins: 2, time: "5 min", skills: "Cleaning, motor skills" },
        { task: "Sort silverware from dishwasher", coins: 3, time: "5 min", skills: "Sorting, helping family" }
      ],
      developmental_notes: "Focus on simple, concrete tasks. Use visual aids and make it fun with songs or games. Praise effort over perfection.",
      motivation_tips: "Use sticker charts, play music, work alongside them, celebrate with high-fives"
    },
    "6-8": {
      chores: [
        { task: "Make bed (pull covers up neatly)", coins: 3, time: "5-10 min", skills: "Daily routine, attention to detail" },
        { task: "Set/clear table for meals", coins: 3, time: "10 min", skills: "Family contribution, counting" },
        { task: "Water plants with measuring cup", coins: 3, time: "10 min", skills: "Plant care, measuring, responsibility" },
        { task: "Organize backpack and school supplies", coins: 3, time: "10 min", skills: "Organization, school readiness" },
        { task: "Fold and put away their clean clothes", coins: 4, time: "15 min", skills: "Life skills, organization" }
      ],
      developmental_notes: "Can follow multi-step instructions. Building independence and pride in contribution. Good age for establishing routines.",
      motivation_tips: "Use timers for 'beat the clock' games, let them choose order of tasks, create completion charts"
    },
    "9-12": {
      chores: [
        { task: "Load/unload dishwasher properly", coins: 5, time: "15-20 min", skills: "Kitchen safety, organization, family teamwork" },
        { task: "Vacuum their room and hallway", coins: 5, time: "15-20 min", skills: "Thorough cleaning, equipment use" },
        { task: "Take out trash and replace bags", coins: 4, time: "10 min", skills: "Responsibility, completing full tasks" },
        { task: "Clean bathroom sink and mirror", coins: 4, time: "10-15 min", skills: "Cleaning standards, attention to detail" },
        { task: "Prepare simple snacks or lunch", coins: 5, time: "20 min", skills: "Kitchen skills, independence, nutrition" }
      ],
      developmental_notes: "Ready for real responsibility and quality standards. Can handle tools and equipment safely. Building work ethic.",
      motivation_tips: "Give ownership of specific areas, set quality standards, link to privileges, recognize improvement"
    },
    "13+": {
      chores: [
        { task: "Complete laundry cycle (wash, dry, fold, put away)", coins: 8, time: "30-45 min", skills: "Multi-step processes, time management, life skills" },
        { task: "Deep clean bathroom (toilet, tub, floor)", coins: 10, time: "30-40 min", skills: "Thorough cleaning, attention to detail, hygiene" },
        { task: "Prepare family meal with recipe", coins: 12, time: "45-60 min", skills: "Cooking, planning, family contribution" },
        { task: "Yard work (mowing, raking, weeding)", coins: 15, time: "45-60 min", skills: "Physical work, outdoor maintenance, pride in home" },
        { task: "Organize and clean common areas", coins: 8, time: "30 min", skills: "Family consideration, organization systems" }
      ],
      developmental_notes: "Capable of adult-level work and standards. Building strong work ethic and life skills. Preparing for independence.",
      motivation_tips: "Treat as partners, discuss quality standards, link to real-world skills, offer choices in timing and methods"
    }
  };

  let ageGroup = "6-8";
  if (child_age <= 5) ageGroup = "3-5";
  else if (child_age <= 8) ageGroup = "6-8";
  else if (child_age <= 12) ageGroup = "9-12";
  else ageGroup = "13+";

  const ageData = choresByAge[ageGroup];
  
  // Filter by interests if provided
  let relevantChores = ageData.chores;
  if (interests) {
    const interestKeywords = interests.toLowerCase();
    if (interestKeywords.includes('cook') || interestKeywords.includes('food')) {
      relevantChores = ageData.chores.filter(c => c.task.includes('meal') || c.task.includes('snack') || c.task.includes('kitchen'));
    } else if (interestKeywords.includes('animal') || interestKeywords.includes('pet')) {
      relevantChores = ageData.chores.filter(c => c.task.includes('pet') || c.task.includes('feed'));
    } else if (interestKeywords.includes('garden') || interestKeywords.includes('plant')) {
      relevantChores = ageData.chores.filter(c => c.task.includes('plant') || c.task.includes('yard'));
    }
    
    if (relevantChores.length === 0) relevantChores = ageData.chores;
  }

  return {
    age_group: ageGroup,
    child_age: child_age,
    suggested_chores: relevantChores.slice(0, 4), // Limit to top 4
    developmental_notes: ageData.developmental_notes,
    motivation_tips: ageData.motivation_tips,
    interests_considered: interests || "none specified",
    success_tip: `At ${child_age} years old, focus on building confidence through achievable tasks that contribute meaningfully to the family!`
  };
}

/**
 * Calculates fair reward based on difficulty and time
 * @param {string} difficulty - easy, medium, hard
 * @param {number} time_minutes - Estimated time in minutes
 * @returns {Object} Suggested reward
 */
function toolCalculateReward(difficulty, time_minutes) {
  const difficultyMultipliers = { 
    easy: 0.15, 
    medium: 0.25, 
    hard: 0.4,
    very_hard: 0.6
  };
  
  const rate = difficultyMultipliers[difficulty.toLowerCase()] || 0.25;
  const baseCoins = Math.max(2, Math.round(time_minutes * rate));
  
  // Add bonus for longer tasks to encourage completion
  const timeBonus = time_minutes > 30 ? Math.round(time_minutes * 0.05) : 0;
  const totalCoins = baseCoins + timeBonus;
  
  // Provide context and alternatives
  const alternatives = {
    conservative: Math.max(1, Math.round(totalCoins * 0.7)),
    standard: totalCoins,
    generous: Math.round(totalCoins * 1.3)
  };
  
  return {
    suggested_coins: totalCoins,
    alternatives: alternatives,
    reasoning: `${difficulty} difficulty × ${time_minutes} minutes = $${totalCoins} (base: $${baseCoins}${timeBonus > 0 ? `, time bonus: $${timeBonus}` : ''})`,
    factors_considered: [
      `Task difficulty: ${difficulty}`,
      `Estimated time: ${time_minutes} minutes`,
      timeBonus > 0 ? "Time bonus for longer tasks" : "No time bonus (under 30 min)",
      "Age-appropriate earning rate"
    ],
    guidance: `This puts their hourly rate at about $${(totalCoins / (time_minutes / 60)).toFixed(2)}, which is fair for household contributions.`
  };
}

/**
 * Gets family chore statistics
 * @param {string} user_id - User ID to get stats for
 * @returns {Object} Family statistics
 */
function toolGetFamilyStats(user_id) {
  try {
    const chores = getData("chores");
    const users = getData("users");
    
    const user = users.find(u => u.user_id === user_id);
    if (!user) return { error: "User not found" };

    if (user.role === "parent") {
      const familyChores = chores.filter(c => c.parent_id === user_id);
      const completed = familyChores.filter(c => c.status === "completed" || c.status === "approved").length;
      
      return {
        total_chores: familyChores.length,
        completed_chores: completed,
        completion_rate: `${Math.round((completed / familyChores.length) * 100) || 0}%`,
        family_role: "parent"
      };
    } else {
      const childChores = chores.filter(c => c.child_id === user_id);
      const completed = childChores.filter(c => c.status === "completed" || c.status === "approved").length;
      
      return {
        total_chores: childChores.length,
        completed_chores: completed,
        completion_rate: `${Math.round((completed / childChores.length) * 100) || 0}%`,
        current_balance: user.balance || 0,
        family_role: "child"
      };
    }
  } catch (error) {
    return { error: "Could not get family stats" };
  }
}

/**
 * Creates motivational message for child
 * @param {string} child_name - Name of the child
 * @param {number} completed_chores - Number of completed chores
 * @returns {Object} Motivational message
 */
function toolMotivateChild(child_name, completed_chores) {
  let achievementLevel, badge, nextGoal;
  
  if (completed_chores >= 20) {
    achievementLevel = "Household Hero";
    badge = "🏆";
    nextGoal = "Keep being amazing! You're setting a great example!";
  } else if (completed_chores >= 15) {
    achievementLevel = "Chore Champion";
    badge = "🥇";
    nextGoal = "Just 5 more to become a Household Hero!";
  } else if (completed_chores >= 10) {
    achievementLevel = "Responsibility Star";
    badge = "⭐";
    nextGoal = "5 more chores to reach Chore Champion status!";
  } else if (completed_chores >= 5) {
    achievementLevel = "Helper in Training";
    badge = "🌟";
    nextGoal = "Halfway to Responsibility Star - keep it up!";
  } else {
    achievementLevel = "Getting Started";
    badge = "🚀";
    nextGoal = "Complete 5 chores to earn your first star!";
  }
  
  const personalizedMessages = [
    `${child_name}, you're absolutely crushing it! ${completed_chores} chores completed means you're really stepping up for the family. ${badge}`,
    `Way to go, ${child_name}! ${completed_chores} chores shows you're building some serious responsibility skills. Your family is lucky to have you! ${badge}`,
    `${child_name}, I'm impressed! ${completed_chores} completed chores proves you're becoming more independent and helpful every day. ${badge}`,
    `Outstanding work, ${child_name}! ${completed_chores} chores completed - you're showing real maturity and family teamwork! ${badge}`
  ];
  
  const encouragementTips = [
    "Remember: every chore you complete builds life skills you'll use forever!",
    "You're not just earning money - you're earning respect and independence!",
    "Your contributions make a real difference in how smoothly your household runs!",
    "Keep up this momentum - successful habits start with consistent small actions!"
  ];
  
  return {
    message: personalizedMessages[Math.floor(Math.random() * personalizedMessages.length)],
    achievement_level: achievementLevel,
    badge: badge,
    completed_count: completed_chores,
    next_goal: nextGoal,
    encouragement: encouragementTips[Math.floor(Math.random() * encouragementTips.length)],
    celebration_suggestion: completed_chores >= 10 ? 
      "This milestone deserves a special celebration - maybe a family movie night or favorite dinner!" :
      "Keep building that momentum - you're doing great!"
  };
}

/**
 * Checks if response is a tool call
 * @param {string} text - AI response text
 * @returns {Object|null} Tool call object or null
 */
function maybeToolCall(text) {
  try {
    const obj = JSON.parse(text);
    if (typeof obj === "object" && obj.tool) {
      return obj;
    }
  } catch (error) {
    // Not JSON, return null
  }
  return null;
}

/**
 * Main AI handler endpoint
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const handleAIRequest = async (req, res) => {
  try {
    const { message, user_id } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: "message is required" });
    }

    // Try Bedrock first, fallback to enhanced logic
    let modelReply = await callBedrock(message);
    
    // If Bedrock returns error message, use enhanced fallback
    if (modelReply === "I'm having trouble connecting to my AI brain right now." || !modelReply || modelReply.length < 10) {
      console.log("Bedrock unavailable, using enhanced fallback logic");
      modelReply = handleFallbackLogic(message);
    }
    
    const toolCall = maybeToolCall(modelReply);

    let finalReply;

    if (toolCall) {
      const { tool, args = {} } = toolCall;
      
      try {
        let result;
        switch (tool) {
          case "suggest_chores":
            result = toolSuggestChores(args.child_age, args.interests);
            break;
          case "calculate_reward":
            result = toolCalculateReward(args.difficulty, args.time_minutes);
            break;
          case "get_family_stats":
            result = toolGetFamilyStats(args.user_id || user_id);
            break;
          case "motivate_child":
            result = toolMotivateChild(args.child_name, args.completed_chores);
            break;
          default:
            result = `Unknown tool: ${tool}`;
        }
        finalReply = typeof result === "object" ? JSON.stringify(result, null, 2) : result;
      } catch (error) {
        finalReply = `Tool error: ${error.message}`;
      }
    } else {
      finalReply = modelReply || "I had trouble generating a response.";
    }

    res.json({ reply: finalReply });
  } catch (error) {
    console.error("AI handler error:", error);
    res.status(500).json({ error: "AI service unavailable" });
  }
};

/**
 * Fallback logic when Bedrock is unavailable
 * @param {string} message - User message
 * @returns {string} Response or tool call
 */
function handleFallbackLogic(message) {
  const msg = message.toLowerCase();
  
  // Extract age from message
  const ageMatch = msg.match(/\b(\d+)\s*(?:year|yr|y\.?o\.?)?\s*old|age\s*(\d+)|\b(\d+)\s*(?:year|yr)/);
  const age = ageMatch ? parseInt(ageMatch[1] || ageMatch[2] || ageMatch[3]) : null;
  
  // Chore suggestions with age detection
  if (msg.includes("chore") || msg.includes("task") || msg.includes("job")) {
    if (age) {
      return `{"tool":"suggest_chores","args":{"child_age":${age}}}`;
    } else if (msg.includes("8") || msg.includes("eight")) {
      return '{"tool":"suggest_chores","args":{"child_age":8}}';
    } else if (msg.includes("10") || msg.includes("ten")) {
      return '{"tool":"suggest_chores","args":{"child_age":10}}';
    } else {
      return "I'd love to suggest age-appropriate chores! What's your child's age? Different ages can handle different responsibilities and earn different rewards.";
    }
  }
  
  // Reward calculations
  if (msg.includes("reward") || msg.includes("pay") || msg.includes("money") || msg.includes("fair")) {
    const difficulty = msg.includes("hard") || msg.includes("difficult") ? "hard" : 
                     msg.includes("easy") || msg.includes("simple") ? "easy" : "medium";
    const timeMatch = msg.match(/(\d+)\s*min/);
    const time = timeMatch ? parseInt(timeMatch[1]) : 15;
    return `{"tool":"calculate_reward","args":{"difficulty":"${difficulty}","time_minutes":${time}}}`;
  }
  
  // Family stats and progress
  if (msg.includes("stat") || msg.includes("progress") || msg.includes("how") && (msg.includes("doing") || msg.includes("family"))) {
    return '{"tool":"get_family_stats","args":{}}';
  }
  
  // Motivation help
  if (msg.includes("motivat") || msg.includes("won\'t") || msg.includes("refuse") || msg.includes("lazy")) {
    return "Here are proven strategies for reluctant kids: 🎯\n\n• Make it fun with music and timers\n• Let them choose between 2-3 chore options\n• Work alongside them initially\n• Celebrate small wins immediately\n• Create visual progress charts\n• Link chores to privileges they want\n\nWhat specific resistance are you seeing? I can give more targeted advice!";
  }
  
  // Greetings
  if (/^(hi|hello|hey)/.test(msg)) {
    return "Hi there! 👋 I'm your family chore expert. I can help with age-appropriate tasks, fair rewards, motivation strategies, and building great family routines. What's your biggest challenge right now?";
  }
  
  return "I'm here to help make chores work better for your family! 🏠\n\nI can assist with:\n• Age-appropriate chore suggestions\n• Fair reward calculations\n• Motivation strategies for reluctant kids\n• Family progress tracking\n• Building sustainable routines\n\nWhat would you like help with first?";
}