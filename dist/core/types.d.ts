/**
 * Life OS - Core Types
 */
export type GoalType = "health" | "learning" | "career" | "finance" | "life" | "custom";
export type GoalStatus = "active" | "completed" | "paused" | "cancelled";
export type GoalPriority = "low" | "medium" | "high" | "urgent";
export interface Goal {
    id: string;
    title: string;
    description?: string;
    type: GoalType;
    status: GoalStatus;
    priority: GoalPriority;
    progress: number;
    deadline?: string;
    createdAt: string;
    updatedAt: string;
    milestones: Milestone[];
    linkedHabits: string[];
    tags: string[];
}
export interface Milestone {
    id: string;
    title: string;
    completed: boolean;
    dueDate?: string;
    completedAt?: string;
}
export interface DashboardData {
    today: TodayOverview;
    habits: HabitSummary;
    activities: ActivitySummary;
    knowledge: KnowledgeSummary;
    goals: GoalSummary;
}
export interface TodayOverview {
    date: string;
    habitsCompleted: number;
    habitsTotal: number;
    activitiesLogged: number;
    newKnowledge: number;
    goalsInProgress: number;
    streaks: Record<string, number>;
}
export interface HabitSummary {
    total: number;
    active: number;
    checkedToday: number;
    topStreaks: Array<{
        name: string;
        streak: number;
    }>;
    weeklyRate: number;
}
export interface ActivitySummary {
    total: number;
    byType: Record<string, number>;
    totalTime: number;
    topActivities: Array<{
        type: string;
        content: string;
        duration?: number;
    }>;
}
export interface KnowledgeSummary {
    total: number;
    byType: Record<string, number>;
    recentNotes: Array<{
        id: string;
        title: string;
        type: string;
    }>;
    topTags: Array<{
        tag: string;
        count: number;
    }>;
}
export interface GoalSummary {
    total: number;
    active: number;
    completed: number;
    nearDeadline: Array<{
        id: string;
        title: string;
        deadline: string;
        progress: number;
    }>;
    recentProgress: Array<{
        id: string;
        title: string;
        progress: number;
    }>;
}
export type ReportPeriod = "today" | "week" | "month" | "year";
export interface Report {
    period: ReportPeriod;
    startDate: string;
    endDate: string;
    generatedAt: string;
    overview: {
        activitiesLogged: number;
        habitsChecked: number;
        knowledgeSaved: number;
        goalsProgress: number;
    };
    habits: {
        completionRate: number;
        topHabits: Array<{
            name: string;
            count: number;
        }>;
        streaks: Array<{
            name: string;
            current: number;
            longest: number;
        }>;
    };
    activities: {
        byType: Record<string, number>;
        totalTime: number;
        dailyAverage: number;
    };
    knowledge: {
        newEntries: number;
        byType: Record<string, number>;
        topTags: Array<{
            tag: string;
            count: number;
        }>;
    };
    goals: {
        active: number;
        completed: number;
        avgProgress: number;
    };
    insights: string[];
    recommendations: string[];
}
export interface Insight {
    type: "positive" | "warning" | "suggestion" | "achievement";
    title: string;
    message: string;
    data?: Record<string, unknown>;
    actionable?: boolean;
    action?: string;
}
export interface SyncStatus {
    knowledge: {
        lastSync: string;
        count: number;
    };
    dailyLogger: {
        lastSync: string;
        count: number;
    };
    habitTracker: {
        lastSync: string;
        count: number;
    };
}
export interface LifeOSConfig {
    dataDir?: string;
    syncEnabled?: boolean;
    insightsEnabled?: boolean;
    reportSchedule?: "daily" | "weekly" | "monthly" | "none";
}
//# sourceMappingURL=types.d.ts.map