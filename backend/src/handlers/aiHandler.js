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

const SYSTEM_PROMPT = `You are a family chore management AI assistant.
If a tool is needed, respond with ONLY this JSON (no extra text):
{"tool":"<name>","args":{...}}

Available tools:
- suggest_chores(child_age, interests?) -> suggests age-appropriate chores
- calculate_reward(difficulty, time_minutes) -> suggests fair coin reward
- get_family_stats(user_id) -> shows family chore completion stats
- motivate_child(child_name, completed_chores) -> creates encouraging message

If no tool is needed, just answer normally (no JSON). Be helpful and family-friendly.`;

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
    "3-5": [
      { task: "Put toys away", coins: 5 },
      { task: "Feed pet", coins: 10 },
      { task: "Match socks", coins: 8 }
    ],
    "6-8": [
      { task: "Make bed", coins: 15 },
      { task: "Set table", coins: 12 },
      { task: "Water plants", coins: 10 }
    ],
    "9-12": [
      { task: "Load dishwasher", coins: 20 },
      { task: "Vacuum room", coins: 25 },
      { task: "Take out trash", coins: 15 }
    ],
    "13+": [
      { task: "Do laundry", coins: 30 },
      { task: "Mow lawn", coins: 50 },
      { task: "Clean bathroom", coins: 35 }
    ]
  };

  let ageGroup = "6-8";
  if (child_age <= 5) ageGroup = "3-5";
  else if (child_age <= 8) ageGroup = "6-8";
  else if (child_age <= 12) ageGroup = "9-12";
  else ageGroup = "13+";

  return {
    age_group: ageGroup,
    suggested_chores: choresByAge[ageGroup],
    tip: `These chores are perfect for a ${child_age}-year-old!`
  };
}

/**
 * Calculates fair reward based on difficulty and time
 * @param {string} difficulty - easy, medium, hard
 * @param {number} time_minutes - Estimated time in minutes
 * @returns {Object} Suggested reward
 */
function toolCalculateReward(difficulty, time_minutes) {
  const baseRates = { easy: 0.5, medium: 1, hard: 1.5 };
  const rate = baseRates[difficulty] || 1;
  const coins = Math.max(5, Math.round(time_minutes * rate));
  
  return {
    suggested_coins: coins,
    reasoning: `${difficulty} task taking ${time_minutes} minutes = ${coins} coins`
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
  const messages = [
    `Great job ${child_name}! You've completed ${completed_chores} chores. You're becoming so responsible! 🌟`,
    `Wow ${child_name}! ${completed_chores} chores done - you're on fire! Keep up the amazing work! 🔥`,
    `${child_name}, you've finished ${completed_chores} chores! Your hard work is really paying off! 💪`,
    `Amazing work ${child_name}! ${completed_chores} chores completed - you're a chore champion! 🏆`
  ];
  
  return {
    message: messages[Math.floor(Math.random() * messages.length)],
    achievement_level: completed_chores >= 10 ? "Chore Master" : completed_chores >= 5 ? "Chore Star" : "Getting Started"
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

    // Try Bedrock first, fallback to simple logic
    let modelReply = await callBedrock(message);
    
    // If Bedrock returns error message, use fallback
    if (modelReply === "I'm having trouble connecting to my AI brain right now.") {
      console.log("Bedrock failed, using fallback logic");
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
  
  if (msg.includes("chore") && (msg.includes("8") || msg.includes("eight"))) {
    return '{"tool":"suggest_chores","args":{"child_age":8}}';
  }
  if (msg.includes("reward") || msg.includes("coin")) {
    return '{"tool":"calculate_reward","args":{"difficulty":"medium","time_minutes":15}}';
  }
  if (msg.includes("stat") || msg.includes("progress")) {
    return '{"tool":"get_family_stats","args":{}}';
  }
  
  return "I can help you with chores, rewards, and family progress! Try asking about age-appropriate chores or fair coin rewards.";
}