/**
 * @fileoverview Local Express server for development (uses JSON files)
 */

import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Try to import DynamoDB utils, but handle gracefully if AWS is not configured
let dynamoUtils = null;
try {
  const { getAllItems, getItem, putItem, queryByIndex } = await import("../utils/dynamoUtils.js");
  dynamoUtils = { getAllItems, getItem, putItem, queryByIndex };
  console.log('✅ DynamoDB utils loaded successfully');
} catch (error) {
  console.log('⚠️ DynamoDB utils not available, using local storage only:', error.message);
}

const TABLES = {
  USERS: 'dev-wishful-users',
  CHORES: 'dev-wishful-chores'
};

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Helper functions for local JSON data
const getData = (type) => {
  try {
    const filePath = path.join(__dirname, `../mockData/${type}.json`);
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    console.log(`No ${type}.json found, returning empty array`);
    return [];
  }
};

const saveData = (type, data) => {
  try {
    const filePath = path.join(__dirname, `../mockData/${type}.json`);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error(`Error saving ${type}.json:`, error);
    return false;
  }
};

/**
 * Health check
 */
app.get("/", (req, res) => {
  res.json({ message: "Wishful API running locally ✅" });
});

/**
 * Get chores
 */
app.get("/chores", async (req, res) => {
  try {
    const { user_id } = req.query;
    console.log('📋 Getting chores for:', user_id);
    
    // Try DynamoDB first, fallback to local JSON
    if (dynamoUtils && process.env.AWS_ACCESS_KEY_ID) {
      try {
        const chores = await dynamoUtils.getAllItems(TABLES.CHORES);
        console.log(`✅ Found ${chores.length} chores from DynamoDB`);
        return res.json(chores);
      } catch (dbError) {
        console.log('⚠️ DynamoDB error:', dbError.message);
      }
    } else {
      console.log('⚠️ DynamoDB not configured, using local storage');
    }
    
    // Fallback to local JSON storage
    const chores = getData("chores");
    // Filter chores by user_id if provided
    const filteredChores = user_id ? chores.filter(c => c.child_id === user_id || c.parent_id === user_id) : chores;
    console.log(`✅ Found ${filteredChores.length} chores locally for user ${user_id}`);
    res.json(filteredChores);
    
  } catch (error) {
    console.error('❌ Get chores error:', error);
    res.status(500).json({ error: "Failed to get chores" });
  }
});

/**
 * Create chore
 */
app.post("/chores", async (req, res) => {
  try {
    const { parent_id, child_id, title, reward_coins } = req.body;
    console.log('🎯 Creating chore:', { parent_id, child_id, title, reward_coins });
    
    if (!parent_id || !child_id || !title || !reward_coins) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const newChore = {
      chore_id: uuidv4(),
      parent_id,
      child_id,
      title,
      reward_coins,
      status: "pending",
      created_at: new Date().toISOString()
    };

    // Try DynamoDB first, fallback to local JSON
    if (dynamoUtils && process.env.AWS_ACCESS_KEY_ID) {
      try {
        console.log('💾 Trying DynamoDB save...');
        const success = await dynamoUtils.putItem(TABLES.CHORES, newChore);
        if (success) {
          console.log('✅ Chore saved to DynamoDB!');
          return res.json({ message: "Chore created!", chore: newChore });
        }
      } catch (dbError) {
        console.log('⚠️ DynamoDB error:', dbError.message);
      }
    } else {
      console.log('⚠️ DynamoDB not configured, using local storage');
    }
    
    // Fallback to local JSON storage
    const chores = getData("chores");
    chores.push(newChore);
    saveData("chores", chores);
    console.log('✅ Chore saved locally!');
    res.json({ message: "Chore created!", chore: newChore });
    
  } catch (error) {
    console.error('❌ Create chore error:', error);
    res.status(500).json({ error: "Failed to create chore" });
  }
});

/**
 * Complete chore
 */
