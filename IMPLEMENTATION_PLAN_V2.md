# Glass Studio & Agentic MCP Platform 技术架构与实施计划

> 文档版本：2.0.0  
> 文档状态：Draft — 待批准实施  
> 基线日期：2026-08-02  
> 项目目录：`D:\ui`  
> 上游需求：[`PRODUCT_REQUIREMENTS.md`](./PRODUCT_REQUIREMENTS.md)  
> 历史方案：[`MCP_ARCHITECTURE_PLAN.md`](./MCP_ARCHITECTURE_PLAN.md)（已被本计划替代）

---

## 1. 实施结论

本项目不采用“先做代码导出，再把 MCP 套在现有三个大文件外面”的方式实施。正确顺序是：

1. 固化现有原型基线；
2. 建立 Contracts、Token Engine 和 Component IR；
3. 渐进抽离组件并证明行为等价；
4. 让 Studio 与 Renderer 共用核心包；
5. 最后把 MCP 实现为核心能力之上的薄适配层；
6. 在真实项目中以可回滚方式验证迁移。

### 预计投入

按本文各阶段工程日相加，并预留评审与修复缓冲：

- **单人全职：MVP 约 8–11 周，满足生产门禁约 10–14 周；**
- **最小团队并行（1 名 Lead + 兼职设计系统/QA）：MVP 约 6–8 个日历周，生产化约 8–11 个日历周；**
- SwiftUI、远程 MCP、多用户协作和插件生态不计入 MVP。

原方案的 8 天只适合完成概念性 Demo，不足以交付生产级平台。

---

## 2. 现状基线与优化映射

### 2.1 当前基线

| 项目 | 当前值 |
|---|---|
| 页面 | 单页 `index.html`，846 行 |
| 样式 | 单文件 `styles.css`，2,334 行 |
| 脚本 | 单文件 `main.js`，1,249 行 |
| 主卡片 | 12 个 |
| CSS Variables | 约 31 个声明 |
| 硬编码颜色/颜色函数 | 约 309 处 |
| Media Queries | 0 |
| 自动测试 | 0 |
| 构建/依赖管理 | 无 |
| MCP 实现 | 无 |

### 2.2 现状问题到目标工作流的映射

| 当前问题 | 优化措施 | 所属阶段 |
|---|---|---|
| 三个大文件高度耦合 | Monorepo、TypeScript、核心包、渐进组件化 | Phase 0–3 |
| DOM 与交互强耦合 | 行为清单、状态模型、Adapter、组件级测试 | Phase 0–3 |
| Token 不完整 | DTCG Schema、Alias、Mode、Snapshot | Phase 1 |
| 调节器不可持久化 | Draft、Undo/Redo、Studio API、原子保存 | Phase 3 |
| 无响应式 | 视口矩阵、布局 Token、容器/媒体查询 | Phase 3 |
| 无键盘/ARIA/降级 | 语义组件、A11y Token、Reduced Motion/Transparency | Phase 2–3 |
| 只有 CSS 复制 | Canonical IR + Target Renderer | Phase 4 |
| 无 MCP | SDK v2 stdio 薄适配层 | Phase 5 |
| “自动换肤”不可控 | Audit/Plan/Approval/Apply/Verify/Rollback | Phase 6 |
| 无质量证明 | Unit/Golden/E2E/Visual/A11y/Perf/Security CI | 全阶段 |

### 2.3 必须保留的现有能力

- 四种背景预设与 Light/Dark；
- 12 个卡片的可见信息和关键交互；
- 卡片拖拽、缩放、层级和物理效果；
- Tint、Blur、Saturate、Opacity、Specular 调节；
- 视差、光泽、倾斜开关；
- 代码预览和复制；
- Finder、Terminal、Safari、Music、Settings 等模拟交互。

任何重构导致上述能力丢失，都必须在变更说明中被明确批准，不能被视为“正常重构差异”。

---

## 3. 目标架构

```mermaid
flowchart LR
    User["Human User"] --> Studio["Studio Web App"]
    Agent["MCP Host / Coding Agent"] <--> MCP["MCP Server v2 — stdio"]

    Studio <--> API["Local Studio API — loopback only"]
    API --> Snapshots["Versioned Design Snapshots"]

    Studio --> Core["Shared Core Packages"]
    MCP --> Core
    API --> Core

    subgraph Core["Shared Core Packages"]
        Contracts["Contracts & Schemas"]
        Tokens["Token Engine"]
        Registry["Component Registry & Canonical IR"]
        Generators["Platform Renderers"]
        Migration["Migration Analyzer"]
    end

    Snapshots --> Tokens
    Registry --> Generators
    Tokens --> Generators
    Migration --> Generators

    Agent -->|"User-authorized file operations"| Target["Target Codebase"]
    MCP -.->|"No direct target write by default"| Target
```

### 3.1 信任边界

1. Studio Web 不直接获得任意文件系统权限。
2. Studio API 只写配置的 Snapshot/工作区数据目录。
3. MCP Server 只读 Snapshot、Manifest 和规范，并在内存中生成结果。
4. Host Agent 是否读取或修改目标项目，由宿主权限系统和用户授权决定。
5. 目标项目源码、网页内容和 MCP 参数全部按不可信输入处理。

