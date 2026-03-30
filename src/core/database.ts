/**
 * Life OS - Database Manager
 * 简化版：使用 JSON 文件存储
 */

import * as path from "path";
import * as fs from "fs/promises";
import * as os from "os";
import type { Goal, Milestone, LifeOSConfig } from "./types.js";

export class DatabaseManager {
  private dataDir: string;
  private goalsFile: string;
  private syncFile: string;
  private reportsFile: string;
  private goals: Map<string, Goal> = new Map();
  private milestones: Map<string, Milestone[]> = new Map();
  private linkedHabits: Map<string, string[]> = new Map();
  private syncStatus: Record<string, { lastSync: string; count: number }> = {};
  private reports: Map<string, any> = new Map();

  constructor(config?: LifeOSConfig) {
    this.dataDir = (config?.dataDir || "~/.life-os").replace("~", os.homedir());
    this.goalsFile = path.join(this.dataDir, "goals.json");
    this.syncFile = path.join(this.dataDir, "sync.json");
    this.reportsFile = path.join(this.dataDir, "reports.json");
  }

  async init(): Promise<void> {
    await this.ensureDir();
    await this.loadData();
  }

  private async ensureDir(): Promise<void> {
    await fs.mkdir(this.dataDir, { recursive: true });
    await fs.mkdir(path.join(this.dataDir, "reports"), { recursive: true });
    await fs.mkdir(path.join(this.dataDir, "exports"), { recursive: true });
  }

  private async loadData(): Promise<void> {
    try {
      const goalsData = await fs.readFile(this.goalsFile, "utf-8");
      const goalsObj = JSON.parse(goalsData);
      for (const goal of goalsObj.goals || []) {
        this.goals.set(goal.id, goal);
        this.milestones.set(goal.id, goal.milestones || []);
        this.linkedHabits.set(goal.id, goal.linkedHabits || []);
      }
    } catch {
      // File doesn't exist
    }

    try {
      const syncData = await fs.readFile(this.syncFile, "utf-8");
      this.syncStatus = JSON.parse(syncData);
    } catch {
      // File doesn't exist
    }
  }

  private async saveGoals(): Promise<void> {
    const goalsArray = Array.from(this.goals.values()).map(g => ({
      ...g,
      milestones: this.milestones.get(g.id) || [],
      linkedHabits: this.linkedHabits.get(g.id) || [],
    }));
    await fs.writeFile(this.goalsFile, JSON.stringify({ goals: goalsArray }, null, 2), "utf-8");
  }

  // Goals
  addGoal(goal: Goal): void {
    this.goals.set(goal.id, goal);
    this.milestones.set(goal.id, goal.milestones);
    this.linkedHabits.set(goal.id, goal.linkedHabits);
    this.saveGoals();
  }

  getGoal(id: string): Goal | null {
    const goal = this.goals.get(id);
    if (!goal) return null;
    return {
      ...goal,
      milestones: this.milestones.get(id) || [],
      linkedHabits: this.linkedHabits.get(id) || [],
    };
  }

  getGoals(status?: string): Goal[] {
    const all = Array.from(this.goals.values());
    if (status) {
      return all.filter(g => g.status === status);
    }
    return all;
  }

  updateGoal(id: string, updates: Partial<Goal>): void {
    const goal = this.goals.get(id);
    if (goal) {
      Object.assign(goal, updates, { updatedAt: new Date().toISOString() });
      this.goals.set(id, goal);
      this.saveGoals();
    }
  }

  deleteGoal(id: string): void {
    this.goals.delete(id);
    this.milestones.delete(id);
    this.linkedHabits.delete(id);
    this.saveGoals();
  }

  // Milestones
  addMilestone(goalId: string, milestone: Milestone): void {
    const milestones = this.milestones.get(goalId) || [];
    milestones.push(milestone);
    this.milestones.set(goalId, milestones);
    this.saveGoals();
  }

  getMilestones(goalId: string): Milestone[] {
    return this.milestones.get(goalId) || [];
  }

  completeMilestone(id: string): void {
    for (const [goalId, milestones] of this.milestones) {
      const m = milestones.find(m => m.id === id);
      if (m) {
        m.completed = true;
        m.completedAt = new Date().toISOString();
        this.saveGoals();
        return;
      }
    }
  }

  // Linked Habits
  linkHabit(goalId: string, habitName: string): void {
    const habits = this.linkedHabits.get(goalId) || [];
    if (!habits.includes(habitName)) {
      habits.push(habitName);
      this.linkedHabits.set(goalId, habits);
      this.saveGoals();
    }
  }

  unlinkHabit(goalId: string, habitName: string): void {
    const habits = this.linkedHabits.get(goalId) || [];
    const idx = habits.indexOf(habitName);
    if (idx >= 0) {
      habits.splice(idx, 1);
      this.linkedHabits.set(goalId, habits);
      this.saveGoals();
    }
  }

  getLinkedHabits(goalId: string): string[] {
    return this.linkedHabits.get(goalId) || [];
  }

  // Sync Status
  updateSyncStatus(source: string, count: number): void {
    this.syncStatus[source] = {
      lastSync: new Date().toISOString(),
      count,
    };
    fs.writeFile(this.syncFile, JSON.stringify(this.syncStatus, null, 2), "utf-8").catch(() => {});
  }

  getSyncStatus(source: string): { lastSync: string; count: number } | null {
    return this.syncStatus[source] || null;
  }

  // Reports
  saveReport(id: string, period: string, startDate: string, endDate: string, content: string): void {
    this.reports.set(id, { period, startDate, endDate, content, generatedAt: new Date().toISOString() });
    fs.writeFile(this.reportsFile, JSON.stringify(Object.fromEntries(this.reports), null, 2), "utf-8").catch(() => {});
  }

  getReport(id: string): { period: string; content: string; generatedAt: string } | null {
    return this.reports.get(id) || null;
  }

  close(): void {
    // No-op for JSON storage
  }
}