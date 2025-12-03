import { 
  transactions, 
  goals,
  budgets,
  recurringTransactions,
  type Transaction, 
  type InsertTransaction,
  type Goal,
  type InsertGoal,
  type Budget,
  type InsertBudget,
  type RecurringTransaction,
  type InsertRecurringTransaction
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  // Transactions
  getAllTransactions(): Promise<Transaction[]>;
  getTransaction(id: string): Promise<Transaction | undefined>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransaction(id: string, transaction: InsertTransaction): Promise<Transaction | undefined>;
  deleteTransaction(id: string): Promise<boolean>;
  
  // Goals
  getAllGoals(): Promise<Goal[]>;
  getGoal(id: string): Promise<Goal | undefined>;
  createGoal(goal: InsertGoal): Promise<Goal>;
  updateGoal(id: string, goal: Partial<InsertGoal>): Promise<Goal | undefined>;
  deleteGoal(id: string): Promise<boolean>;
  
  // Budgets
  getAllBudgets(): Promise<Budget[]>;
  getBudget(id: string): Promise<Budget | undefined>;
  getBudgetByCategory(category: string): Promise<Budget | undefined>;
  createBudget(budget: InsertBudget): Promise<Budget>;
  updateBudget(id: string, budget: Partial<InsertBudget>): Promise<Budget | undefined>;
  deleteBudget(id: string): Promise<boolean>;
  
  // Recurring Transactions
  getAllRecurringTransactions(): Promise<RecurringTransaction[]>;
  getRecurringTransaction(id: string): Promise<RecurringTransaction | undefined>;
  createRecurringTransaction(recurring: InsertRecurringTransaction): Promise<RecurringTransaction>;
  updateRecurringTransaction(id: string, recurring: Partial<InsertRecurringTransaction>): Promise<RecurringTransaction | undefined>;
  deleteRecurringTransaction(id: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // Transactions
  async getAllTransactions(): Promise<Transaction[]> {
    return await db.select().from(transactions);
  }

  async getTransaction(id: string): Promise<Transaction | undefined> {
    const [transaction] = await db
      .select()
      .from(transactions)
      .where(eq(transactions.id, id));
    return transaction || undefined;
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const [transaction] = await db
      .insert(transactions)
      .values({
        ...insertTransaction,
        amount: insertTransaction.amount.toString(),
        date: insertTransaction.date instanceof Date 
          ? insertTransaction.date 
          : new Date(insertTransaction.date),
      })
      .returning();
    return transaction;
  }

  async updateTransaction(
    id: string,
    insertTransaction: InsertTransaction
  ): Promise<Transaction | undefined> {
    const [transaction] = await db
      .update(transactions)
      .set({
        ...insertTransaction,
        amount: insertTransaction.amount.toString(),
        date: insertTransaction.date instanceof Date 
          ? insertTransaction.date 
          : new Date(insertTransaction.date),
      })
      .where(eq(transactions.id, id))
      .returning();
    return transaction || undefined;
  }

  async deleteTransaction(id: string): Promise<boolean> {
    const result = await db
      .delete(transactions)
      .where(eq(transactions.id, id))
      .returning();
    return result.length > 0;
  }

  // Goals
  async getAllGoals(): Promise<Goal[]> {
    return await db.select().from(goals);
  }

  async getGoal(id: string): Promise<Goal | undefined> {
    const [goal] = await db
      .select()
      .from(goals)
      .where(eq(goals.id, id));
    return goal || undefined;
  }

  async createGoal(insertGoal: InsertGoal): Promise<Goal> {
    const [goal] = await db
      .insert(goals)
      .values({
        name: insertGoal.name,
        targetAmount: insertGoal.targetAmount.toString(),
        currentAmount: (insertGoal.currentAmount || 0).toString(),
        deadline: insertGoal.deadline || null,
      })
      .returning();
    return goal;
  }

  async updateGoal(id: string, insertGoal: Partial<InsertGoal>): Promise<Goal | undefined> {
    const updateData: Record<string, any> = {};
    if (insertGoal.name !== undefined) updateData.name = insertGoal.name;
    if (insertGoal.targetAmount !== undefined) updateData.targetAmount = insertGoal.targetAmount.toString();
    if (insertGoal.currentAmount !== undefined) updateData.currentAmount = insertGoal.currentAmount.toString();
    if (insertGoal.deadline !== undefined) updateData.deadline = insertGoal.deadline;

    const [goal] = await db
      .update(goals)
      .set(updateData)
      .where(eq(goals.id, id))
      .returning();
    return goal || undefined;
  }

  async deleteGoal(id: string): Promise<boolean> {
    const result = await db
      .delete(goals)
      .where(eq(goals.id, id))
      .returning();
    return result.length > 0;
  }

  // Budgets
  async getAllBudgets(): Promise<Budget[]> {
    return await db.select().from(budgets);
  }

  async getBudget(id: string): Promise<Budget | undefined> {
    const [budget] = await db
      .select()
      .from(budgets)
      .where(eq(budgets.id, id));
    return budget || undefined;
  }

  async getBudgetByCategory(category: string): Promise<Budget | undefined> {
    const [budget] = await db
      .select()
      .from(budgets)
      .where(eq(budgets.category, category));
    return budget || undefined;
  }

  async createBudget(insertBudget: InsertBudget): Promise<Budget> {
    const [budget] = await db
      .insert(budgets)
      .values({
        category: insertBudget.category,
        monthlyLimit: insertBudget.monthlyLimit.toString(),
      })
      .returning();
    return budget;
  }

  async updateBudget(id: string, insertBudget: Partial<InsertBudget>): Promise<Budget | undefined> {
    const updateData: Record<string, any> = {};
    if (insertBudget.category !== undefined) updateData.category = insertBudget.category;
    if (insertBudget.monthlyLimit !== undefined) updateData.monthlyLimit = insertBudget.monthlyLimit.toString();

    const [budget] = await db
      .update(budgets)
      .set(updateData)
      .where(eq(budgets.id, id))
      .returning();
    return budget || undefined;
  }

  async deleteBudget(id: string): Promise<boolean> {
    const result = await db
      .delete(budgets)
      .where(eq(budgets.id, id))
      .returning();
    return result.length > 0;
  }

  // Recurring Transactions
  async getAllRecurringTransactions(): Promise<RecurringTransaction[]> {
    return await db.select().from(recurringTransactions);
  }

  async getRecurringTransaction(id: string): Promise<RecurringTransaction | undefined> {
    const [recurring] = await db
      .select()
      .from(recurringTransactions)
      .where(eq(recurringTransactions.id, id));
    return recurring || undefined;
  }

  async createRecurringTransaction(insertRecurring: InsertRecurringTransaction): Promise<RecurringTransaction> {
    const [recurring] = await db
      .insert(recurringTransactions)
      .values({
        description: insertRecurring.description,
        amount: insertRecurring.amount.toString(),
        category: insertRecurring.category,
        type: insertRecurring.type,
        frequency: insertRecurring.frequency,
        nextDate: insertRecurring.nextDate instanceof Date 
          ? insertRecurring.nextDate 
          : new Date(insertRecurring.nextDate),
        isActive: insertRecurring.isActive ?? true,
      })
      .returning();
    return recurring;
  }

  async updateRecurringTransaction(
    id: string, 
    insertRecurring: Partial<InsertRecurringTransaction>
  ): Promise<RecurringTransaction | undefined> {
    const updateData: Record<string, any> = {};
    if (insertRecurring.description !== undefined) updateData.description = insertRecurring.description;
    if (insertRecurring.amount !== undefined) updateData.amount = insertRecurring.amount.toString();
    if (insertRecurring.category !== undefined) updateData.category = insertRecurring.category;
    if (insertRecurring.type !== undefined) updateData.type = insertRecurring.type;
    if (insertRecurring.frequency !== undefined) updateData.frequency = insertRecurring.frequency;
    if (insertRecurring.nextDate !== undefined) {
      updateData.nextDate = insertRecurring.nextDate instanceof Date 
        ? insertRecurring.nextDate 
        : new Date(insertRecurring.nextDate);
    }
    if (insertRecurring.isActive !== undefined) updateData.isActive = insertRecurring.isActive;

    const [recurring] = await db
      .update(recurringTransactions)
      .set(updateData)
      .where(eq(recurringTransactions.id, id))
      .returning();
    return recurring || undefined;
  }

  async deleteRecurringTransaction(id: string): Promise<boolean> {
    const result = await db
      .delete(recurringTransactions)
      .where(eq(recurringTransactions.id, id))
      .returning();
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();