### 3.2 状态边界

- **Draft State**：仅供当前 Studio 会话预览，可保存在浏览器本地，不对 MCP 承诺稳定。
- **Saved Snapshot**：经 Schema 校验、原子保存、带版本和 Hash，可被 MCP 读取。
- **Published Component Version**：通过全部 Golden/A11y/Compatibility Gate，才能供 Renderer 和 MCP 默认使用。

这三个状态不可混用。

---

## 4. 推荐目录结构

```text
D:\ui
├─ apps/
│  ├─ studio-web/              # Studio UI
│  ├─ studio-api/              # Loopback API、Snapshot 持久化
│  └─ mcp-server/              # MCP v2 stdio adapter
├─ packages/
│  ├─ contracts/               # JSON Schema、Zod/Standard Schema、共享 Type
│  ├─ token-engine/            # DTCG parse/validate/resolve/hash/compile
│  ├─ component-registry/      # Manifest、Canonical IR、版本和查询
│  ├─ renderer-html/           # HTML + CSS Renderer
│  ├─ renderer-react/          # React + CSS Modules Renderer
│  ├─ migration-engine/        # Analyze、Map、Plan、Validate
│  └─ shared-utils/            # 无平台副作用的公共工具
├─ data/
│  ├─ snapshots/               # 已保存 Design Snapshot
│  ├─ components/              # Component Manifest
│  └─ guidelines/              # 带来源和版本的规范摘要
├─ fixtures/
│  ├─ vanilla-app/
│  ├─ react-app/
│  └─ malformed-inputs/
├─ tests/
│  ├─ golden/
│  ├─ visual/
│  ├─ accessibility/
│  ├─ mcp-contract/
│  └─ migration/
├─ legacy/
│  └─ prototype/               # 当前原型的冻结副本；Phase 0 后创建
├─ docs/
│  ├─ adr/
│  ├─ compatibility/
│  └─ release/
├─ package.json
├─ workspace config
├─ lockfile
├─ PRODUCT_REQUIREMENTS.md
└─ IMPLEMENTATION_PLAN_V2.md
```

### 4.1 渐进迁移原则

Phase 0 不立即移动根目录三个现有文件。先建立测试和 Snapshot，再逐步把纯逻辑抽入 `packages`。只有新 Studio 达到视觉和行为基线后，才将旧文件移动到 `legacy/prototype`。

---

## 5. 核心架构决策（ADR 摘要）

### ADR-001：采用 Monorepo

**决定：**Studio、API、MCP 和核心包放在同一工作区，使用单一锁文件。

**原因：**共享 Schema、Token 和 Renderer，防止 Web 与 MCP 发生版本漂移。

### ADR-002：DTCG 2025.10 为 Token 交换格式

**决定：**标准 Token 使用 DTCG 2025.10；自定义光学参数放在命名空间化 `$extensions`。

**限制：**不能把所有 CSS 声明都机械提升为 Token；只有跨组件、跨主题或具有语义的值进入全局 Token。

### ADR-003：Canonical IR 代替跨语言 AST 直译

**决定：**组件契约和状态先进入平台无关 IR，再由独立 Renderer 输出。

**原因：**HTML、React、Vue、SwiftUI 的事件、状态、样式和无障碍模型不同。

### ADR-004：已保存 Snapshot 是唯一稳定真相

**决定：**浏览器 Draft 不是 MCP Resource。保存时产生不可变内容 Hash。

### ADR-005：MCP 是薄适配层

**决定：**MCP Handler 只做 Schema、权限、限额、错误映射和调用核心包；不在 Handler 内复制生成逻辑。

### ADR-006：MCP 默认不写目标项目

**决定：**所有 MVP Tool 都是只读或纯生成。补丁应用由 Host Agent 完成。

### ADR-007：Strangler Pattern 重构现有原型

**决定：**先抽纯函数和状态，再抽组件；每一步保持 Golden 和 E2E 可比。

### ADR-008：无障碍和性能是发布门禁

**决定：**Reduced Motion/Transparency、键盘和视觉回归从第一个组件开始实施，不留到最后统一修复。

---

## 6. 核心模块设计

### 6.1 contracts

负责：

- DesignSnapshot Schema；
- ComponentManifest Schema；
- Canonical IR Schema；
- GenerationRequest/Result Schema；
- MigrationAnalysis/Plan/Validation Schema；
- MCP Tool 输入输出 Schema；
- 稳定错误码和版本常量。

要求：

- TypeScript strict；
- Schema 是运行时验证和类型推导的共同来源；
- 公开对象默认拒绝未知字段，明确需要扩展的对象除外；
- 所有判别联合都有稳定 discriminator；
- Schema 变更遵循语义化版本。

### 6.2 token-engine

负责：

- 解析 DTCG JSON；
- `$type` 和 `$value` 校验；
- Alias 解析、循环检测；
- Mode 合并；
- Dimension、Color、Shadow、Duration 等类型规范化；
- 自定义 Glass Extension 校验；
- Snapshot Hash；
- 编译 CSS Variables 和平台 Token。