app.patch("/chores/complete", async (req, res) => {
  try {
    const { chore_id, child_id } = req.body;
    console.log('✅ Completing chore:', { chore_id, child_id });

    if (!chore_id || !child_id) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Try DynamoDB first
    if (dynamoUtils && process.env.AWS_ACCESS_KEY_ID) {
      try {
        const chore = await dynamoUtils.getItem(TABLES.CHORES, 'chore_id', chore_id);
        if (!chore) {
          return res.status(404).json({ error: "Chore not found" });
        }
        if (chore.child_id !== child_id) {
          return res.status(403).json({ error: "Not your chore" });
        }
        
        chore.status = "completed";
        chore.completed_at = new Date().toISOString();
        await dynamoUtils.putItem(TABLES.CHORES, chore);
        console.log('✅ Chore completed in DynamoDB');
        return res.json({ message: "Chore completed!", chore });
      } catch (dbError) {
        console.log('⚠️ DynamoDB error:', dbError.message);
      }
    }

    // Fallback to local JSON
    const chores = getData("chores");
    const chore = chores.find(c => c.chore_id === chore_id);
    if (!chore) {
      return res.status(404).json({ error: "Chore not found" });
    }
    
    console.log('🔍 Chore found:', { chore_id: chore.chore_id, chore_child_id: chore.child_id, request_child_id: child_id });
    
    if (chore.child_id !== child_id) {
      console.log('❌ Child ID mismatch');
      return res.status(403).json({ error: "Not your chore" });
    }
    
    if (chore.status === "completed") {
      return res.status(400).json({ error: "Chore already completed" });
    }
    
    chore.status = "completed";
    chore.completed_at = new Date().toISOString();
    saveData("chores", chores);
    console.log('✅ Chore completed locally');
    res.json({ message: "Chore completed!", chore });
  } catch (error) {
    console.error('❌ Complete chore error:', error);
    res.status(500).json({ error: "Failed to complete chore" });
  }
});

/**
 * Approve chore
 */
app.patch("/chores/approve", async (req, res) => {
  try {
    const { chore_id, parent_id } = req.body;
    console.log('✅ Approving chore:', { chore_id, parent_id });
    
    if (!chore_id || !parent_id) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Try DynamoDB first
    if (dynamoUtils && process.env.AWS_ACCESS_KEY_ID) {
      try {
        const chore = await dynamoUtils.getItem(TABLES.CHORES, 'chore_id', chore_id);
        if (!chore) {
          return res.status(404).json({ error: "Chore not found" });
        }
        if (chore.parent_id !== parent_id) {
          return res.status(403).json({ error: "Not authorized" });
        }
        if (chore.status !== "completed") {
          return res.status(400).json({ error: "Chore must be completed first" });
        }

        // Process payment from wallet balance
        const parent = await dynamoUtils.getItem(TABLES.USERS, 'user_id', parent_id);
        const child = await dynamoUtils.getItem(TABLES.USERS, 'user_id', chore.child_id);
        
        if (!parent || parent.balance < chore.reward_coins) {
          return res.status(400).json({ error: "Insufficient wallet balance" });
        }
        
        // Update balances
        parent.balance = (parent.balance || 127) - chore.reward_coins;
        child.balance = (child.balance || 0) + chore.reward_coins;
        
        // Update chore status
        chore.status = "approved";
        chore.approved_at = new Date().toISOString();
        
        await dynamoUtils.putItem(TABLES.CHORES, chore);
        await dynamoUtils.putItem(TABLES.USERS, parent);
        await dynamoUtils.putItem(TABLES.USERS, child);
        
        // Log transaction
        const transaction = {
          transaction_id: uuidv4(),
          chore_id: chore.chore_id,
          parent_id: parent_id,
          child_id: chore.child_id,
          amount: chore.reward_coins,
          type: 'chore_payment',
          status: 'completed',
          created_at: new Date().toISOString()
        };
        await dynamoUtils.putItem('dev-wishful-transactions', transaction);
        
        console.log('✅ Payment processed from wallet');
        return res.json({
          message: "Payment completed from wallet!",
          reward_amount: chore.reward_coins,
          chore
        });
      } catch (dbError) {
        console.log('⚠️ DynamoDB error:', dbError.message);
      }
    }

    // Fallback to local JSON
    const chores = getData("chores");
    const users = getData("users");
    const chore = chores.find(c => c.chore_id === chore_id);
    
    if (!chore) {
      return res.status(404).json({ error: "Chore not found" });
    }
    if (chore.parent_id !== parent_id) {
      return res.status(403).json({ error: "Not authorized" });
    }
    if (chore.status !== "completed") {
      return res.status(400).json({ error: "Chore must be completed first" });
    }

    chore.status = "approved";
    chore.approved_at = new Date().toISOString();
    
    // Update child and parent balances
    const child = users.find(u => u.user_id === chore.child_id);
    const parent = users.find(u => u.user_id === parent_id);
    
    if (child) {
      child.balance = (child.balance || 0) + chore.reward_coins;
    }
    if (parent) {
      parent.balance = (parent.balance || 127) - chore.reward_coins;
    }
    
    saveData("chores", chores);
    saveData("users", users);
    console.log('✅ Chore approved locally');
    
    res.json({
      message: "Chore approved and payment completed!",
      reward_amount: chore.reward_coins,
      chore
    });
  } catch (error) {
    console.error('❌ Approve chore error:', error);
    res.status(500).json({ error: "Failed to approve chore" });
  }
});

