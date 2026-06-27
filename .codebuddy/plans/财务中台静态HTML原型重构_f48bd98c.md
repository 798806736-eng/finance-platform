---
name: 财务中台静态HTML原型重构
overview: 将基于 Next.js + React 的财务中台项目重构成纯静态 HTML + CSS + JS 的交互页面原型，保留所有页面布局、UI样式和交互效果
design:
  architecture:
    framework: html
  styleKeywords:
    - Enterprise Financial System
    - Clean Professional UI
    - Dark Sidebar Navigation
    - Card-based Layout
    - Data-dense Tables
    - Semantic Status Badges
    - Sidebar + Topbar Shell
  fontSystem:
    fontFamily: Inter, PingFang SC, Microsoft YaHei, sans-serif
    heading:
      size: 20px
      weight: 600
    subheading:
      size: 14px
      weight: 500
    body:
      size: 14px
      weight: 400
  colorSystem:
    primary:
      - "#3B5998"
      - "#2E4A8A"
      - "#4A6FC9"
    background:
      - "#F8F9FB"
      - "#FFFFFF"
      - "#1E293B"
    text:
      - "#1A2332"
      - "#64748B"
      - "#FFFFFF"
    functional:
      - "#10B981"
      - "#EF4444"
      - "#F59E0B"
      - "#94A3B8"
todos:
  - id: setup-scaffold
    content: 创建prototype目录结构和公共资源文件(CSS样式系统+Mock数据JS+公共组件模板+路由导航)
    status: completed
  - id: layout-shell
    content: 实现全局布局框架(深色侧边栏+顶栏+内容区),使用[code-explorer]确保视觉完全对齐原项目
    status: completed
    dependencies:
      - setup-scaffold
  - id: workbench-page
    content: 实现工作台首页(4个统计卡片+待办数据表格+点击跳转交互)
    status: completed
    dependencies:
      - layout-shell
  - id: expense-pages
    content: 实现三大费用模块(申请单列表+详情/付款单列表+详情/报销单列表+详情),包含搜索筛选分页展开行等全部交互
    status: completed
    dependencies:
      - workbench-page
  - id: basic-data-page
    content: 实现基础资料页面(左侧分类树+右侧CRUD列表+详情抽屉+新建弹窗+行内编辑)
    status: completed
    dependencies:
      - expense-pages
  - id: polish-test
    content: 全站联调优化(页面间跳转验证+交互细节打磨+响应式适配+空状态边界测试)
    status: completed
    dependencies:
      - basic-data-page
---

## Product Overview

将现有基于 Next.js + React 19 + shadcn/ui 的财务中台项目，完整重构成一套纯静态 HTML 交互页面原型。重构后的原型需保留原项目的全部页面结构、视觉样式、交互逻辑和 Mock 数据，可直接在浏览器中打开使用，无需任何构建工具或后端服务。

## Core Features

- **工作台首页**：4 个统计卡片（待我审批、今日已审批、付款执行中、待付款总额）+ 待办列表表格，支持点击跳转
- **费用申请单**：列表页（搜索框、状态筛选、高级筛选项、列显示/隐藏、列排序拖拽、分页、主表-明细行合并展开）+ 详情页（头部信息栏 + 单据主信息字段网格 + 明细表格 + 操作日志时间线 + 计提计划 Tab + 计提凭证 Tab + 差异调整弹窗）
- **费用付款单**：列表页（同申请单的完整筛选/分页/展开行能力）+ 详情页（统计摘要卡片 + 单据主信息 + 明细表 + 审批日志）
- **费用报销单**：基础列表页（搜索/状态筛选/分页/展开明细行）+ 详情页
- **基础资料**：左侧分类树（主数据5类 + 辅助资料14类）+ 右侧数据列表 + 搜索 + 新建弹窗 + 启用/停用切换 + 金蝶编码行内编辑 + 详情抽屉
- **全局布局**：深色侧边导航栏（Logo + 折叠子菜单 + 高亮激活态）+ 顶栏（面包屑标签 + 通知中心下拉 + 用户头像信息）

## Tech Stack

- **静态 HTML5**：每个页面独立 HTML 文件，零依赖直接浏览器打开
- **Tailwind CSS v3 CDN**：通过 `cdn.tailwindcss.com` 引入，复用原项目全部颜色变量与设计 Token
- **Vanilla JavaScript (ES6+)**：原生 JS 实现所有交互逻辑（路由跳转、搜索筛选、分页、Tab 切换、弹窗/抽屉开关、列显隐、侧边栏折叠等）
- **Lucide Icons CDN**：通过 `unpkg.com/lucide` 引入图标库
- **CSS 自定义属性**：将原项目的 oklch 色彩系统完整迁移为 CSS 变量