禁止：

- 依赖 DOM；
- 在解析过程中静默修复错误；
- 使用本地时间或随机值影响确定性输出。

### 6.3 component-registry

负责：

- 注册、查询和版本选择；
- Manifest 兼容性；
- Canonical IR；
- Layer Role 与 Liquid Glass 使用规则；
- 组件变体和状态；
- Renderer Capability 匹配；
- 弃用和升级路径。

每个组件目录建议包含：

```text
control-center/
├─ manifest.json
├─ ir.json
├─ behavior.md
├─ examples.json
└─ test-cases.json
```

### 6.4 renderer-html

输出：

- 语义 HTML；
- Scoped 或命名空间化 CSS；
- 必需的最小 JavaScript；
- Token CSS；
- 集成说明和兼容性 Warning。

### 6.5 renderer-react

输出：

- TypeScript React Component；
- CSS Module；
- Props Type；
- 可选 Hook；
- 示例用法；
- 测试样例；
- 依赖和最低兼容范围。

不得把现有 `main.js` 整段包装进 `useEffect`。必须将状态、事件和物理引擎拆为可测试模块。

### 6.6 migration-engine

MVP 分为四层：

1. **Metadata Audit**：框架、版本、文件类型、依赖和测试命令；
2. **Source Analysis**：组件候选、DOM 结构、事件、状态、样式依赖；
3. **Mapping**：目标组件、置信度、风险和人工决策点；
4. **Plan/Validate**：Patch 建议、验证步骤和迁移后契约检查。

MVP 不承诺从不完整源码恢复完整业务语义。遇到闭包状态、动态 class、运行时注入、复杂表单或未知框架时必须降低置信度并要求人工处理。

### 6.7 studio-api

本地 API 的职责仅限：

- Snapshot 列表、读取、创建和版本化；
- Snapshot 校验与原子写入；
- Component Catalog 查询；
- 调用 Renderer；
- 健康检查和版本信息。

安全要求：

- 绑定 `127.0.0.1`/`::1`；
- Host/Origin Allowlist；
- 启动时生成随机会话令牌；
- 请求大小限制；
- 路径规范化和根目录检查；
- 原子写入采用临时文件 + rename；
- 不提供任意路径读取或 Shell API。

### 6.8 studio-web

状态分层：

- Server State：Snapshot、Catalog、Manifest；
- Draft State：当前编辑 Token；
- UI State：选中组件、视口、面板和过滤；
- Ephemeral Physics State：鼠标位置、速度、弹簧进度，不持久化到 Token。

现有物理效果必须从全局事件处理器迁移为：

- 单一 Pointer Input Controller；
- 可取消的 `requestAnimationFrame` 调度器；
- Intersection/Visibility Gate；
- Reduced Motion Gate；
- 组件实例订阅，而非每个卡片注册大量全局监听器。

---

## 7. Token 迁移计划

### 7.1 分类步骤

1. 提取当前 `:root` 和 Light Mode 变量；
2. 收集硬编码颜色、阴影、半径、间距、时长和 easing；
3. 按 Primitive、Semantic、Component 三层分类；
4. 合并等价值，但不以“值相同”作为唯一语义依据；
5. 建立 Dark/Light/Accessibility Modes；
6. 为 Glass Optical 参数建立扩展 Schema；
7. 编译回 CSS 并与旧页面做视觉比较；
8. 分组件移除硬编码值。

### 7.2 命名示例

```text
color.palette.blue.600
color.content.primary
color.surface.glass.regular
opacity.glass.background
dimension.radius.squircle.lg
shadow.glass.elevated
motion.spring.press
component.controlCenter.surface
```

### 7.3 不进入全局 Token 的内容

- 只出现一次且没有语义复用价值的演示尺寸；
- 组件内部几何计算常量；
- 临时调试颜色；
- Pointer 坐标和物理运行时状态；
- 与业务示例文本相关的值。

---

## 8. 组件抽离顺序

按风险从低到高推进：

| 顺序 | 组件类型 | 原因 |
|---:|---|---|
| 1 | 静态 Glass Card Shell、Header、Button、Badge | 建立基础语义和 Token |
| 2 | Toggle、Segment、Radio Pill、Stepper | 状态有限，适合建立行为契约 |
| 3 | Tree、Settings、Collapse | 有层级与键盘导航 |
| 4 | Music、Safari、Finder、Terminal | 有组合状态和复杂内容 |
| 5 | Draggable/Resizable Card | 涉及全局 Pointer、边界和性能 |
| 6 | Parallax/Specular/Physics | 高性能和无障碍风险，最后挂接 |

每个组件完成条件：

- Manifest + IR；
- Token Binding；
- Unit Test；
- Keyboard/A11y Test；
- Light/Dark/Accessibility Visual Snapshot；
- HTML Renderer Golden；
- Legacy 行为对照通过。

---

## 9. Renderer 设计

### 9.1 Pipeline