/**
 * Get transactions
 */
app.get("/api/transactions", async (req, res) => {
  try {
    const { user_id } = req.query;
    console.log('📊 Getting transactions for:', user_id);

    // Try DynamoDB first
    if (dynamoUtils && process.env.AWS_ACCESS_KEY_ID) {
      try {
        const transactions = await dynamoUtils.queryByIndex('dev-wishful-transactions', 'user-index', 'parent_id', user_id) || [];
        return res.json(transactions);
      } catch (dbError) {
        console.log('⚠️ DynamoDB error:', dbError.message);
      }
    }

    // Fallback to local JSON
    const transactions = getData("transactions") || [];
    const userTransactions = transactions.filter(t => t.parent_id === user_id || t.child_id === user_id);
    res.json(userTransactions);
  } catch (error) {
    console.error('❌ Get transactions error:', error);
    res.json([]);
  }
});

/**
 * Get transactions
 */
app.get("/api/transactions", async (req, res) => {
  try {
    const { user_id } = req.query;
    console.log('📊 Getting transactions for:', user_id);

    // Try DynamoDB first
    if (dynamoUtils && process.env.AWS_ACCESS_KEY_ID) {
      try {
        const transactions = await dynamoUtils.queryByIndex('dev-wishful-transactions', 'user-index', 'parent_id', user_id) || [];
        return res.json(transactions);
      } catch (dbError) {
        console.log('⚠️ DynamoDB error:', dbError.message);
      }
    }

    // Fallback to local JSON
    const transactions = getData("transactions") || [];
    const userTransactions = transactions.filter(t => t.parent_id === user_id || t.child_id === user_id);
    console.log(`✅ Found ${userTransactions.length} transactions locally`);
    res.json(userTransactions);
  } catch (error) {
    console.error('❌ Get transactions error:', error);
    res.json([]);
  }
});

/**
 * Get user balance
 */
app.get("/api/balance", async (req, res) => {
  try {
    const { user_id } = req.query;
    console.log('💰 Getting balance for:', user_id);

    if (!user_id) {
      return res.status(400).json({ error: "user_id required" });
    }

    // Try DynamoDB first
    if (dynamoUtils && process.env.AWS_ACCESS_KEY_ID) {
      try {
        const user = await dynamoUtils.getItem(TABLES.USERS, 'user_id', user_id);
        if (user) {
          return res.json({ user_id, name: user.name, balance: user.balance || 0 });
        }
      } catch (dbError) {
        console.log('⚠️ DynamoDB error:', dbError.message);
      }
    }

    // Fallback to local JSON
    const users = getData("users");
    const user = users.find(u => u.user_id === user_id);
    if (user) {
      res.json({ user_id, name: user.name, balance: user.balance || 0 });
    } else {
      res.json({ user_id, name: 'User', balance: user_id.includes('parent') ? 127 : 0 });
    }
  } catch (error) {
    console.error('❌ Get balance error:', error);
    res.json({ user_id: req.query.user_id, name: 'User', balance: 127 });
  }
});

