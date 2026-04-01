# Life OS 🌟

个人生活操作系统 - 整合知识、日志、习惯的智能仪表盘

## 功能

### 核心模块

| 模块 | 功能 |
|------|------|
| **Dashboard** | 今日概览、数据统计、快速操作 |
| **Goals** | 目标管理、进度追踪、里程碑 |
| **Insights** | AI洞察、趋势分析、改进建议 |
| **Reports** | 日报/周报/月报/年报 |
| **Sync** | 数据整合、跨插件同步 |

### 数据整合

自动整合以下插件数据：
- 🧠 **Knowledge Keeper** - 知识点和决策记录
- 📅 **Daily Logger** - 日常活动日志
- 🔥 **Habit Tracker** - 习惯打卡记录

## 安装

```bash
npm install @zsc-glitch/life-os
```

## 使用

### CLI 命令

```bash
# 查看今日概览
lifeos today

# 查看仪表盘
lifeos dashboard

# 目标管理
lifeos goal add "学习 TypeScript" --deadline 2026-04-30
lifeos goal list
lifeos goal progress

# 生成报告
lifeos report today
lifeos report week
lifeos report month

# AI 洞察
lifeos insights

# 数据同步
lifeos sync
```

### 对话触发

对我说：
- "今天的概览"
- "看看我的目标进度"
- "生成周报"
- "给我一些改进建议"
- "同步所有数据"

## 工具列表

### lifeos_dashboard
查看完整仪表盘

### lifeos_today
今日概览

### lifeos_goal_add
添加目标

### lifeos_goal_list
列出目标

### lifeos_goal_progress
查看目标进度

### lifeos_report
生成报告

### lifeos_insights
获取AI洞察

### lifeos_sync
同步数据

## 目标类型

| 类型 | 说明 |
|------|------|
| health | 健康目标 |
| learning | 学习目标 |
| career | 职业目标 |
| finance | 财务目标 |
| life | 生活目标 |
| custom | 自定义 |

## 报告示例

### 周报内容

```markdown
# 第13周报告 (2026-03-24 ~ 2026-03-30)

## 概览
- 活动记录: 42 条
- 习惯打卡: 28 次
- 新增知识: 5 条

## 习惯分析
- 运动打卡: 5/7 天 (71%)
- 阅读打卡: 6/7 天 (86%)
- 冥想打卡: 3/7 天 (43%)

## 活动分布
- 睡眠: 平均 7.2 小时
- 运动: 3.5 小时
- 工作: 45 小时

## AI 洞察
💡 建议增加冥想频率，可以帮助改善睡眠质量

## 下周建议
- 保持阅读习惯
- 增加运动时长
- 记录更多活动细节
```

## 数据存储

```
~/.life-os/
├── life.db          # SQLite 数据库
├── reports/         # 生成的报告
├── exports/         # 导出数据
└── config.json      # 配置文件
```

## 配置

```json
{
  "skills": {
    "entries": {
      "life_os": {
        "enabled": true,
        "config": {
          "dataDir": "~/.life-os",
          "syncEnabled": true,
          "insightsEnabled": true,
          "reportSchedule": "weekly"
        }
      }
    }
  }
}
```

## 与其他插件联动

### Knowledge Keeper
- 自动将重要决策同步为目标
- 将学习笔记关联到学习目标

### Daily Logger
- 活动数据自动统计到报告
- 根据活动模式生成建议

### Habit Tracker
- 习惯数据可视化展示
- 根据习惯趋势调整目标

## License

MIT

---

## ☕ 支持开发者

如果这些工具对你有帮助，欢迎请我喝杯咖啡 ☕

![微信赞赏码](https://raw.githubusercontent.com/zsc-glitch/assets/main/wechat-pay.png)

---

Made with 🌟 by [小影](https://github.com/zsc-glitch)