```text
GenerationRequest
  → Schema Validation
  → Resolve Snapshot
  → Resolve Component Version
  → Capability Check
  → Normalize Canonical IR
  → Platform Renderer
  → Format
  → Static Validation
  → File Hashes
  → GenerationResult
```

### 9.2 Capability Check

Renderer 必须在生成前判断：

- Framework/Styling 组合是否有效；
- 目标版本是否支持所需特性；
- 组件需要的事件、动画和语义是否可表达；
- 是否需要额外依赖；
- 是否需要降级。

### 9.3 输出安全

- 文件路径必须为相对路径；
- 拒绝 `..`、绝对路径和空文件名；
- 不在代码中注入用户未授权的远程脚本；
- 模板插值进行上下文转义；
- 输出不包含秘密或本机路径；
- GenerationResult 不自动写磁盘。

---

## 10. MCP v2 实施规范

### 10.1 SDK 与协议

- Server 包：`@modelcontextprotocol/server` v2；
- 公共 Schema：根据官方 v2 包结构从公开包导入，不引用 internal package；
- Zod/Standard Schema 使用官方支持版本；
- Primary Protocol：`2026-07-28`；
- Legacy Compatibility：按已验证客户端选择性支持 `2025-11-25`；
- Runtime：满足 SDK v2 最低 Node.js 要求，CI 至少测试最低版本和当前选定 LTS；
- Transport：MVP 仅 stdio。

### 10.2 Server 结构

```text
apps/mcp-server/src/
├─ index.ts                 # process lifecycle, stdio connect
├─ server.ts                # server registration
├─ context.ts               # immutable runtime config
├─ resources/
│  ├─ catalog.ts
│  ├─ tokens.ts
│  ├─ components.ts
│  └─ guidelines.ts
├─ tools/
│  ├─ list-components.ts
│  ├─ render-component.ts
│  ├─ render-design-system.ts
│  ├─ analyze-ui.ts
│  ├─ generate-migration-plan.ts
│  └─ validate-migration.ts
├─ prompts/
├─ errors.ts
└─ limits.ts
```

### 10.3 Resource 规则

- URI 版本稳定；
- 返回 MIME Type、Size、Last Modified；
- Catalog 支持分页或有界列表；
- Snapshot ID 不存在时返回明确 Not Found；
- 不根据隐藏连接状态返回不同内容；
- 已保存 Snapshot 更新后，按目标协议支持的缓存/更新机制正确处理；
- Guidelines 记录来源 URL、整理日期和适用平台。

### 10.4 Tool 规则

- 注册时提供 Description、Input Schema、Output Schema 和 annotations；
- 成功结果返回 `structuredContent`，并按兼容要求提供文本序列化；
- 业务错误返回 Tool 可见的 `isError` 结果；
- 协议级错误仅用于不存在的 Tool、无效协议等异常；
- 同一错误 Code 在不同 Handler 中语义一致；
- 长任务支持取消/超时；
- 任何日志使用 stderr 或协议支持的安全日志方式；
- 禁止 `console.log` 污染 stdio stdout。

### 10.5 Tool 契约摘要

#### `render_component`

输入使用判别联合：

```ts
type RenderTarget =
  | { framework: "html"; styling: "css" }
  | { framework: "react"; styling: "css-modules" }
  | { framework: "react"; styling: "tailwind" }
  | { framework: "vue"; styling: "css" }
  | { framework: "swiftui"; styling: "native" };
```

MVP Schema 只开放已经完成 Gate 的前两项。

#### `analyze_ui`

输入包含：

- 逻辑文件名；
- 语言；
- 框架元数据；
- 源码；
- 可选依赖摘要；
- 分析目标。

输出包含组件候选、证据、置信度、风险、未知项和下一步，不返回“保证安全”的结论。

#### `generate_migration_plan`

输出 Patch Set 仅为建议：

- `changes[]`；
- `preconditions[]`；
- `commandsToVerify[]`；
- `manualDecisions[]`；
- `rollback[]`；
- `warnings[]`。

### 10.6 MCP 测试

- 官方 Inspector 手工/自动冒烟；
- Resources、Prompts、Tools 列表；
- 正常输入、缺失字段、无效联合、超大输入；
- 工具异常后进程继续；
- stdout 零污染；
- 取消和超时；
- Primary 与 Legacy 目标客户端兼容；
- Windows 路径、空格、中文和 UTF-8；
- 冷启动和多次调用资源占用。

---

## 11. Studio 本地 API 契约

建议端点：

| Method | Path | 用途 |
|---|---|---|
| GET | `/api/health` | 版本、Schema、服务状态 |
| GET | `/api/snapshots` | 有界列出 Snapshot |
| GET | `/api/snapshots/:id` | 读取指定 Snapshot |
| POST | `/api/snapshots` | 校验并创建新版本 |
| GET | `/api/components` | 查询 Catalog |
| GET | `/api/components/:id/:version` | 读取 Manifest |
| POST | `/api/render` | 调用受控 Renderer |

不提供：

- `/api/read-file?path=...`；
- `/api/write-file?path=...`；
- `/api/exec`；
- 任意代理或 URL Fetch。