/**
 * Add wishlist item
 */
app.post("/api/wishlist", async (req, res) => {
  try {
    const { name, cost } = req.body;
    const child_id = 'child_001'; // Default child ID for demo

    console.log('🎁 Adding wishlist item:', { name, cost });

    if (!name || !cost) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const newItem = {
      id: uuidv4(),
      item_id: uuidv4(),
      child_id,
      name,
      cost: parseFloat(cost),
      cost_coins: parseFloat(cost),
      status: "unredeemed",
      created_at: new Date().toISOString()
    };

    // Try DynamoDB first
    if (dynamoUtils && process.env.AWS_ACCESS_KEY_ID) {
      try {
        await dynamoUtils.putItem('dev-wishful-wishlist', newItem);
        console.log('✅ Wishlist item saved to DynamoDB');
        return res.json({ message: "Item added!", item: newItem });
      } catch (dbError) {
        console.log('⚠️ DynamoDB error:', dbError.message);
      }
    }

    // Fallback to local JSON
    const wishlist = getData("wishlist");
    wishlist.push(newItem);
    saveData("wishlist", wishlist);
    console.log('✅ Wishlist item saved locally');

    res.json({ message: "Item added!", item: newItem });
  } catch (error) {
    console.error('❌ Add wishlist item error:', error);
    res.status(500).json({ error: "Failed to add item" });
  }
});

/**
 * Get wishlist
 */
app.get("/api/wishlist", async (req, res) => {
  try {
    const child_id = 'child_001'; // Default child ID for demo
    console.log('📋 Getting wishlist for:', child_id);

    // Try DynamoDB first
    if (dynamoUtils && process.env.AWS_ACCESS_KEY_ID) {
      try {
        const wishlist = await dynamoUtils.queryByIndex('dev-wishful-wishlist', 'child-index', 'child_id', child_id) || [];
        console.log(`✅ Found ${wishlist.length} wishlist items from DynamoDB`);
        return res.json(wishlist);
      } catch (dbError) {
        console.log('⚠️ DynamoDB error:', dbError.message);
      }
    }

    // Fallback to local JSON
    const wishlist = getData("wishlist");
    const childWishlist = wishlist.filter(w => w.child_id === child_id);
    console.log(`✅ Found ${childWishlist.length} wishlist items locally`);

    res.json(childWishlist);
  } catch (error) {
    console.error('❌ Get wishlist error:', error);
    res.status(500).json({ error: "Failed to get wishlist" });
  }
});

/**
 * Redeem item
 */
