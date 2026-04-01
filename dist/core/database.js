/**
 * Life OS - Database Manager
 * 简化版：使用 JSON 文件存储
 */
import * as path from "path";
import * as fs from "fs/promises";
import * as os from "os";
export class DatabaseManager {
    dataDir;
    goalsFile;
    syncFile;
    reportsFile;
    goals = new Map();
    milestones = new Map();
    linkedHabits = new Map();
    syncStatus = {};
    reports = new Map();
    constructor(config) {
        this.dataDir = (config?.dataDir || "~/.life-os").replace("~", os.homedir());
        this.goalsFile = path.join(this.dataDir, "goals.json");
        this.syncFile = path.join(this.dataDir, "sync.json");
        this.reportsFile = path.join(this.dataDir, "reports.json");
    }
    async init() {
        await this.ensureDir();
        await this.loadData();
    }
    async ensureDir() {
        await fs.mkdir(this.dataDir, { recursive: true });
        await fs.mkdir(path.join(this.dataDir, "reports"), { recursive: true });
        await fs.mkdir(path.join(this.dataDir, "exports"), { recursive: true });
    }
    async loadData() {
        try {
            const goalsData = await fs.readFile(this.goalsFile, "utf-8");
            const goalsObj = JSON.parse(goalsData);
            for (const goal of goalsObj.goals || []) {
                this.goals.set(goal.id, goal);
                this.milestones.set(goal.id, goal.milestones || []);
                this.linkedHabits.set(goal.id, goal.linkedHabits || []);
            }
        }
        catch {
            // File doesn't exist
        }
        try {
            const syncData = await fs.readFile(this.syncFile, "utf-8");
            this.syncStatus = JSON.parse(syncData);
        }
        catch {
            // File doesn't exist
        }
    }
    async saveGoals() {
        const goalsArray = Array.from(this.goals.values()).map(g => ({
            ...g,
            milestones: this.milestones.get(g.id) || [],
            linkedHabits: this.linkedHabits.get(g.id) || [],
        }));
        await fs.writeFile(this.goalsFile, JSON.stringify({ goals: goalsArray }, null, 2), "utf-8");
    }
    // Goals
    addGoal(goal) {
        this.goals.set(goal.id, goal);
        this.milestones.set(goal.id, goal.milestones);
        this.linkedHabits.set(goal.id, goal.linkedHabits);
        this.saveGoals();
    }
    getGoal(id) {
        const goal = this.goals.get(id);
        if (!goal)
            return null;
        return {
            ...goal,
            milestones: this.milestones.get(id) || [],
            linkedHabits: this.linkedHabits.get(id) || [],
        };
    }
    getGoals(status) {
        const all = Array.from(this.goals.values());
        if (status) {
            return all.filter(g => g.status === status);
        }
        return all;
    }
    updateGoal(id, updates) {
        const goal = this.goals.get(id);
        if (goal) {
            Object.assign(goal, updates, { updatedAt: new Date().toISOString() });
            this.goals.set(id, goal);
            this.saveGoals();
        }
    }
    deleteGoal(id) {
        this.goals.delete(id);
        this.milestones.delete(id);
        this.linkedHabits.delete(id);
        this.saveGoals();
    }
    // Milestones
    addMilestone(goalId, milestone) {
        const milestones = this.milestones.get(goalId) || [];
        milestones.push(milestone);
        this.milestones.set(goalId, milestones);
        this.saveGoals();
    }
    getMilestones(goalId) {
        return this.milestones.get(goalId) || [];
    }
    completeMilestone(id) {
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
    linkHabit(goalId, habitName) {
        const habits = this.linkedHabits.get(goalId) || [];
        if (!habits.includes(habitName)) {
            habits.push(habitName);
            this.linkedHabits.set(goalId, habits);
            this.saveGoals();
        }
    }
    unlinkHabit(goalId, habitName) {
        const habits = this.linkedHabits.get(goalId) || [];
        const idx = habits.indexOf(habitName);
        if (idx >= 0) {
            habits.splice(idx, 1);
            this.linkedHabits.set(goalId, habits);
            this.saveGoals();
        }
    }
    getLinkedHabits(goalId) {
        return this.linkedHabits.get(goalId) || [];
    }
    // Sync Status
    updateSyncStatus(source, count) {
        this.syncStatus[source] = {
            lastSync: new Date().toISOString(),
            count,
        };
        fs.writeFile(this.syncFile, JSON.stringify(this.syncStatus, null, 2), "utf-8").catch(() => { });
    }
    getSyncStatus(source) {
        return this.syncStatus[source] || null;
    }
    // Reports
    saveReport(id, period, startDate, endDate, content) {
        this.reports.set(id, { period, startDate, endDate, content, generatedAt: new Date().toISOString() });
        fs.writeFile(this.reportsFile, JSON.stringify(Object.fromEntries(this.reports), null, 2), "utf-8").catch(() => { });
    }
    getReport(id) {
        return this.reports.get(id) || null;
    }
    close() {
        // No-op for JSON storage
    }
}
//# sourceMappingURL=database.js.map