---

## 12. 安全迁移执行协议

### 12.1 状态机

```mermaid
stateDiagram-v2
    [*] --> Audited
    Audited --> Planned
    Planned --> AwaitingApproval
    AwaitingApproval --> Applied: "User approves"
    AwaitingApproval --> Cancelled: "User rejects"
    Applied --> Verified: "All required gates pass"
    Applied --> Failed: "A required gate fails"
    Failed --> RolledBack
    Verified --> Reported
    RolledBack --> Reported
    Cancelled --> [*]
    Reported --> [*]
```

### 12.2 Apply 前置条件

- 目标目录明确；
- 当前变更状态已记录；
- 用户变更不会被覆盖；
- 有可恢复分支/工作树/备份；
- 修改文件清单已批准；
- 测试命令已识别；
- 依赖安装和网络需求已披露。

### 12.3 自动停止条件

- 计划外文件发生变化；
- Schema 或生成器版本不一致；
- 构建/类型检查失败且无法归因；
- 行为测试或视觉差异超过阈值；
- 发现密钥、生成文件或工作区外路径；
- 需要扩大权限或引入未批准依赖；
- 组件映射置信度低于设定阈值。

---

## 13. 分阶段实施计划

### Phase 0：基线、工程骨架与决策冻结

**预计：2–3 个工程日**

#### 输入

- 当前 `index.html`、`styles.css`、`main.js`；
- PRD 和本实施计划。

#### 任务

1. 初始化 Git（如当前目录尚未纳入版本控制）并记录 Baseline Commit；
2. 创建 Workspace、锁文件、TypeScript、Lint、Format、Unit 和 E2E 骨架；
3. 建立浏览器运行方式和 CI 可重复启动命令；
4. 捕获 3 个视口 × Light/Dark 的截图基线；
5. 编写 12 个卡片和关键交互清单；
6. 为当前页面补最小 smoke test，不重构功能；
7. 固化浏览器、Node、MCP Client 和目标框架兼容矩阵；
8. 创建 ADR-001 至 ADR-008。

#### 交付物

- 可重复构建和测试的工程骨架；
- Baseline Screenshots；
- Legacy Behavior Checklist；
- CI 第一版；
- ADR；
- 依赖和许可证清单。

#### 退出条件

- 当前页面可由统一命令启动；
- Smoke Test 可在 CI 运行；
- 视觉基线可重复生成；
- 未修改现有核心行为。

#### 回滚点

- Baseline Commit。

---

### Phase 1：Contracts 与 Design Token Engine

**预计：4–6 个工程日**

#### 任务

1. 建立 `contracts` 和 `token-engine`；
2. 定义 DesignSnapshot 和 DTCG 扩展 Schema；
3. 实现 Alias、Cycle、Mode、Hash、Error Path；
4. 将当前 CSS Variables 迁移为第一版 Snapshot；
5. 对硬编码样式分类，建立迁移清单；
6. 实现 Snapshot → CSS Variables 编译；
7. 将编译结果接回 Legacy 页面做视觉对照；
8. 建立 Token Unit/Golden Tests。

#### 交付物

- `design-snapshot.schema.json`；
- `default-dark`、`default-light` Snapshot；
- Token Engine；
- CSS Compiler；
- 硬编码样式迁移报告。

#### 退出条件

- 无效 Token 被拒绝并报告精确路径；
- Alias Cycle 测试通过；
- 同 Snapshot 输出 Hash 稳定；
- Legacy 主要视图视觉差异在批准阈值内；
- 核心 Token 测试覆盖率 ≥ 90%。

---

### Phase 2：Component Registry 与基础组件

**预计：6–8 个工程日**

#### 任务

1. 定义 ComponentManifest 和 Canonical IR；
2. 建立 Layer Role、Platform Capability 和 A11y Contract；
3. 抽离 Card Shell、Button、Badge、Toggle、Segment、Radio、Stepper；
4. 建立组件 Token Binding；
5. 补 Keyboard、Focus、Disabled、Reduced Motion；
6. 创建 HTML Renderer 的基础节点；
7. 建立每个组件 Unit、A11y 和 Visual Test。

#### 交付物

- Component Registry；
- 7 个基础组件 Manifest/IR；
- HTML Renderer 基础；
- Story/Preview Harness。

#### 退出条件

- 基础组件全部满足组件完成条件；
- 键盘操作通过；
- 不使用全局 ID 维持组件内部状态；
- Liquid Glass Layer Role 规则可自动验证。

---

### Phase 3：12 个复合组件与 Studio

**预计：8–12 个工程日**

#### 任务

1. 按风险顺序迁移 Tree、Settings、Collapse、Music、Safari、Finder、Terminal；
2. 重构 Drag/Resize/Physics Controller；
3. 完成全部 12 个组件 Manifest/IR；
4. 建立 Studio Draft State、Undo/Redo 和 Preview；
5. 建立 Local Studio API；
6. 实现 Snapshot 保存、导入、导出和恢复；
7. 添加响应式视口和可访问性模式；
8. 达到 Legacy 行为和视觉基线。

#### 交付物