app.patch("/api/wishlist/redeem", async (req, res) => {
  try {
    const { itemId } = req.body;
    const child_id = 'child_001'; // Default child ID for demo

    console.log('🎁 Redeeming item:', { itemId, child_id });

    if (!itemId) {
      return res.status(400).json({ error: "Missing itemId" });
    }

    // Try DynamoDB first
    if (dynamoUtils && process.env.AWS_ACCESS_KEY_ID) {
      try {
        const item = await dynamoUtils.getItem('dev-wishful-wishlist', 'item_id', itemId);
        const child = await dynamoUtils.getItem(TABLES.USERS, 'user_id', child_id);

        if (!item) {
          return res.status(404).json({ error: "Item not found" });
        }

        if (!child || child.balance < item.cost_coins) {
          return res.status(400).json({ error: "Not enough coins" });
        }

        if (item.status === "redeemed") {
          return res.status(400).json({ error: "Already redeemed" });
        }

        child.balance -= item.cost_coins;
        item.status = "redeemed";
        item.redeemed_at = new Date().toISOString();

        await dynamoUtils.putItem(TABLES.USERS, child);
        await dynamoUtils.putItem('dev-wishful-wishlist', item);

        console.log('✅ Item redeemed in DynamoDB');
        return res.json({
          message: `Item '${item.name}' redeemed!`,
          remaining_balance: child.balance
        });
      } catch (dbError) {
        console.log('⚠️ DynamoDB error:', dbError.message);
      }
    }

    // Fallback to local JSON
    const wishlist = getData("wishlist");
    const users = getData("users");

    const item = wishlist.find(w => w.item_id === itemId || w.id === itemId);
    let child = users.find(u => u.user_id === child_id);

    if (!item) {
      return res.status(404).json({ error: "Item not found" });
    }

    if (!child) {
      child = { user_id: child_id, balance: 50 }; // Default balance
      users.push(child);
    }

    if (child.balance < item.cost_coins) {
      return res.status(400).json({ error: "Not enough coins" });
    }

    if (item.status === "redeemed") {
      return res.status(400).json({ error: "Already redeemed" });
    }

    child.balance -= item.cost_coins;
    item.status = "redeemed";
    item.redeemed_at = new Date().toISOString();

    saveData("users", users);
    saveData("wishlist", wishlist);
    console.log('✅ Item redeemed locally');

    res.json({
      message: `Item '${item.name}' redeemed!`,
      remaining_balance: child.balance
    });
  } catch (error) {
    console.error('❌ Redeem item error:', error);
    res.status(500).json({ error: "Failed to redeem item" });
  }
});

/**
 * Create Payment Intent
 */
app.post("/api/create-payment-intent", async (req, res) => {
  try {
    const { amount, currency = 'usd' } = req.body;
    
    console.log('💳 Creating payment intent for amount:', amount);
    console.log('🔑 Stripe key available:', !!process.env.STRIPE_SECRET_KEY);
    
    if (!amount || amount < 50) {
      return res.status(400).json({ error: "Invalid amount" });
    }

    // Check if we have a valid Stripe key
    if (!process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY.includes('dummy')) {
      console.log('⚠️ No valid Stripe key, using demo mode');
      return res.status(503).json({ 
        error: "Stripe unavailable", 
        message: "Payment service temporarily unavailable. Please try demo mode.",
        demo_mode: true
      });
    }

    // Try to use real Stripe
    try {
      const { default: Stripe } = await import('stripe');
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      
      const paymentIntent = await stripe.paymentIntents.create({
        amount: amount,
        currency: currency,
        automatic_payment_methods: {
          enabled: true,
        },
        payment_method_types: ['card', 'apple_pay', 'google_pay', 'link'],
        metadata: {
          type: 'add_funds',
          user_id: 'parent_001'
        }
      });

      console.log('✅ Real Stripe payment intent created:', paymentIntent.id);
      return res.json({
        client_secret: paymentIntent.client_secret
      });
    } catch (stripeError) {
      console.error('❌ Stripe error:', stripeError.message);
      
      // If Stripe fails, return error to use demo mode
      return res.status(503).json({ 
        error: "Stripe unavailable", 
        message: "Payment service temporarily unavailable. Please try demo mode.",
        demo_mode: true
      });
    }
  } catch (error) {
    console.error('❌ Payment Intent creation error:', error);
    res.status(500).json({ error: "Failed to create payment intent" });
  }
});

/**
 * Process mock payment (Demo)
 */
app.post("/api/process-payment", async (req, res) => {
  try {
    const { amount, user_id = 'parent_001' } = req.body;
    
    console.log('💰 Processing mock payment:', { amount, user_id });
    
    // Update user balance
    const users = getData("users");
    const user = users.find(u => u.user_id === user_id);
    
    if (user) {
      user.balance = (user.balance || 0) + parseFloat(amount / 100); // Convert from cents
      saveData("users", users);
    }
    
    // Add transaction record
    const transactions = getData("transactions") || [];
    const newTransaction = {
      transaction_id: `txn_${Date.now()}`,
      parent_id: user_id,
      type: 'funds_added',
      amount: parseFloat(amount / 100),
      description: 'Added funds to wallet',
      status: 'completed',
      created_at: new Date().toISOString()
    };
    transactions.push(newTransaction);
    saveData("transactions", transactions);
    
    console.log('✅ Mock payment processed successfully');
    
    res.json({
      success: true,
      amount: parseFloat(amount / 100),
      new_balance: user ? user.balance : 0
    });
  } catch (error) {
    console.error('❌ Payment processing error:', error);
    res.status(500).json({ error: "Failed to process payment" });
  }
});