## Tech Architecture

### 系统架构

采用多页面静态 HTML 架构，每个功能模块对应独立 HTML 文件，通过共享的 CSS 样式文件和 JS 工具库保持一致性。

```mermaid
graph TD
    A[index.html - 工作台] --> S[共享资源]
    B[application.html - 申请单列表] --> S
    C[application-detail.html - 申请单详情] --> S
    D[payment.html - 付款单列表] --> S
    E[payment-detail.html - 付款单详情] --> S
    F[reimbursement.html - 报销单列表] --> S
    G[reimbursement-detail.html - 报销单详情] --> S
    H[basic-data.html - 基础资料] --> S
    
    S --> CSS[styles.css - 全局样式/变量/组件]
    S --> JS[app.js - 数据模型/工具函数]
    S --> DATA[mock-data.js - Mock数据]
    S --> ROUTER[router.js - 前端路由]
```

### 核心设计方案

1. **路由方案**：使用 hash-based SPA 路由或简单的页面间跳转（`location.href`），通过 URL 参数传递 ID 实现详情页数据定位
2. **状态管理**：各页面独立的局部状态（useState 模式的 JS 对象），Mock 数据通过全局变量注入
3. **组件化策略**：公共布局部分（sidebar/topbar）抽取为 JS 模板函数，在各 HTML 中调用渲染；业务组件内联于各页面
4. **交互还原度**：

- 搜索框实时过滤 / 状态下拉筛选 / 高级条件组合过滤
- 分页器（每页条数切换 + 页码跳转）
- 表格列显示/隐藏（checkbox 控制）
- 主表-明细行 rowSpan 合并展示
- Dialog 弹窗 / Sheet 侧边抽屉（纯 CSS + JS 实现）
- Tab 页签切换（计提计划/计提凭证/差异调整）
- 通知铃铛下拉面板
- 侧边栏子菜单折叠展开

### 关键实现要点

- **shadcn/ui 组件替代**：Dialog → `<dialog>` 元素 + 自定义样式；Sheet → fixed 定位侧滑层；Badge/Table/Button 等 → Tailwind 原子类直接实现；Tooltip → title 属性 + CSS hover
- **色彩系统**：将原项目 `:root` 中的 oklch 值转换为 hex/rgb 格式（Tailwind v3 CDN 不支持 oklch），保持视觉一致性
- **字体**：使用 Google Fonts 引入 Inter/PingFang SC 作为 Geist 替代

## Implementation Details

### Directory Structure

在项目根目录下新建 `prototype/` 目录输出所有静态文件：

```
c:/Users/wenkali/Desktop/财务中台/prototype/
├── index.html                    # [NEW] 工作台主页
├── application.html              # [NEW] 费用申请单列表
├── application-detail.html       # [NEW] 费用申请单详情
├── payment.html                  # [NEW] 费用付款单列表
├── payment-detail.html           # [NEW] 费用付款单详情
├── reimbursement.html            # [NEW] 费用报销单列表
├── reimbursement-detail.html     # [NEW] 费用报销单详情
├── basic-data.html               # [NEW] 基础资料管理
├── css/
│   └── styles.css                # [NEW] 全局样式/CSS变量/组件样式/动画
└── js/
    ├── mock-data.js              # [NEW] 完整Mock数据（从lib/mock-data.ts移植）
    ├── app.js                    # [NEW] 公共工具函数/格式化/状态徽章渲染
    ├── router.js                 # [NEW] 侧边栏+面包屑导航渲染
    ├── components.js             # [NEW] 公共组件模板（Sidebar/TopBar/Table/Pagination/Dialog等）
    ├── workbench.js              # [NEW] 工作台逻辑
    ├── application-list.js       # [NEW] 申请单列表逻辑
    ├── application-detail.js     # [NEW] 申请单详情逻辑
    ├── payment-list.js           # [NEW] 付款单列表逻辑
    ├── payment-detail.js         # [NEW] 付款单详情逻辑
    ├── reimbursement-list.js     # [NEW] 报销单列表逻辑
    ├── reimbursement-detail.js   # [NEW] 报销单详情逻辑
    └── basic-data.js             # [NEW] 基础资料逻辑
```

### 性能与兼容性