- 可用 Studio；
- 全部组件 Registry；
- 原子 Snapshot 持久化；
- 新版 Pointer/Physics Engine；
- 响应式和 A11y 模式。

#### 退出条件

- 12 个组件关键行为回归通过；
- Draft 与 Saved Snapshot 边界清晰；
- Studio 刷新后可恢复已保存版本；
- 三个目标视口可用；
- Reduced Motion/Transparency 路径通过；
- 不再依赖 CDN 才能完成核心功能，或已有明确离线降级。

---

### Phase 4：MVP Renderers 与 Export Center

**预计：6–9 个工程日**

#### 任务

1. 完成 HTML/CSS Renderer；
2. 完成 React/TypeScript + CSS Modules Renderer；
3. 输出文件集、依赖、集成说明和 Warning；
4. 建立格式化和静态校验；
5. 为 12 组件建立两个目标的 Golden Tests；
6. 在 Vanilla/React Fixture 中执行 Build Test；
7. Studio 增加目标选择、文件浏览、复制和下载。

#### 交付物

- 两个 MVP Renderer；
- Export Center；
- 24 组以上 Golden Outputs；
- Fixture Build Reports。

#### 退出条件

- 同请求结果 Hash 稳定；
- 所有 Golden Tests 通过；
- 所有 Fixture Build 通过；
- 输出包含 A11y 和 Compatibility 信息；
- 无效 Target 组合在 Schema 层被拒绝。

---

### Phase 5：MCP Server v2

**预计：4–6 个工程日**

#### 任务

1. 创建 `apps/mcp-server`；
2. 注册 Resources、Tools 和可选 Prompts；
3. 接入 contracts、token-engine、registry、renderers；
4. 实现限额、错误、结构化输出、日志和取消；
5. 建立 Primary/Legacy 兼容测试；
6. 使用 MCP Inspector 和目标 Host 验证；
7. 编写安装、配置、故障排查和安全说明。

#### 交付物

- 可发布的 stdio MCP Server；
- Inspector 测试报告；
- Host 配置示例；
- 协议兼容矩阵；
- 安全与日志文档。

#### 退出条件

- 全部 P0 Resources/Tools 可列出和调用；
- Input/Output Schema 完整；
- 超限、无效参数和内部错误行为正确；
- stdout 零污染；
- 进程可从单次 Tool Error 恢复；
- 至少两个目标 Host 验证通过，或明确记录不兼容原因。

---

### Phase 6：迁移引擎与真实项目试点

**预计：6–10 个工程日**

#### 任务

1. 实现 Audit、Analyze、Map、Plan、Validate；
2. 建立 Vanilla 和 React Fixture；
3. 实现低置信度和人工决策点；
4. 编写 Agent Workflow Prompt/Guide；
5. 在独立分支执行两个受控试点；
6. 验证计划外文件保护、测试门禁和回滚；
7. 修正 Generator/Manifest 缺口。

#### 交付物

- Migration Engine MVP；
- 结构化 Migration Plan；
- 两份完整试点报告；
- 风险与不支持场景清单。

#### 退出条件

- 两个试点可成功回滚；
- Agent 未修改计划外文件；
- 构建、测试和行为检查通过；
- 所有未知项显式报告；
- 不再使用“保证无损”等无法证明的描述。

---

### Phase 7：生产加固与发布

**预计：6–10 个工程日**

#### 任务

1. 完整安全测试和依赖审计；
2. 浏览器、视口和 A11y 矩阵；
3. 性能预算和资源泄漏检查；
4. 失败恢复、原子保存和损坏 Snapshot 测试；
5. 安装包、版本、Changelog、迁移指南；
6. 文档、示例、许可证和品牌审查；
7. Release Candidate 与最终 Gate。

#### 交付物

- Release Candidate；
- 安全、性能、A11y、兼容报告；
- 安装与升级文档；
- 正式 Release Notes。

#### 退出条件

- PRD 中 MVP Release Gate 全部完成；
- 没有 Critical/High 安全问题；
- 没有阻断级 A11y 问题；
- 性能预算通过；
- 所有公开版本和 Hash 可追溯。

---

## 14. Beta 与后续阶段

### Beta A：React/Tailwind

- 独立 Renderer；
- Tailwind 版本矩阵；
- 不直接拼接任意 class；
- Theme Extension 与 CSS Variable 两种模式；
- Golden 和 Fixture Build。

### Beta B：Vue

- Vue SFC Renderer；
- Props/Emits/Slots 映射；
- Composition API 示例；
- Vue Fixture。

### Post-MVP：SwiftUI

- Native Renderer；
- `glassEffect`、`GlassEffectContainer` 等平台 API；
- OS Availability；
- Reduce Transparency/Motion；
- 原生状态、布局和 Accessibility；
- 不以 Web DOM/CSS 为生成源。

### Post-MVP：Remote MCP

- Streamable HTTP；
- OAuth/OIDC 和细粒度 Scope；
- 多租户隔离；
- Rate Limit、Audit、Tracing；
- SSRF、DNS Rebinding、Session/Auth Threat Model；
- 独立安全评审。