/**
 * AI chat endpoint - Enhanced with better AI handler integration
 */
app.post("/api/ai-chat", async (req, res) => {
  try {
    const { message, user_id } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: "message required" });
    }

    console.log('🤖 AI Chat request:', { message, user_id });

    // Try to import and use the AI handler
    try {
      const { handleAIRequest } = await import('./aiHandler.js');
      
      // Create a mock request/response for the AI handler
      const mockReq = { body: { message, user_id } };
      const mockRes = {
        json: (data) => {
          console.log('✅ AI Handler response:', data);
          return res.json(data);
        },
        status: (code) => ({
          json: (data) => {
            console.log('❌ AI Handler error:', code, data);
            return res.status(code).json(data);
          }
        })
      };
      
      await handleAIRequest(mockReq, mockRes);
      return;
    } catch (aiError) {
      console.log('⚠️ AI Handler not available, using enhanced fallback:', aiError.message);
    }

    // Enhanced fallback logic
    const reply = generateEnhancedFallback(message);
    console.log('✅ Enhanced fallback response generated');
    res.json({ reply });
    
  } catch (error) {
    console.error('❌ AI Chat error:', error);
    res.status(500).json({ 
      error: "AI service temporarily unavailable",
      reply: "I'm having a moment! 🤖 Could you try asking that again?"
    });
  }
});

/**
 * Enhanced fallback AI logic
 */
function generateEnhancedFallback(message) {
  const msg = message.toLowerCase();
  
  // Extract age from message
  const ageMatch = msg.match(/\b(\d+)\s*(?:year|yr|y\.?o\.?)?\s*old|age\s*(\d+)|\b(\d+)\s*(?:year|yr)/);
  const age = ageMatch ? parseInt(ageMatch[1] || ageMatch[2] || ageMatch[3]) : null;
  
  // Chore suggestions with age detection
  if ((msg.includes('chore') || msg.includes('task') || msg.includes('job')) && age) {
    const suggestions = getChoresByAge(age);
    return `Perfect! For ${age}-year-olds, here are some great chores:\n\n${suggestions.map(c => `• ${c.task} ($${c.coins})`).join('\n')}\n\nThese tasks help build responsibility and are age-appropriate! 🌟`;
  }
  
  // Specific age requests
  if (msg.includes('8') && (msg.includes('chore') || msg.includes('year'))) {
    return `Great age for building responsibility! 8-year-olds can handle:\n\n• Make their bed ($3)\n• Set/clear table ($3)\n• Water plants ($3)\n• Organize backpack ($2)\n• Simple dusting ($3)\n\nTip: Use visual checklists and celebrate completion! 🎯`;
  }
  
  if (msg.includes('10') && (msg.includes('chore') || msg.includes('year'))) {
    return `Perfect age for real responsibility! 10-year-olds can do:\n\n• Vacuum their room ($4-5)\n• Load/unload dishwasher ($4)\n• Take out trash ($3)\n• Fold and put away laundry ($5)\n• Clean bathroom sink/mirror ($4)\n\nThey can follow multi-step instructions and take pride in quality work! 💪`;
  }
  
  // Reward questions
  if (msg.includes('reward') || msg.includes('pay') || msg.includes('fair') || msg.includes('money')) {
    if (age) {
      const range = age <= 6 ? '$1-2' : age <= 9 ? '$2-4' : age <= 12 ? '$3-6' : '$5-10+';
      return `For ${age}-year-olds, I recommend ${range} per chore. 💰\n\nConsider:\n• Time required (15 min = $3-4)\n• Difficulty level\n• Your family budget\n• Teaching money management\n\nRemember: It's about building responsibility, not just payment!`;
    }
    return `Fair rewards depend on age and task complexity! 🤔\n\nFactors to consider:\n• Child's age and abilities\n• Time and effort required\n• Task difficulty\n• Your family budget\n\nWhat's your child's age? I can give specific recommendations!`;
  }
  
  // Motivation issues
  if (msg.includes('won\'t') || msg.includes('refuse') || msg.includes('motivat') || msg.includes('lazy')) {
    return `Dealing with chore resistance? Try these proven strategies: 🎯\n\n🎵 Play energetic music\n⏰ Use timers for 'beat the clock' games\n🎨 Let them choose from 2-3 options\n📊 Create visual progress charts\n🎉 Celebrate small wins immediately\n👥 Work alongside them initially\n🏆 Set up achievement levels\n\nWhat specific resistance are you seeing?`;
  }
  
  // Timing questions
  if (msg.includes('when') || msg.includes('time') || msg.includes('schedule')) {
    return `Great timing question! ⏰\n\n🌅 **Best times:**\n• After school (energy boost)\n• Weekend mornings\n• Before fun activities\n\n📅 **Frequency tips:**\n• Daily: Simple tasks (bed, dishes)\n• Weekly: Bigger jobs (vacuum, laundry)\n• Monthly: Deep cleaning\n\n🎯 **Pro tip:** Link chores to existing routines!`;
  }
  
  // Greetings
  if (/^(hi|hello|hey)/.test(msg)) {
    return `Hey there! 👋 I'm your family chore expert! I can help with:\n\n🎯 Age-appropriate task suggestions\n💰 Fair reward calculations\n🎵 Motivation strategies\n📅 Scheduling tips\n🏆 Building responsibility\n\nWhat's your biggest chore challenge?`;
  }
  
  // Thanks
  if (msg.includes('thank') || msg.includes('helpful')) {
    return `You're so welcome! 😊 I love helping families succeed with chores. Building good habits takes time, but you're on the right track! Need anything else?`;
  }
  
  // Default response
  return `I'm here to help make chores work better for your family! 🏠\n\nI can assist with:\n• Age-appropriate chore ideas\n• Fair reward amounts\n• Motivation strategies\n• Timing and scheduling\n• Building responsibility\n\nWhat would you like to explore first?`;
}