- 所有资源 CDN 加载，无本地构建依赖
- 使用 CSS `@layer` 和 `contain` 优化重绘性能
- 表格虚拟滚动非必需（Mock 数据量 <100 条），但需注意大表格横向滚动体验
- 兼容现代浏览器（Chrome/Firefox/Safari/Edge 最新两个版本）

### Blast Radius Control

- 仅新增 `prototype/` 目录，不修改原有 Next.js 项目任何文件
- 静态原型作为独立交付物，不影响现有开发流程

## 设计风格

采用企业级财务管理系统专业设计风格，整体视觉语言对标原项目 shadcn/ui 组件体系。深色导航侧边栏配合浅灰内容区域形成清晰的视觉层次；使用蓝色系作为主色调传达专业可信赖感；卡片式布局搭配精细的边框阴影营造层次感；状态徽章采用语义化配色（绿色=成功/已完成、红色=驳回/失败、黄色=警告/处理中、灰色=关闭）；表格采用斑马纹 + 悬浮高亮提升数据浏览效率。

## 页面规划（共6个核心页面）

### 页面1：工作台首页 (index.html)

- **顶部标题区**：页面标题"工作台"
- **统计卡片区**：4列响应式网格，每张卡片含图标色块 + 指标名称 + 大号数值（待我审批数、今日已审批数、付款执行中数、待付款总额）
- **待办列表区**：卡片容器，含表头（标题+数量Badge+"查看全部"链接）+ 数据表格（付款单号/单据类型/往来方/公司简称/不含税金额/付款金额/费用项目/状态/操作），空状态提示

### 页面2：费用申请单列表 (application.html)

- **页面标题区**：标题"费用申请单"
- **工具栏区**：搜索框 + 状态下拉选择 + 列设置按钮 + 高级筛选按钮 + 结果计数标签
- **数据表格区**：支持动态列显隐 + 主表-明细行rowSpan合并 + 状态/计提状态徽章 + 操作按钮组（查看/提交计提/下推金蝶），点击行跳转详情
- **分页区**：总条数 + 每页条数选择 + 页码翻页

### 页面3：费用申请单详情 (application-detail.html)

- **头部信息区**：返回按钮 + 单号标题 + 创建时间/来源副标题 + 状态徽章组 + 操作按钮组
- **下推失败告警提示**：条件渲染的错误提示横幅
- **统计摘要卡片**：4列网格（费用金额/不含税金额/计提金额/付款金额）
- **Tab页签区**：单据主信息 | 明细 | 操作日志 | 计提计划 | 计提凭证 | 差异调整
- **各Tab内容**：
- 单据主信息：4列字段网格（20+字段项）
- 明细表：含税额/付款金额合计标签
- 操作日志：时间线形式
- 计提计划：期间/金额/状态列表 + 提交计提按钮
- 计提凭证：凭证列表（操作类型/金额/下推状态/凭证号/冲销状态）

### 页面4：费用付款单列表 (payment.html)

- 结构同申请单列表，字段适配付款单数据模型（付款单号/单据类型/状态/需求人/往来方/收款方/付款金额等）

### 页面5：费用付款单详情 (payment-detail.html)

- **头部信息区**：付款单号标题 + 徽章组（类型/状态/下推状态）+ 操作按钮
- **统计摘要**：付款金额/不含税金额/付款日期/收款方 4列卡片
- **单据主信息**：字段网格（付款单号到付款账号共20+字段）
- **明细表格**：14列明细数据 + 税额/付款金额合计
- **审批日志表格**：审批人/角色/时间/操作/备注

### 页面6：基础资料 (basic-data.html)

- **左分类树面板**（宽256px固定）：主数据分组（组织架构/人员信息/供应商档案/客户档案/商品数据）+ 辅助资料分组（产品核算分类/银行账号/法人主体/费用项目等14项），选中高亮
- **右内容区**：标题 + 新建按钮 + 搜索框 + 数据表格（编码/名称/启用状态点选/操作按钮）+ 记录计数
- **详情抽屉**：右侧滑入，展示选中记录详细字段
- **新建弹窗**：居中对话框，编码/名称/费用名称输入 + 校验提示

## Agent Extensions

### SubAgent

- **code-explorer**
- Purpose: 在实现过程中深度探索原项目中各组件的具体代码细节，确保静态HTML版本的UI还原度和交互完整性
- Expected outcome: 准确提取每个页面/组件的完整 JSX 结构、样式类名、交互逻辑，为HTML转换提供精确参照

### Skill

- **无适用Skill** - 本任务不涉及多媒体生成、文档处理等Skill场景