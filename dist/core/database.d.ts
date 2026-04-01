/**
 * Life OS - Database Manager
 * 简化版：使用 JSON 文件存储
 */
import type { Goal, Milestone, LifeOSConfig } from "./types.js";
export declare class DatabaseManager {
    private dataDir;
    private goalsFile;
    private syncFile;
    private reportsFile;
    private goals;
    private milestones;
    private linkedHabits;
    private syncStatus;
    private reports;
    constructor(config?: LifeOSConfig);
    init(): Promise<void>;
    private ensureDir;
    private loadData;
    private saveGoals;
    addGoal(goal: Goal): void;
    getGoal(id: string): Goal | null;
    getGoals(status?: string): Goal[];
    updateGoal(id: string, updates: Partial<Goal>): void;
    deleteGoal(id: string): void;
    addMilestone(goalId: string, milestone: Milestone): void;
    getMilestones(goalId: string): Milestone[];
    completeMilestone(id: string): void;
    linkHabit(goalId: string, habitName: string): void;
    unlinkHabit(goalId: string, habitName: string): void;
    getLinkedHabits(goalId: string): string[];
    updateSyncStatus(source: string, count: number): void;
    getSyncStatus(source: string): {
        lastSync: string;
        count: number;
    } | null;
    saveReport(id: string, period: string, startDate: string, endDate: string, content: string): void;
    getReport(id: string): {
        period: string;
        content: string;
        generatedAt: string;
    } | null;
    close(): void;
}
//# sourceMappingURL=database.d.ts.map