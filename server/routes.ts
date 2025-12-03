import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertTransactionSchema, 
  insertGoalSchema,
  insertBudgetSchema,
  insertRecurringTransactionSchema
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // ==================== TRANSACTIONS ====================
  
  app.get("/api/transactions", async (req, res) => {
    try {
      const transactions = await storage.getAllTransactions();
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  app.get("/api/transactions/:id", async (req, res) => {
    try {
      const transaction = await storage.getTransaction(req.params.id);
      if (!transaction) {
        return res.status(404).json({ error: "Transaction not found" });
      }
      res.json(transaction);
    } catch (error) {
      console.error("Error fetching transaction:", error);
      res.status(500).json({ error: "Failed to fetch transaction" });
    }
  });

  app.post("/api/transactions", async (req, res) => {
    try {
      const validatedData = insertTransactionSchema.parse(req.body);
      const transaction = await storage.createTransaction(validatedData);
      res.status(201).json(transaction);
    } catch (error: any) {
      console.error("Error creating transaction:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Invalid transaction data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create transaction" });
    }
  });

  app.put("/api/transactions/:id", async (req, res) => {
    try {
      const validatedData = insertTransactionSchema.parse(req.body);
      const transaction = await storage.updateTransaction(req.params.id, validatedData);
      if (!transaction) {
        return res.status(404).json({ error: "Transaction not found" });
      }
      res.json(transaction);
    } catch (error: any) {
      console.error("Error updating transaction:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Invalid transaction data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update transaction" });
    }
  });

  app.delete("/api/transactions/:id", async (req, res) => {
    try {
      const success = await storage.deleteTransaction(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Transaction not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting transaction:", error);
      res.status(500).json({ error: "Failed to delete transaction" });
    }
  });

  // ==================== GOALS ====================

  app.get("/api/goals", async (req, res) => {
    try {
      const goals = await storage.getAllGoals();
      res.json(goals);
    } catch (error) {
      console.error("Error fetching goals:", error);
      res.status(500).json({ error: "Failed to fetch goals" });
    }
  });

  app.get("/api/goals/:id", async (req, res) => {
    try {
      const goal = await storage.getGoal(req.params.id);
      if (!goal) {
        return res.status(404).json({ error: "Goal not found" });
      }
      res.json(goal);
    } catch (error) {
      console.error("Error fetching goal:", error);
      res.status(500).json({ error: "Failed to fetch goal" });
    }
  });

  app.post("/api/goals", async (req, res) => {
    try {
      const validatedData = insertGoalSchema.parse(req.body);
      const goal = await storage.createGoal(validatedData);
      res.status(201).json(goal);
    } catch (error: any) {
      console.error("Error creating goal:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Invalid goal data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create goal" });
    }
  });

  app.put("/api/goals/:id", async (req, res) => {
    try {
      const validatedData = insertGoalSchema.partial().parse(req.body);
      const goal = await storage.updateGoal(req.params.id, validatedData);
      if (!goal) {
        return res.status(404).json({ error: "Goal not found" });
      }
      res.json(goal);
    } catch (error: any) {
      console.error("Error updating goal:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Invalid goal data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update goal" });
    }
  });

  app.delete("/api/goals/:id", async (req, res) => {
    try {
      const success = await storage.deleteGoal(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Goal not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting goal:", error);
      res.status(500).json({ error: "Failed to delete goal" });
    }
  });

  // ==================== BUDGETS ====================

  app.get("/api/budgets", async (req, res) => {
    try {
      const budgets = await storage.getAllBudgets();
      res.json(budgets);
    } catch (error) {
      console.error("Error fetching budgets:", error);
      res.status(500).json({ error: "Failed to fetch budgets" });
    }
  });

  app.get("/api/budgets/:id", async (req, res) => {
    try {
      const budget = await storage.getBudget(req.params.id);
      if (!budget) {
        return res.status(404).json({ error: "Budget not found" });
      }
      res.json(budget);
    } catch (error) {
      console.error("Error fetching budget:", error);
      res.status(500).json({ error: "Failed to fetch budget" });
    }
  });

  app.post("/api/budgets", async (req, res) => {
    try {
      const validatedData = insertBudgetSchema.parse(req.body);
      
      // Check if budget for this category already exists
      const existing = await storage.getBudgetByCategory(validatedData.category);
      if (existing) {
        return res.status(400).json({ error: "Já existe um orçamento para esta categoria" });
      }
      
      const budget = await storage.createBudget(validatedData);
      res.status(201).json(budget);
    } catch (error: any) {
      console.error("Error creating budget:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Invalid budget data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create budget" });
    }
  });

  app.put("/api/budgets/:id", async (req, res) => {
    try {
      const validatedData = insertBudgetSchema.partial().parse(req.body);
      const budget = await storage.updateBudget(req.params.id, validatedData);
      if (!budget) {
        return res.status(404).json({ error: "Budget not found" });
      }
      res.json(budget);
    } catch (error: any) {
      console.error("Error updating budget:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Invalid budget data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update budget" });
    }
  });

  app.delete("/api/budgets/:id", async (req, res) => {
    try {
      const success = await storage.deleteBudget(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Budget not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting budget:", error);
      res.status(500).json({ error: "Failed to delete budget" });
    }
  });

  // ==================== RECURRING TRANSACTIONS ====================

  app.get("/api/recurring", async (req, res) => {
    try {
      const recurring = await storage.getAllRecurringTransactions();
      res.json(recurring);
    } catch (error) {
      console.error("Error fetching recurring transactions:", error);
      res.status(500).json({ error: "Failed to fetch recurring transactions" });
    }
  });

  app.get("/api/recurring/:id", async (req, res) => {
    try {
      const recurring = await storage.getRecurringTransaction(req.params.id);
      if (!recurring) {
        return res.status(404).json({ error: "Recurring transaction not found" });
      }
      res.json(recurring);
    } catch (error) {
      console.error("Error fetching recurring transaction:", error);
      res.status(500).json({ error: "Failed to fetch recurring transaction" });
    }
  });

  app.post("/api/recurring", async (req, res) => {
    try {
      const validatedData = insertRecurringTransactionSchema.parse(req.body);
      const recurring = await storage.createRecurringTransaction(validatedData);
      res.status(201).json(recurring);
    } catch (error: any) {
      console.error("Error creating recurring transaction:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Invalid recurring transaction data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create recurring transaction" });
    }
  });

  app.put("/api/recurring/:id", async (req, res) => {
    try {
      const validatedData = insertRecurringTransactionSchema.partial().parse(req.body);
      const recurring = await storage.updateRecurringTransaction(req.params.id, validatedData);
      if (!recurring) {
        return res.status(404).json({ error: "Recurring transaction not found" });
      }
      res.json(recurring);
    } catch (error: any) {
      console.error("Error updating recurring transaction:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Invalid recurring transaction data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update recurring transaction" });
    }
  });

  app.delete("/api/recurring/:id", async (req, res) => {
    try {
      const success = await storage.deleteRecurringTransaction(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Recurring transaction not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting recurring transaction:", error);
      res.status(500).json({ error: "Failed to delete recurring transaction" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