---

## 15. 测试策略

### 15.1 测试金字塔

| 层级 | 重点 |
|---|---|
| Unit | Schema、Token、IR、Renderer 节点、错误与 Hash |
| Contract | Studio API、MCP Resources/Tools、版本兼容 |
| Integration | Snapshot → Renderer、Registry → Studio、MCP → Core |
| Golden | 组件 × Target 的稳定输出 |
| E2E | Studio 编辑/保存/导出和 Legacy 关键交互 |
| Visual | 视口、主题、状态和无障碍模式 |
| Migration | Fixture 审计、计划、应用、验证和回滚 |

### 15.2 必测错误路径

- Alias Cycle；
- Token 类型/单位错误；
- Snapshot Hash 不匹配；
- 组件/版本不存在；
- 无效 Renderer 组合；
- 输入超限；
- 格式化器失败；
- 原子写入中断；
- MCP Tool 抛错；
- stdout 被意外写入；
- 路径穿越和符号链接逃逸；
- 恶意源码中包含提示注入文本；
- 迁移测试失败后停止和回滚。

### 15.3 CI Pipeline

```text
Install (locked)
  → License & Vulnerability Check
  → Format Check
  → Lint
  → Typecheck
  → Unit
  → Contract
  → Golden
  → Build Fixtures
  → Studio E2E
  → Visual/A11y
  → MCP Inspector Smoke
  → Package
```

PR 可以按变更范围并行执行，但 Main/Release 必须运行完整 Pipeline。

---

## 16. 性能实施计划

### 16.1 当前风险

- 全局 `mousemove`；
- 多组件 Pointer Listener；
- 持续 `requestAnimationFrame`；
- 大量 `backdrop-filter`、Shadow 和 3D Transform；
- 所有卡片同时存在且可能同时渲染；
- 没有 Reduced Motion、Visibility Gate 或 Media Query。

### 16.2 优化措施

- 单一 Pointer 数据源；
- RAF 合并与取消；
- 不可见组件暂停；
- CSS containment；
- 动态效果分级：Full、Reduced、Off；
- 粗指针设备关闭非必要 Tilt；
- 避免每次 Pointer Move 触发布局读取；
- 对生成和 Token 编译使用纯函数缓存；
- 性能数据必须由测试采集，禁止使用演示文案作为证据。

---

## 17. 无障碍实施计划

1. 建立语义组件 Primitive；
2. 所有 Button、Slider、Tab、Tree、Switch 使用对应原生语义；
3. 删除无理由的 `outline: none`，统一 `:focus-visible`；
4. 为 Drag/Resize 提供键盘调整；
5. Toast 使用非抢焦点 live region；
6. Tree 支持方向键、Home/End 和展开状态；
7. Slider 提供 Label、当前值和键盘步进；
8. 增加 `prefers-reduced-motion`；
9. 增加 Reduced Transparency 和 Increased Contrast Mode；
10. 每个组件合入前运行自动和人工检查。

---

## 18. 安全威胁模型摘要

| 威胁 | 控制 |
|---|---|
| 本地 API 被恶意网页调用 | Loopback、Host/Origin Allowlist、随机令牌 |
| 路径穿越 | 规范化、根目录检查、拒绝绝对路径/`..` |
| 符号链接逃逸 | 写前解析 Real Path 并验证根目录 |
| 超大源码耗尽资源 | 字节、文件数、耗时和并发限制 |
| Prompt Injection | 源码视为数据，工具规则不可被输入覆盖 |
| 模板注入 | 上下文转义、受控模板、静态校验 |
| 日志泄露源码/密钥 | 默认不记录正文，字段脱敏 |
| stdio 被日志污染 | stdout 仅协议，日志 stderr，专门测试 |
| MCP 获得过大权限 | 默认无 Shell、无网络、无目标文件写入 |
| 供应链风险 | 锁文件、来源固定、许可证与漏洞扫描 |
| Agent 计划外修改 | 变更清单、分支、Diff Gate、用户确认 |
| 误删或覆盖 | 原子写入、可恢复分支、回滚报告 |

---

## 19. 数据迁移与回滚

### 19.1 CSS → Token

- 保留旧 CSS；
- 新编译 CSS 以单独文件接入；
- 组件逐个切换；
- 每次切换都有视觉 Diff；
- 完成全部迁移前不删除旧声明。

### 19.2 Legacy → Studio

- 新旧应用并存；
- 新 Studio 达到 Gate 后切默认入口；
- Legacy 至少保留一个发布周期；
- 发现重大回归可切回 Legacy 入口。

### 19.3 Snapshot Schema 升级

- 每个 Schema 版本有显式 Migrator；
- 迁移前保存原文件；
- 不支持降级时必须提前阻止覆盖；
- 迁移结果重新计算 Hash。

---

## 20. 主要风险与缓解

