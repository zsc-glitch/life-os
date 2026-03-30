/**
 * Life OS - Core Types
 */

// 目标类型
export type GoalType = "health" | "learning" | "career" | "finance" | "life" | "custom";

// 目标状态
export type GoalStatus = "active" | "completed" | "paused" | "cancelled";

// 目标优先级
export type GoalPriority = "low" | "medium" | "high" | "urgent";

// 目标定义
export interface Goal {
  id: string;
  title: string;
  description?: string;
  type: GoalType;
  status: GoalStatus;
  priority: GoalPriority;
  progress: number; // 0-100
  deadline?: string;
  createdAt: string;
  updatedAt: string;
  milestones: Milestone[];
  linkedHabits: string[];
  tags: string[];
}

// 里程碑
export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
  dueDate?: string;
  completedAt?: string;
}

// 仪表盘数据
export interface DashboardData {
  today: TodayOverview;
  habits: HabitSummary;
  activities: ActivitySummary;
  knowledge: KnowledgeSummary;
  goals: GoalSummary;
}

// 今日概览
export interface TodayOverview {
  date: string;
  habitsCompleted: number;
  habitsTotal: number;
  activitiesLogged: number;
  newKnowledge: number;
  goalsInProgress: number;
  streaks: Record<string, number>;
}

// 习惯摘要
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

// 活动摘要
export interface ActivitySummary {
  total: number;
  byType: Record<string, number>;
  totalTime: number; // minutes
  topActivities: Array<{
    type: string;
    content: string;
    duration?: number;
  }>;
}

// 知识摘要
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

// 目标摘要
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

// 报告类型
export type ReportPeriod = "today" | "week" | "month" | "year";

// 报告数据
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
    topHabits: Array<{ name: string; count: number }>;
    streaks: Array<{ name: string; current: number; longest: number }>;
  };
  activities: {
    byType: Record<string, number>;
    totalTime: number;
    dailyAverage: number;
  };
  knowledge: {
    newEntries: number;
    byType: Record<string, number>;
    topTags: Array<{ tag: string; count: number }>;
  };
  goals: {
    active: number;
    completed: number;
    avgProgress: number;
  };
  insights: string[];
  recommendations: string[];
}

// 洞察类型
export interface Insight {
  type: "positive" | "warning" | "suggestion" | "achievement";
  title: string;
  message: string;
  data?: Record<string, unknown>;
  actionable?: boolean;
  action?: string;
}

// 同步状态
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

// 插件配置
export interface LifeOSConfig {
  dataDir?: string;
  syncEnabled?: boolean;
  insightsEnabled?: boolean;
  reportSchedule?: "daily" | "weekly" | "monthly" | "none";
}