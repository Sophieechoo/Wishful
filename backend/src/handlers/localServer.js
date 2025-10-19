/**
 * @fileoverview Local Express server for development (uses JSON files)
 */

import express from "express";
import bodyParser from "body-parser";
import { getData, saveData } from "../utils/dbUtils.js";
import { v4 as uuidv4 } from "uuid";
import { createCheckoutSession } from "../utils/stripeUtils.js";

const app = express();
app.use(bodyParser.json());

/**
 * Health check
 */
app.get("/", (req, res) => {
  res.json({ message: "Wishful API running locally ✅" });
});

/**
 * Get chores
 */
app.get("/chores", (req, res) => {
  try {
    const { user_id } = req.query;
    if (!user_id) {
      return res.status(400).json({ error: "user_id required" });
    }

    const chores = getData("chores");
    const users = getData("users");
    const user = users.find(u => u.user_id === user_id);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const filteredChores = user.role === "parent" 
      ? chores 
      : chores.filter(c => c.child_id === user_id);

    res.json(filteredChores);
  } catch (error) {
    res.status(500).json({ error: "Failed to get chores" });
  }
});

/**
 * Create chore
 */
app.post("/chores", (req, res) => {
  try {
    const { parent_id, child_id, title, reward_coins } = req.body;
    
    if (!parent_id || !child_id || !title || !reward_coins) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const chores = getData("chores");
    const newChore = {
      chore_id: uuidv4(),
      parent_id,
      child_id,
      title,
      reward_coins,
      status: "pending",
      created_at: new Date().toISOString()
    };

    chores.push(newChore);
    saveData("chores", chores);
    res.json({ message: "Chore created!", chore: newChore });
  } catch (error) {
    res.status(500).json({ error: "Failed to create chore" });
  }
});

/**
 * Complete chore
 */
app.patch("/chores/complete", (req, res) => {
  try {
    const { chore_id, child_id } = req.body;

    if (!chore_id || !child_id) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const chores = getData("chores");
    const chore = chores.find(c => c.chore_id === chore_id);

    if (!chore) {
      return res.status(404).json({ error: "Chore not found" });
    }

    if (chore.child_id !== child_id) {
      return res.status(403).json({ error: "Not your chore" });
    }

    chore.status = "completed";
    chore.completed_at = new Date().toISOString();
    saveData("chores", chores);

    res.json({ message: "Chore completed!", chore });
  } catch (error) {
    res.status(500).json({ error: "Failed to complete chore" });
  }
});

/**
 * Approve chore
 */
app.patch("/chores/approve", async (req, res) => {
  try {
    const { chore_id, parent_id } = req.body;
    
    if (!chore_id || !parent_id) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const chores = getData("chores");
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

    const paymentUrl = await createCheckoutSession(chore.reward_coins, chore.child_id);

    chore.status = "approved";
    chore.approved_at = new Date().toISOString();
    saveData("chores", chores);

    res.json({
      message: "Chore approved — complete payment via Stripe",
      payment_url: paymentUrl
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to approve chore" });
  }
});

/**
 * Get user balance
 */
app.get("/balance", (req, res) => {
  try {
    const { user_id } = req.query;

    if (!user_id) {
      return res.status(400).json({ error: "user_id required" });
    }

    const users = getData("users");
    const user = users.find(u => u.user_id === user_id);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      user_id: user.user_id,
      name: user.name,
      balance: user.balance || 0
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to get balance" });
  }
});

/**
 * Add wishlist item
 */
app.post("/wishlist", (req, res) => {
  try {
    const { child_id, name, cost_coins } = req.body;

    if (!child_id || !name || !cost_coins) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const wishlist = getData("wishlist");
    const newItem = {
      item_id: uuidv4(),
      child_id,
      name,
      cost_coins,
      status: "unredeemed",
      created_at: new Date().toISOString()
    };

    wishlist.push(newItem);
    saveData("wishlist", wishlist);

    res.json({ message: "Item added!", item: newItem });
  } catch (error) {
    res.status(500).json({ error: "Failed to add item" });
  }
});

/**
 * Get wishlist
 */
app.get("/wishlist", (req, res) => {
  try {
    const { child_id } = req.query;

    if (!child_id) {
      return res.status(400).json({ error: "child_id required" });
    }

    const wishlist = getData("wishlist");
    const childWishlist = wishlist.filter(w => w.child_id === child_id);

    res.json(childWishlist);
  } catch (error) {
    res.status(500).json({ error: "Failed to get wishlist" });
  }
});

/**
 * Redeem item
 */
app.patch("/wishlist/redeem", (req, res) => {
  try {
    const { child_id, item_id } = req.body;

    if (!child_id || !item_id) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const wishlist = getData("wishlist");
    const users = getData("users");

    const item = wishlist.find(w => w.item_id === item_id);
    const child = users.find(u => u.user_id === child_id);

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

    saveData("users", users);
    saveData("wishlist", wishlist);

    res.json({
      message: `Item '${item.name}' redeemed!`,
      remaining_balance: child.balance
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to redeem item" });
  }
});

/**
 * AI chat endpoint
 */
app.post("/ai/chat", (req, res) => {
  const { message } = req.body;
  
  if (!message) {
    return res.status(400).json({ error: "message required" });
  }

  const msg = message.toLowerCase();
  
  if (msg.includes("chore") && (msg.includes("8") || msg.includes("eight"))) {
    return res.json({
      reply: JSON.stringify({
        age_group: "6-8",
        suggested_chores: [
          { task: "Make bed", coins: 15 },
          { task: "Set table", coins: 12 },
          { task: "Water plants", coins: 10 }
        ],
        tip: "These chores are perfect for an 8-year-old!"
      }, null, 2)
    });
  }
  
  if (msg.includes("reward") || msg.includes("coin")) {
    return res.json({
      reply: JSON.stringify({
        suggested_coins: 15,
        reasoning: "medium task taking 15 minutes = 15 coins"
      }, null, 2)
    });
  }
  
  res.json({
    reply: "I can help you with chores, rewards, and family progress! Try asking about age-appropriate chores or fair coin rewards."
  });
});

app.listen(3000, () => console.log("Local server running at http://localhost:3000"));