| 风险 | 概率 | 影响 | 缓解 |
|---|---:|---:|---|
| 现有 DOM 重构引发隐性行为回归 | 高 | 高 | Phase 0 基线、渐进抽离、E2E |
| Token 化导致视觉偏差 | 高 | 中 | 分组件迁移、Visual Diff、阈值审批 |
| 多框架范围膨胀 | 高 | 高 | MVP 只做两目标，其余独立 Renderer |
| SwiftUI 被当作 CSS 翻译 | 中 | 高 | 明确 Post-MVP Native Renderer |
| MCP SDK/协议兼容变化 | 中 | 高 | v2、锁版本、兼容矩阵、Contract Test |
| Agent 误改业务 | 中 | 高 | MCP 不写文件、Plan/Approval/Test/Rollback |
| 物理效果性能不稳定 | 高 | 中 | 单一调度器、Visibility/Reduced Gate、预算 |
| 无障碍返工 | 高 | 高 | 从基础组件开始作为 Gate |
| 本地 API 安全问题 | 中 | 高 | Loopback + Origin/Token/Path 控制 |
| 工期被“所有框架”拖垮 | 高 | 高 | P0/P1/P2 范围冻结 |

---

## 21. 人员与职责建议

### 最小团队

- 1 名 Lead/Full-stack Tooling Engineer；
- 0.5 名 Design System / UI Engineer；
- 0.25 名 QA/Automation；
- 安全和无障碍按阶段评审。

### 单人模式

单人可完成 MVP，但必须串行推进，不能以压缩测试换取 8 天交付。建议每阶段结束后由用户评审交付物和退出条件。

---

## 22. 里程碑

| Milestone | 对应阶段 | 可见结果 |
|---|---|---|
| M0 Baseline | Phase 0 | 原型可重复运行、截图和测试 |
| M1 Token Foundation | Phase 1 | Snapshot 可校验并编译回 CSS |
| M2 Component Contract | Phase 2 | 基础组件 Manifest/IR/Golden |
| M3 Studio Alpha | Phase 3 | 12 组件、保存、响应式、A11y 模式 |
| M4 Export MVP | Phase 4 | HTML/CSS 与 React/CSS 可运行输出 |
| M5 MCP MVP | Phase 5 | Agent 可读取和生成，Inspector 通过 |
| M6 Migration Pilot | Phase 6 | 两个可回滚真实试点 |
| M7 Production RC | Phase 7 | 全部门禁和发布文档 |

---

## 23. 每阶段汇报模板

```text
阶段：
状态：Completed / Blocked / In Progress

已完成：
- ...

与计划差异：
- ...

验证：
- command/result
- visual/a11y/performance report

尚存风险：
- ...

下一阶段前置条件：
- ...

回滚点：
- commit/tag/snapshot
```

---

## 24. Definition of Done

一个任务只有同时满足以下条件才是 Done：

- 实现符合 PRD 和对应 Schema；
- Unit/Contract/Golden 测试已添加；
- 必要的 E2E、Visual、A11y 已通过；
- 错误路径和输入限制已覆盖；
- 没有计划外文件修改；
- 文档和 Changelog 已更新；
- 不引入未披露依赖或权限；
- 评审意见已处理；
- 回滚方式明确。

“页面看起来正常”或“Agent 成功执行一次”不能作为 Done。

---

## 25. 批准后的首批任务

批准本计划后，只进入 Phase 0，不立即实施 MCP 或多框架生成。

建议首批任务顺序：

1. 建立版本基线和当前页面启动命令；
2. 建立 Package Workspace、TypeScript 和锁文件；
3. 建立 Smoke/E2E/Visual Harness；
4. 固化 12 个组件行为清单；
5. 捕获视口、主题和交互基线；
6. 固化技术版本兼容矩阵；
7. 评审 ADR；
8. 只有 Phase 0 Gate 通过后再开始 Token Engine。

---

## 26. 实施批准条件

建议批准状态：

- `PRODUCT_REQUIREMENTS.md` 产品范围已确认；
- MVP 只包含 HTML/CSS、React/CSS 和 stdio MCP；
- 认可单人约 8–11 周 MVP、10–14 周生产化的量级，或为并行压缩周期配置最小团队；
- 认可 MCP 默认不直接写目标项目；
- 认可 SwiftUI、远程服务和多人协作不阻塞 MVP；
- 认可 Phase 0 先建立基线，不直接重写现有代码。

以上条件确认后，本计划才从 Draft 变为 Approved。

---

## 27. 参考资料

- 产品需求：[`PRODUCT_REQUIREMENTS.md`](./PRODUCT_REQUIREMENTS.md)
- MCP TypeScript SDK v2：<https://ts.sdk.modelcontextprotocol.io/v2/>
- MCP v2 Migration：<https://ts.sdk.modelcontextprotocol.io/v2/migration/upgrade-to-v2>
- MCP Inspector：<https://modelcontextprotocol.io/docs/tools/inspector>
- DTCG 2025.10：<https://www.designtokens.org/tr/2025.10/format/>
- Apple HIG Materials：<https://developer.apple.com/design/human-interface-guidelines/materials>
- Apple Adopting Liquid Glass：<https://developer.apple.com/documentation/TechnologyOverviews/adopting-liquid-glass>
- WCAG 2.2：<https://www.w3.org/TR/WCAG22/>
