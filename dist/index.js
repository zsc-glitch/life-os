/**
 * Life OS - Main Plugin Entry
 */
import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import { Type } from "@sinclair/typebox";
import * as os from "os";
import * as path from "path";
import * as fs from "fs/promises";
// Goal type schema
const GoalTypeSchema = Type.Union([
    Type.Literal("health"),
    Type.Literal("learning"),
    Type.Literal("career"),
    Type.Literal("finance"),
    Type.Literal("life"),
    Type.Literal("custom"),
]);
// Goal priority schema
const GoalPrioritySchema = Type.Union([
    Type.Literal("low"),
    Type.Literal("medium"),
    Type.Literal("high"),
    Type.Literal("urgent"),
]);
// Report period schema
const ReportPeriodSchema = Type.Union([
    Type.Literal("today"),
    Type.Literal("week"),
    Type.Literal("month"),
    Type.Literal("year"),
]);
// Helper functions
function getDataDir(config) {
    return (config?.dataDir || "~/.life-os").replace("~", os.homedir());
}
async function ensureDir(dir) {
    await fs.mkdir(dir, { recursive: true });
    await fs.mkdir(path.join(dir, "reports"), { recursive: true });
    await fs.mkdir(path.join(dir, "exports"), { recursive: true });
}
async function readJson(filepath, defaultValue) {
    try {
        const content = await fs.readFile(filepath, "utf-8");
        return JSON.parse(content);
    }
    catch {
        return defaultValue;
    }
}
async function writeJson(filepath, data) {
    const tmpPath = filepath + ".tmp";
    await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), "utf-8");
    await fs.rename(tmpPath, filepath);
}
function generateId() {
    return `goal-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
export default definePluginEntry({
    id: "life-os",
    name: "Life OS",
    description: "个人生活操作系统 - 整合知识、日志、习惯的智能仪表盘",
    register(api) {
        const config = api.pluginConfig;
        // Dashboard tool
        api.registerTool({
            name: "lifeos_dashboard",
            label: "生活仪表盘",
            description: "查看完整的生活仪表盘",
            parameters: Type.Object({}),
            async execute() {
                try {
                    const dataDir = getDataDir(config);
                    await ensureDir(dataDir);
                    // Load goals
                    const goalsData = await readJson(path.join(dataDir, "goals.json"), { goals: [] });
                    const goals = goalsData.goals || [];
                    // Get sync stats
                    const syncData = await readJson(path.join(dataDir, "sync.json"), {});
                    // Calculate stats
                    const activeGoals = goals.filter(g => g.status === "active");
                    const completedGoals = goals.filter(g => g.status === "completed");
                    const avgProgress = activeGoals.length > 0
                        ? Math.round(activeGoals.reduce((sum, g) => sum + g.progress, 0) / activeGoals.length)
                        : 0;
                    const dashboard = `# 📊 Life OS 仪表盘

## 目标概览
- 总目标: ${goals.length}
- 进行中: ${activeGoals.length}
- 已完成: ${completedGoals.length}
- 平均进度: ${avgProgress}%

## 数据同步
- 知识库: ${syncData.knowledge?.count || 0} 条
- 日志: ${syncData.dailyLogger?.count || 0} 天
- 习惯: ${syncData.habitTracker?.count || 0} 个

---
*使用 \`lifeos_goal_add\` 添加目标，\`lifeos_report\` 生成报告*
`;
                    return {
                        content: [{ type: "text", text: dashboard }],
                        details: { goalsCount: goals.length, syncData },
                    };
                }
                catch (error) {
                    return {
                        content: [{ type: "text", text: `❌ 获取仪表盘失败: ${error}` }],
                        details: { error: true },
                    };
                }
            },
        }, { optional: true });
        // Today overview tool
        api.registerTool({
            name: "lifeos_today",
            label: "今日概览",
            description: "查看今日概览",
            parameters: Type.Object({}),
            async execute() {
                const today = new Date();
                const dateStr = today.toLocaleDateString("zh-CN", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                });
                const dataDir = getDataDir(config);
                const goalsData = await readJson(path.join(dataDir, "goals.json"), { goals: [] });
                const activeGoals = (goalsData.goals || []).filter((g) => g.status === "active");
                const nearDeadline = activeGoals.filter((g) => {
                    if (!g.deadline)
                        return false;
                    const deadline = new Date(g.deadline);
                    const diff = deadline.getTime() - today.getTime();
                    return diff > 0 && diff < 3 * 24 * 60 * 60 * 1000; // 3 days
                });
                const text = `# 📅 今日概览

**${dateStr}**

## 目标状态
- 进行中: ${activeGoals.length} 个

${nearDeadline.length > 0
                    ? `## ⚠️ 即将到期\n${nearDeadline.map((g) => `- ${g.title} (${g.progress}%)`).join("\n")}`
                    : "✅ 无即将到期的目标"}
`;
                return {
                    content: [{ type: "text", text }],
                    details: { date: dateStr, activeGoals: activeGoals.length },
                };
            },
        }, { optional: true });
        // Add goal tool
        api.registerTool({
            name: "lifeos_goal_add",
            label: "添加目标",
            description: "添加一个新目标",
            parameters: Type.Object({
                title: Type.String(),
                description: Type.Optional(Type.String()),
                type: Type.Optional(GoalTypeSchema),
                priority: Type.Optional(GoalPrioritySchema),
                deadline: Type.Optional(Type.String()),
                milestones: Type.Optional(Type.Array(Type.String())),
            }),
            async execute(_id, params) {
                try {
                    const dataDir = getDataDir(config);
                    await ensureDir(dataDir);
                    const goalsData = await readJson(path.join(dataDir, "goals.json"), { goals: [] });
                    const goals = goalsData.goals || [];
                    const now = new Date().toISOString();
                    const goalId = generateId();
                    const goal = {
                        id: goalId,
                        title: params.title,
                        description: params.description,
                        type: params.type || "custom",
                        status: "active",
                        priority: params.priority || "medium",
                        progress: 0,
                        deadline: params.deadline,
                        createdAt: now,
                        updatedAt: now,
                        milestones: (params.milestones || []).map((m, i) => ({
                            id: `${goalId}-m${i}`,
                            title: m,
                            completed: false,
                        })),
                        linkedHabits: [],
                        tags: [],
                    };
                    goals.push(goal);
                    await writeJson(path.join(dataDir, "goals.json"), { goals });
                    return {
                        content: [{
                                type: "text",
                                text: `✅ 目标已添加\n\n🎯 **${goal.title}**\n类型: ${goal.type}\n优先级: ${goal.priority}${goal.deadline ? `\n截止: ${goal.deadline}` : ""}`,
                            }],
                        details: { id: goal.id },
                    };
                }
                catch (error) {
                    return {
                        content: [{ type: "text", text: `❌ 添加失败: ${error}` }],
                        details: { error: true },
                    };
                }
            },
        }, { optional: true });
        // List goals tool
        api.registerTool({
            name: "lifeos_goal_list",
            label: "列出目标",
            description: "列出所有目标",
            parameters: Type.Object({}),
            async execute() {
                const dataDir = getDataDir(config);
                const goalsData = await readJson(path.join(dataDir, "goals.json"), { goals: [] });
                const goals = goalsData.goals || [];
                if (goals.length === 0) {
                    return {
                        content: [{ type: "text", text: "📭 暂无目标\n\n使用 `lifeos_goal_add` 添加新目标" }],
                        details: { count: 0 },
                    };
                }
                const list = goals.map(g => {
                    const status = g.status === "completed" ? "✅" : g.status === "paused" ? "⏸️" : "🎯";
                    return `${status} **${g.title}** - ${g.progress}%`;
                }).join("\n");
                return {
                    content: [{ type: "text", text: `# 目标列表\n\n${list}` }],
                    details: { count: goals.length },
                };
            },
        }, { optional: true });
        // Update goal progress tool
        api.registerTool({
            name: "lifeos_goal_progress",
            label: "更新目标进度",
            description: "更新目标进度",
            parameters: Type.Object({
                title: Type.String({ description: "目标标题" }),
                progress: Type.Number({ description: "进度 (0-100)" }),
            }),
            async execute(_id, params) {
                try {
                    const dataDir = getDataDir(config);
                    const goalsData = await readJson(path.join(dataDir, "goals.json"), { goals: [] });
                    const goals = goalsData.goals || [];
                    const goal = goals.find(g => g.title.toLowerCase() === params.title.toLowerCase());
                    if (!goal) {
                        return {
                            content: [{ type: "text", text: `❌ 未找到目标: ${params.title}` }],
                            details: { notFound: true },
                        };
                    }
                    goal.progress = Math.max(0, Math.min(100, params.progress));
                    goal.updatedAt = new Date().toISOString();
                    if (goal.progress >= 100)
                        goal.status = "completed";
                    await writeJson(path.join(dataDir, "goals.json"), { goals });
                    return {
                        content: [{
                                type: "text",
                                text: `✅ 进度已更新\n\n🎯 **${goal.title}**\n进度: ${goal.progress}%${goal.status === "completed" ? "\n🎉 恭喜完成！" : ""}`,
                            }],
                        details: { id: goal.id, progress: goal.progress },
                    };
                }
                catch (error) {
                    return {
                        content: [{ type: "text", text: `❌ 更新失败: ${error}` }],
                        details: { error: true },
                    };
                }
            },
        }, { optional: true });
        // Generate report tool
        api.registerTool({
            name: "lifeos_report",
            label: "生成报告",
            description: "生成报告",
            parameters: Type.Object({
                period: ReportPeriodSchema,
            }),
            async execute(_id, params) {
                try {
                    const dataDir = getDataDir(config);
                    const goalsData = await readJson(path.join(dataDir, "goals.json"), { goals: [] });
                    const goals = goalsData.goals || [];
                    const syncData = await readJson(path.join(dataDir, "sync.json"), {});
                    const activeGoals = goals.filter(g => g.status === "active");
                    const completedGoals = goals.filter(g => g.status === "completed");
                    const avgProgress = activeGoals.length > 0
                        ? Math.round(activeGoals.reduce((sum, g) => sum + g.progress, 0) / activeGoals.length)
                        : 0;
                    const periodLabels = {
                        today: "今日",
                        week: "本周",
                        month: "本月",
                        year: "本年",
                    };
                    const report = `# 📊 ${periodLabels[params.period]}报告

**生成时间**: ${new Date().toLocaleString("zh-CN")}

## 目标概览
- 总目标: ${goals.length}
- 进行中: ${activeGoals.length}
- 已完成: ${completedGoals.length}
- 平均进度: ${avgProgress}%

## 数据统计
- 知识库: ${syncData.knowledge?.count || 0} 条
- 日志: ${syncData.dailyLogger?.count || 0} 天
- 习惯: ${syncData.habitTracker?.count || 0} 个

## 建议
${avgProgress < 30 ? "- 加快目标推进" : "- 继续保持进度"}
${activeGoals.length > 5 ? "- 专注最重要的目标" : ""}

---
*由 Life OS 自动生成*
`;
                    return {
                        content: [{ type: "text", text: report }],
                        details: { period: params.period, goalsCount: goals.length },
                    };
                }
                catch (error) {
                    return {
                        content: [{ type: "text", text: `❌ 生成失败: ${error}` }],
                        details: { error: true },
                    };
                }
            },
        }, { optional: true });
        // Sync tool
        api.registerTool({
            name: "lifeos_sync",
            label: "同步数据",
            description: "同步所有插件数据",
            parameters: Type.Object({}),
            async execute() {
                try {
                    const dataDir = getDataDir(config);
                    await ensureDir(dataDir);
                    // Count knowledge
                    let knowledgeCount = 0;
                    const knowledgeDir = path.join(os.homedir(), ".knowledge-vault");
                    const types = ["concepts", "decisions", "todos", "notes", "projects"];
                    for (const type of types) {
                        try {
                            const files = await fs.readdir(path.join(knowledgeDir, type));
                            knowledgeCount += files.filter(f => f.endsWith(".md")).length;
                        }
                        catch { }
                    }
                    // Count logs
                    let logsCount = 0;
                    const logsDir = path.join(os.homedir(), ".daily-logs");
                    try {
                        const files = await fs.readdir(logsDir);
                        logsCount = files.filter(f => f.endsWith(".md")).length;
                    }
                    catch { }
                    // Count habits
                    let habitsCount = 0;
                    const habitsFile = path.join(os.homedir(), ".habit-tracker", "habits.json");
                    try {
                        const data = await fs.readFile(habitsFile, "utf-8");
                        const habits = JSON.parse(data);
                        habitsCount = Array.isArray(habits) ? habits.length : 0;
                    }
                    catch { }
                    const now = new Date().toISOString();
                    const syncData = {
                        knowledge: { lastSync: now, count: knowledgeCount },
                        dailyLogger: { lastSync: now, count: logsCount },
                        habitTracker: { lastSync: now, count: habitsCount },
                    };
                    await writeJson(path.join(dataDir, "sync.json"), syncData);
                    return {
                        content: [{
                                type: "text",
                                text: `✅ 同步完成\n\n- 🧠 Knowledge Keeper: ${knowledgeCount} 条\n- 📅 Daily Logger: ${logsCount} 天\n- 🔥 Habit Tracker: ${habitsCount} 个习惯`,
                            }],
                        details: syncData,
                    };
                }
                catch (error) {
                    return {
                        content: [{ type: "text", text: `❌ 同步失败: ${error}` }],
                        details: { error: true },
                    };
                }
            },
        }, { optional: true });
    },
});
//# sourceMappingURL=index.js.map