/**
 * Get age-appropriate chores
 */
function getChoresByAge(age) {
  if (age <= 5) {
    return [
      { task: "Put toys away", coins: 2 },
      { task: "Help feed pets", coins: 3 },
      { task: "Match socks", coins: 2 }
    ];
  } else if (age <= 8) {
    return [
      { task: "Make bed", coins: 3 },
      { task: "Set table", coins: 3 },
      { task: "Water plants", coins: 3 },
      { task: "Organize backpack", coins: 2 }
    ];
  } else if (age <= 12) {
    return [
      { task: "Load dishwasher", coins: 5 },
      { task: "Vacuum room", coins: 5 },
      { task: "Take out trash", coins: 4 },
      { task: "Fold laundry", coins: 5 }
    ];
  } else {
    return [
      { task: "Complete laundry cycle", coins: 8 },
      { task: "Clean bathroom", coins: 10 },
      { task: "Prepare meals", coins: 12 },
      { task: "Yard work", coins: 15 }
    ];
  }
}

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`🚀 Wishful API server running on http://localhost:${PORT}`);
  console.log('📋 Available endpoints:');
  console.log('  GET  /api/wishlist - Get wishlist items');
  console.log('  POST /api/wishlist - Add wishlist item');
  console.log('  PATCH /api/wishlist/redeem - Redeem item');
  console.log('  GET  /api/balance - Get user balance');
  console.log('  GET  /api/transactions - Get transactions');
  console.log('  POST /api/create-payment-intent - Create Stripe payment');
  console.log('  POST /api/ai-chat - AI chatbot assistance');
  console.log('  GET  /chores - Get chores');
  console.log('  POST /chores - Create chore');
  console.log('  PATCH /chores/complete - Complete chore');
  console.log('  PATCH /chores/approve - Approve chore');
});