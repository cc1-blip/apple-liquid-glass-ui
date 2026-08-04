# Glass Studio & Agentic MCP Platform 产品需求文档（PRD）

> 文档版本：1.0.0  
> 文档状态：Draft — 待评审  
> 基线日期：2026-08-02  
> 项目目录：`D:\ui`  
> 配套实施计划：[`IMPLEMENTATION_PLAN_V2.md`](./IMPLEMENTATION_PLAN_V2.md)  
> 被替代方案：[`MCP_ARCHITECTURE_PLAN.md`](./MCP_ARCHITECTURE_PLAN.md)（保留作历史参考，不再作为实施依据）

---

## 1. 文档目的

本文档定义 Glass Studio & Agentic MCP Platform 的完整产品需求，包括：

- 现有项目能力、问题与成熟度判断；
- 产品目标、用户、场景、边界与优先级；
- Web Studio、设计 Token、组件注册表、代码生成、MCP Server 和安全迁移工作流的功能需求；
- 性能、无障碍、安全、兼容性、可靠性与可维护性要求；
- 版本范围、验收指标、发布门禁和成功标准。

本文档回答“要做什么、为什么做、做到什么程度算完成”。具体技术结构、阶段任务和工期见配套实施计划。

---

## 2. 产品摘要

Glass Studio 是一个本地优先、Human + AI 双入口的 UI 设计系统工具：

1. **面向人类开发者与设计师**：提供可视化组件画布、Token 编辑器、主题预览、组件库和多目标代码导出。
2. **面向 AI 编码 Agent**：通过 MCP Server 暴露版本化的设计 Token、组件契约、平台规范和确定性的代码生成工具。
3. **面向既有项目改造**：输出可审核的迁移计划和补丁建议，由宿主 Agent 在用户授权后应用；MCP Server 默认不直接改写目标代码库。

产品不是“把所有界面自动套一层毛玻璃”，而是根据控件、导航、内容、层级和可访问性语义，选择性地采用 Liquid Glass 风格和相应的非透明降级方案。

---

## 3. 当前状态盘点

### 3.1 当前资产

当前工作区是一个无构建步骤的 Vanilla HTML/CSS/JavaScript 单页视觉原型。

| 文件 | 当前规模 | 主要职责 |
|---|---:|---|
| `index.html` | 846 行 / 约 40 KB | 页面结构、12 个演示卡片、底部参数栏、上下文菜单和 Toast |
| `styles.css` | 2,334 行 / 约 50 KB | 全部视觉样式、玻璃材质、卡片布局和组件状态 |
| `main.js` | 1,249 行 / 约 46 KB | 壁纸绘制、拖拽缩放、视差、光泽、各组件模拟交互和 CSS 复制 |
| `MCP_ARCHITECTURE_PLAN.md` | 旧方案 | 产品愿景和初版 MCP 架构设想 |

当前目录没有：

- `package.json`、依赖锁文件或构建配置；
- TypeScript、模块边界或组件目录；
- 单元测试、端到端测试、视觉回归或无障碍测试；
- CI、发布流程、版本策略或变更日志；
- MCP Server 实现；
- 持久化的 Design Token 文件或组件清单。

### 3.2 已有功能

#### 页面与主题

- Canvas 动态背景；
- Aurora、Sequoia、iOS、Cosmic 四种视觉预设；
- 深色/浅色切换；
- Sapphire、Emerald、Amethyst、Rose 等 Tint；
- 顶部导航、Dynamic Island 风格状态区；
- Toast 和自定义右键菜单。

#### 12 个主要演示卡片

1. 控制中心；
2. 代码预览窗口；
3. 覆盖/层叠逻辑演示；
4. 音乐播放器；
5. Switch、Segment、Radio Pill、Stepper 等控件实验室；
6. macOS 偏好设置；
7. 空间项目树；
8. Finder 模拟器；
9. Safari 标签页模拟器；
10. Terminal 模拟器；
11. App 多层设置；
12. 折叠/弹簧卡片。

#### 交互与材质

- 卡片拖拽、缩放、边缘限制和层级调整；
- 全局鼠标光泽跟随；
- 卡片 3D 倾斜和内部视差；
- 音乐播放、进度条、滑块、开关、分段选择器等模拟交互；
- Finder、Terminal、树形菜单、折叠面板等演示交互；
- Blur、Saturate、背景透明度、Specular Opacity 实时调节；
- 视差、边缘光泽、3D 倾斜开关；
- 根据当前参数生成并复制一段 CSS。

### 3.3 当前优势

- 视觉方向明确，已有足够丰富的交互样本；
- 已存在基础 CSS Variables，可作为 Token 化起点；
- 12 个卡片覆盖了窗口、导航、控件、列表、媒体和层级等多种形态；
- 视觉与交互集中在本地，无后端依赖，便于建立 Golden Baseline；
- 当前原型适合作为迁移前后的视觉和行为参照物。

### 3.4 当前问题

| 领域 | 当前问题 | 影响 |
|---|---|---|
| 工程结构 | HTML、CSS、JS 均为大文件，组件边界不存在 | 维护困难，无法安全导出单个组件 |
| 状态管理 | 视觉状态分散在 DOM class、内联样式和闭包变量中 | 无法序列化、撤销、持久化或被 MCP 稳定读取 |
| Token | 约 31 个 CSS 变量，但仍有约 309 处硬编码颜色/颜色函数 | 主题和多平台输出无法保持一致 |
| DOM 耦合 | JS 大量依赖固定 ID、class 和 DOM 层级 | 组件拆分可能破坏行为 |
| 输入方式 | 交互主要针对鼠标，触屏和键盘路径不完整 | 平板、移动端和无障碍不可用 |
| 响应式 | CSS 中没有媒体查询 | 小屏、缩放和窗口调整缺乏保障 |
| 无障碍 | 缺少 ARIA、语义角色、焦点样式和 Reduced Motion/Transparency 处理 | 不满足生产级要求 |
| 可靠性 | 没有自动化测试，Terminal 中的 PASS/60FPS 文案只是演示 | 无法证明功能或性能 |
| 导出 | 仅生成通用 CSS 片段 | 不具备组件级、多文件和多框架交付能力 |
| 持久化 | 刷新后自定义参数丢失 | Studio 无法形成可复用设计系统 |
| 依赖 | 字体和图标依赖外部 CDN | 离线、隐私、可用性和许可存在风险 |
| MCP | 尚无协议实现、Schema、兼容性或测试 | AI 入口仍停留在概念层 |

### 3.5 当前成熟度结论

当前产品应定义为：

> **功能丰富、视觉完成度较高的交互原型（Prototype），尚不是组件库、设计系统、代码生成器或生产级 MCP 平台。**

后续工作必须以“保留原型行为并逐步抽离”为原则，不能从宣传层面直接把现状定义为生产级。

### 3.6 验证边界

本次盘点完成了源码级静态审查。由于本地 `file://` 页面不能通过当前受控浏览器直接打开，尚未形成正式的浏览器运行态、截图基线和交互回归报告。Phase 0 必须补齐这些基线，未完成前不得重构核心 DOM。

---

## 4. 问题陈述

现有原型具备丰富的视觉效果，但缺少可复用的数据模型、组件契约、工程结构和质量门禁。直接向其中追加 MCP 或跨框架导出，会产生以下问题：

- Web Studio 与 MCP 返回不同版本的样式；
- 导出结果只有“看起来像”，却丢失事件、语义和无障碍行为；
- Agent 在迁移项目时无法区分安全修改和破坏性修改；
- 任何 DOM 调整都可能悄悄破坏现有交互；
- “一键换肤”和“生产级”无法通过测试和指标证明。

产品需要一个版本化、可验证、平台无关的设计模型，并以此同时驱动 Studio 预览、代码生成和 MCP 输出。

---

## 5. 产品目标与非目标

### 5.1 产品目标

| ID | 目标 |
|---|---|
| G-01 | 将现有视觉参数转换为符合 DTCG 2025.10 的版本化 Design Token 系统 |
| G-02 | 将 12 个现有卡片抽离为带属性、插槽、事件、状态和无障碍规则的组件清单 |
| G-03 | 提供可保存、导入、导出、撤销和重置的可视化 Studio |
| G-04 | 从统一 Component IR 确定性生成受支持框架代码 |
| G-05 | 提供 MCP v2 Server，使 Agent 能读取规范、生成组件和迁移计划 |
| G-06 | 建立“审计—计划—确认—应用—验证—回滚”的安全改造流程 |
| G-07 | 达到明确的性能、无障碍、安全、测试和兼容性门禁 |
| G-08 | 保留现有原型视觉和交互，迁移过程中具备可量化的行为等价证明 |

### 5.2 非目标

以下内容不属于 MVP 承诺：

- 替代 Figma、Sketch 或完整的矢量设计工具；
- 任意 HTML/CSS 到任意框架的无损通用翻译；
- 在没有测试、人工确认和回滚条件下自动改写整个代码库；
- 精确复刻 Apple 私有渲染器、系统材质内部实现或未公开算法；
- 保证所有第三方组件和业务框架都可自动迁移；
- 在 MVP 阶段托管多租户远程 MCP 服务；
- 在 MVP 阶段提供完整的可视化页面编排器。

---

## 6. 目标用户

### 6.1 前端开发者

需要快速理解设计 Token、预览组件，并获取符合当前项目技术栈的代码和迁移建议。

### 6.2 UI/UX 设计师

需要可视化调节玻璃、颜色、层级、动效和可访问性降级，保存主题并交付可验证的规范。

### 6.3 设计系统维护者

需要管理 Token、组件版本、平台差异、弃用策略和发布记录。

### 6.4 AI 编码 Agent 使用者

需要让 Agent 获取稳定设计上下文，在明确权限和质量门禁下执行渐进式 UI 现代化。

### 6.5 平台/安全工程师

需要明确 MCP 的文件访问边界、输入限制、日志策略、依赖和审计记录。

---

## 7. 核心用户场景

### UC-01：调整并保存主题

用户修改 Blur、Opacity、Specular、Radius、Tint 和 Motion，实时预览，保存为一个命名 Snapshot；刷新页面后仍可恢复。

### UC-02：查看组件契约

用户选择一个组件，查看其用途、可用变体、Props、Slots、Events、States、Token 依赖、无障碍要求和平台支持情况。

### UC-03：导出组件代码

用户选择目标框架、样式方案和版本，获得文件清单、代码、依赖、安装说明、可用性说明和验证结果。

### UC-04：Agent 获取设计规范

Agent 通过 MCP 读取指定版本的 Token Snapshot、组件 Manifest 和 Liquid Glass 使用原则，而不是依赖隐式记忆。

### UC-05：Agent 生成迁移计划

Agent 提供目标文件片段和项目元数据，MCP 返回结构化的组件识别、风险、建议映射、预期文件变化和验证命令，不直接写文件。

### UC-06：安全应用迁移

宿主 Agent 在用户授权后创建分支或工作树，应用最小补丁，运行格式化、类型检查、测试、视觉和无障碍验证；失败时自动停止并提供回滚方案。

### UC-07：对比版本

维护者查看两个 Snapshot 或组件版本的差异，确认哪些 Token、组件 API 和生成结果发生变化。

---

## 8. 产品原则

1. **语义优先**：Liquid Glass 的使用取决于控件、导航和内容语义，不是全局视觉滤镜。
2. **确定性优先**：同一输入、同一版本必须生成相同输出。
3. **人类在环**：任何对目标代码的实质修改必须可预览、可拒绝和可回滚。
4. **只读优先**：MCP 默认只读取规范和生成结果，不直接拥有任意文件写权限。
5. **渐进迁移**：先建立基线，再逐组件替换；禁止一次性重写全部 DOM。
6. **平台原生**：HTML、React、Vue 和 SwiftUI 使用各自平台的语义与 API，不强行逐字符翻译。
7. **可访问性内建**：Reduced Motion、Reduced Transparency、对比度、键盘和屏幕阅读器不是后补功能。
8. **版本可追溯**：Token、组件、生成器、输出和迁移报告均可定位到版本与 Hash。

---

## 9. 版本范围与优先级

### 9.1 MVP / P0

- 建立工程、测试和视觉基线；
- DTCG Token Schema、解析、校验、别名和 Snapshot；
- 12 个组件的 Manifest 和 Canonical IR；
- Studio 的 Token 编辑、预览、保存、导入导出和撤销；
- HTML/CSS 与 React/CSS 两种确定性输出；
- MCP v2 stdio Server；
- Token、组件、生成和迁移计划相关 Resources/Tools；
- 无障碍、响应式和性能基础门禁；
- 一个 Vanilla 项目和一个 React 项目的安全迁移试点。

### 9.2 Beta / P1

- React/Tailwind、Vue/CSS 生成器；
- 组件版本对比、弃用提示和升级指南；
- 更完整的 AST 辅助分析；
- 三种以上真实项目迁移验证；
- Storybook 或等价组件文档站；
- Design Snapshot 历史和比较界面。

### 9.3 Post-MVP / P2

- 原生 SwiftUI Renderer 与平台可用性降级；
- 可视化页面/组件组合器；
- 可选 Streamable HTTP MCP 部署；
- 团队协作、审批、远程 Snapshot Registry；
- 插件式第三方生成器；
- Figma 或其他设计工具双向集成。

---

## 10. 功能需求

### 10.1 工程与基线

#### FR-BASE-001：原型冻结

- 将当前页面作为 Legacy Golden Reference 保存；
- 记录桌面主视口和至少两个窄视口截图；
- 建立现有 12 个卡片和关键交互清单；
- 重构前生成 DOM、视觉和交互基线。

**验收：**基线资产可由 CI 重复生成，重构 PR 能展示差异。

#### FR-BASE-002：模块化工程

- 使用 TypeScript strict 模式；
- 引入格式化、Lint、测试、构建和依赖锁；
- Studio、核心包、MCP 和测试夹具边界清晰；
- 浏览器无关核心逻辑不得依赖 DOM。

### 10.2 Design Token 系统

#### FR-TOK-001：DTCG 2025.10 兼容

Token 文件必须支持：

- `$type`、`$value`、`$description`；
- Group、Alias 和 Composite Token；
- Alias 循环检测；
- 自定义光学参数通过命名空间化 `$extensions` 表达；
- Schema 和格式版本显式记录。

#### FR-TOK-002：Token 分类

至少包含：

- primitive color、opacity、dimension、duration、cubicBezier；
- semantic surface、content、border、shadow、focus、accent；
- glass blur、saturation、luminosity、specular、tint、radius；
- motion spring、tilt、parallax、hover、press；
- accessibility fallback；
- component-scoped overrides。

#### FR-TOK-003：Snapshot

每个保存版本包含：

- 唯一 ID、名称、语义版本；
- 创建时间、作者可选字段；
- Token Set、Mode 和扩展；
- Schema Version、Generator Compatibility；
- 内容 Hash；
- 变更说明。

未保存编辑只存在于 Studio Draft；MCP 默认只读取已保存 Snapshot。

#### FR-TOK-004：导入导出

- 导入前完成 Schema 校验并展示错误路径；
- 支持 JSON 导入、下载和复制；
- 支持从旧 CSS Variables 创建迁移草稿；
- 未识别字段不得静默丢失。

### 10.3 Studio

#### FR-STUDIO-001：Token Inspector

提供适合 Token 类型的编辑控件：

- Slider + 数值输入；
- Color/Opacity 编辑；
- Radius、Shadow、Duration、Easing 编辑；
- Motion 和 Accessibility 开关；
- 单项恢复默认值。

#### FR-STUDIO-002：编辑体验

- 实时预览；
- Undo/Redo；
- Reset Draft；
- 保存为新 Snapshot；
- 覆盖保存必须二次确认；
- Draft 未保存时离开页面需要提示；
- 键盘操作与清晰焦点状态。

#### FR-STUDIO-003：主题与模式

支持：

- Light、Dark；
- Regular Glass、Clear Glass；
- Reduce Transparency；
- Reduce Motion；
- Increased Contrast；
- 至少四个展示预设。

#### FR-STUDIO-004：组件 Gallery

每个组件展示：

- 名称、ID、版本和状态；
- 功能层/内容层分类；
- 变体和交互状态；
- 平台支持；
- 无障碍说明；
- Token 依赖；
- Preview、Inspect、Export 操作。

#### FR-STUDIO-005：预览画布

- 支持标准桌面、平板、手机视口；
- 支持 Light/Dark 和无障碍模式；
- 支持选择组件状态；
- 允许拖拽仅作为展示功能，不作为组件业务契约；
- 能关闭高成本背景和物理动效。

#### FR-STUDIO-006：状态持久化

- Draft 可保存在浏览器本地；
-正式 Snapshot 经本地 Studio API 原子写入工作区；
- 写入失败不得破坏上一个有效 Snapshot；
- 展示当前保存状态、版本和 Hash。

### 10.4 Component Manifest 与 Canonical IR

#### FR-COMP-001：组件清单

每个组件必须定义：

- `id`、`name`、`version`、`description`；
- `layerRole`：navigation、control、transient、content、container；
- props、slots、events；
- states、variants、default state；
- semantics、keyboard behavior、focus behavior；
- token bindings；
- motion behavior 和 reduced-motion fallback；
- platform support；
- deprecation metadata。

#### FR-COMP-002：行为等价

从现有原型抽离组件时必须保留：

- 可见内容和关键布局；
- 点击、拖拽、滑块、选择和折叠行为；
- Focus、Hover、Pressed、Disabled 状态；
- 现有主题效果；
- 原型中有意保留的演示文案。

#### FR-COMP-003：平台差异

Manifest 描述语义，不存储某个框架的完整源码。平台特有行为通过 Renderer Capability 和 Platform Override 表达。

### 10.5 代码生成

#### FR-GEN-001：确定性输出

生成请求必须指定：

- Snapshot ID/Hash；
- Component ID/Version；
- Target Framework；
- Styling Mode；
- Runtime/Framework Compatibility；
- 变体、Props 和可选功能。

同一请求和生成器版本必须产生相同文件内容和文件顺序。

#### FR-GEN-002：生成结果

返回：

- 文件清单和每个文件内容；
- 入口组件；
- 依赖与版本要求；
- 安装和集成步骤；
- Token Snapshot 与 Generator 版本；
- 无障碍和浏览器兼容说明；
- Warnings、Unsupported Features；
- 内容 Hash；
- 校验结果。

#### FR-GEN-003：目标支持矩阵

| 目标 | MVP | Beta | Post-MVP |
|---|---:|---:|---:|
| HTML + CSS | 是 | 是 | 是 |
| React + CSS Modules | 是 | 是 | 是 |
| React + Tailwind | 否 | 是 | 是 |
| Vue + CSS | 否 | 是 | 是 |
| SwiftUI | 否 | 可试验 | 是 |

无效组合必须在 Schema 层拒绝，例如 SwiftUI + Tailwind。

#### FR-GEN-004：平台原生输出

- React 输出必须保留事件、状态和语义；
- Vue 输出必须使用 Vue 的状态和事件模式；
- SwiftUI 输出必须使用平台 API、可用性保护和原生无障碍语义；
- 任何目标不支持的特性必须显式返回 Warning，不得静默伪实现。

### 10.6 MCP Server

#### FR-MCP-001：技术基线

- 使用 MCP TypeScript SDK v2 的 `@modelcontextprotocol/server`；
- 首选协议版本为 `2026-07-28`；
- 如目标客户端需要，可提供 `2025-11-25` 兼容模式；
- MVP 只提供本地 stdio；
- stdout 只能输出合法 MCP 消息，日志写入 stderr；
- 依赖使用锁文件和明确版本。

#### FR-MCP-002：权限边界

MVP MCP Server 默认：

- 不直接写目标项目文件；
- 不执行 Shell；
- 不访问工作区外文件；
- 不访问网络；
- 只读取配置的 Design Snapshot、组件 Manifest 和受控文档；
- 只生成内存中的结构化结果。

目标项目的读取和补丁应用由宿主 Agent 在自身权限系统下执行。

#### FR-MCP-003：Resources

至少提供：

| URI | 内容 |
|---|---|
| `glass://catalog` | 可用 Snapshot、组件和生成目标摘要 |
| `glass://tokens/{snapshotId}` | 指定版本 Token Snapshot |
| `glass://components/{componentId}/{version}` | 组件 Manifest |
| `glass://guidelines/liquid-glass` | 经许可整理、带来源与版本的设计指导 |
| `glass://compatibility` | 框架、浏览器和平台兼容矩阵 |

Resource 必须提供 MIME Type、大小、版本和最后更新时间。不得把未保存的浏览器内存状态伪装为稳定 Resource。

#### FR-MCP-004：Tools

MVP 工具如下：

| Tool | 性质 | 用途 |
|---|---|---|
| `list_components` | 只读 | 按能力、层级和平台筛选组件 |
| `get_component_manifest` | 只读 | 获取组件契约和兼容信息 |
| `render_component` | 只读/生成 | 生成指定平台文件集 |
| `render_design_system` | 只读/生成 | 生成 Token/CSS/主题文件集 |
| `analyze_ui` | 只读/分析 | 识别源代码中的组件、风险和未知项 |
| `generate_migration_plan` | 只读/生成 | 返回步骤化迁移计划和建议 Patch Set |
| `validate_migration` | 只读/分析 | 比较迁移前后元数据、测试结果和契约 |

不使用含糊的 `inject_design_system` 作为默认工具名，因为 MVP Tool 不直接注入或写文件。

#### FR-MCP-005：Tool Schema

每个 Tool 必须具备：

- JSON Schema 2020-12 兼容输入；
- `outputSchema`；
- `structuredContent`；
- 明确的 Required、Enum、Discriminated Union 和 `additionalProperties` 策略；
- 输入大小、文件数量和超时限制；
- 稳定错误码；
- `readOnlyHint`、`destructiveHint`、`idempotentHint`、`openWorldHint`；
- 版本和 Hash；
- 不包含源代码全文的安全日志。

#### FR-MCP-006：输入限制

- 单个源码片段默认最大 256 KiB；
- 单次分析默认最多 20 个文件摘要；
- 超限时返回可恢复错误和拆分建议；
- 文件路径只作逻辑标识，不据此访问磁盘；
- 输入内容按不可信数据处理，不能覆盖系统指令或工具约束。

#### FR-MCP-007：Prompts

可选提供：

- `audit_ui_project`；
- `modernize_component_safely`；
- `review_generated_component`。

Prompt 是辅助入口，不承担唯一的安全控制或自动编排职责。

### 10.7 安全迁移工作流

#### FR-MIG-001：Audit

迁移前收集：

- 框架、版本、构建工具、样式方案；
- 目标文件和依赖；
- 当前测试命令；
- 组件状态和事件；
- SSR、表单、路由和无障碍约束；
- 风险和未知项。

#### FR-MIG-002：Plan

迁移计划必须包含：

- 目标和非目标；
- 修改文件清单；
- 每个修改的理由；
- 组件映射和置信度；
- 预期行为变化；
- 测试和回滚步骤；
- 需要人工决定的事项。

#### FR-MIG-003：Approval

计划或 Patch Set 未经用户或宿主权限系统批准不得应用。涉及删除、覆盖、依赖升级或工作区外访问时必须单独提示。

#### FR-MIG-004：Apply

- 在独立分支或工作树执行；
- 采用最小、可审查补丁；
- 保留业务状态、事件和数据流；
- 禁止无关格式化和全库机械重写；
- 不修改密钥、环境文件和生成产物，除非明确授权。

#### FR-MIG-005：Verify

按项目能力运行：

- format、lint、typecheck；
- unit、integration、E2E；
- visual regression；
- accessibility；
- build；
- 性能冒烟；
- 关键行为清单。

#### FR-MIG-006：Report 与 Rollback

最终报告必须列出：

- 实际修改；
- 验证结果；
- 尚存风险；
- 未执行测试及原因；
- 回滚方式；
- 使用的 Snapshot、组件和生成器版本。

---

## 11. 数据模型要求

### 11.1 DesignSnapshot

```ts
interface DesignSnapshot {
  id: string;
  name: string;
  version: string;
  schemaVersion: "DTCG-2025.10";
  createdAt: string;
  updatedAt: string;
  modes: Record<string, unknown>;
  tokens: Record<string, unknown>;
  extensions?: Record<string, unknown>;
  compatibility: {
    minGeneratorVersion: string;
  };
  hash: string;
}
```

### 11.2 ComponentManifest

```ts
interface ComponentManifest {
  id: string;
  name: string;
  version: string;
  layerRole: "navigation" | "control" | "transient" | "content" | "container";
  props: unknown[];
  slots: unknown[];
  events: unknown[];
  states: unknown[];
  variants: unknown[];
  tokenBindings: Record<string, string>;
  semantics: Record<string, unknown>;
  motion: Record<string, unknown>;
  platformSupport: Record<string, unknown>;
}
```

### 11.3 GenerationResult

```ts
interface GenerationResult {
  requestId: string;
  component: { id: string; version: string };
  target: string;
  files: Array<{ path: string; language: string; content: string; hash: string }>;
  dependencies: Array<{ name: string; range: string; reason: string }>;
  instructions: string[];
  warnings: string[];
  unsupportedFeatures: string[];
  designSnapshotHash: string;
  generatorVersion: string;
  resultHash: string;
}
```

### 11.4 MigrationPlan

MigrationPlan 必须是结构化数据，至少包含目标、风险、组件映射、Patch 建议、验证命令、回滚步骤和人工决策点。

---

## 12. 非功能需求

### 12.1 无障碍

| ID | 要求 |
|---|---|
| NFR-A11Y-001 | 目标为 WCAG 2.2 AA |
| NFR-A11Y-002 | 所有交互可通过键盘完成，焦点可见且顺序合理 |
| NFR-A11Y-003 | 使用语义 HTML，必要时补充正确 ARIA，不使用 ARIA 替代原生语义 |
| NFR-A11Y-004 | 支持 `prefers-reduced-motion` 并提供无物理动画路径 |
| NFR-A11Y-005 | 提供 Reduce Transparency 和 Increased Contrast 模式 |
| NFR-A11Y-006 | 文本和交互控件对比度达到对应 AA 要求 |
| NFR-A11Y-007 | 拖拽、滑块、分段选择和折叠均有键盘等价操作 |
| NFR-A11Y-008 | Toast 使用适当 live region，不抢夺焦点 |

### 12.2 性能

基准环境在 Phase 0 固化。MVP 最低目标：

- 参数修改到可见更新的 P95 不超过 50ms；
- 常规交互 INP 不超过 200ms；
- 标准桌面场景 5 秒交互中，超过 32ms 的动画帧不高于 1%；
- 隐藏或离屏组件不持续执行高成本动画；
- Reduced Motion 模式关闭非必要持续动画；
- 生成单个组件 P95 不超过 500ms；
- MCP 列表/Manifest 请求 P95 不超过 100ms；
- 默认分析请求在输入限制内 P95 不超过 2s。

### 12.3 可靠性

- Snapshot 写入必须原子化；
- 无效 Token 不得进入已保存版本；
- 同输入同版本生成结果 Hash 一致；
- 任一 Renderer 失败不得影响其他 Renderer；
- 错误必须包含机器可读 Code 和可操作建议；
- MCP 进程发生单次工具错误时不应退出；
- 发布前所有 P0 Golden Tests 通过。

### 12.4 安全与隐私

- Studio API 只绑定 loopback；
- 校验 `Host`、`Origin` 并使用随机会话令牌防止本地服务被网页滥用；
- 所有路径规范化并限制在配置目录；
- 拒绝路径穿越和符号链接逃逸；
- MCP stdio 不开放监听端口；
- 默认无网络访问；
- 日志不得记录完整源码、密钥、Token 或个人信息；
- 外部文档按不可信数据处理；
- 第三方依赖需要锁定、许可证检查和漏洞扫描；
- 默认不收集遥测；如未来增加，必须显式 Opt-in。

### 12.5 兼容性

- Studio 支持当前稳定版 Chrome、Edge、Safari、Firefox 的最近两个主要版本；
- Pointer、Touch、Keyboard 均需验证；
- 视口至少覆盖 1440×900、1024×768、390×844；
- 生成目标使用显式兼容矩阵，不能承诺“所有版本”；
- SwiftUI 输出必须声明最低平台版本和无 `glassEffect` 时的降级策略；
- MCP Server 运行时满足官方 SDK v2 的 Node.js 最低要求，并在 CI 固化测试版本。

### 12.6 可维护性

- TypeScript strict；
- 公共 Schema 与 Type 从单一 contracts 包导出；
- 核心编译器不依赖浏览器或 MCP；
- 组件和 Renderer 均可独立测试；
- 公共 API 使用语义化版本；
- Breaking Change 必须有迁移说明；
- 禁止用大段模板字符串作为唯一代码生成架构；
- 关键架构决策形成 ADR。

### 12.7 可观察性

- 本地结构化日志写 stderr；
- 包含 Request ID、工具名、耗时、输入大小和结果状态；
- 不记录源码正文；
- 提供 Debug 模式但默认关闭；
- Studio 展示保存、生成和验证错误的可操作信息。

---

## 13. Liquid Glass 设计要求

1. 将 Liquid Glass 视为控件和导航的功能层，而不是所有内容的默认背景。
2. 每个组件 Manifest 必须声明 `layerRole`。
3. Content 组件默认使用 Standard Material；只有临时或高价值交互控件才采用 Glass。
4. 支持 Regular 和 Clear 两种语义变体。
5. Clear 仅用于视觉丰富且对比度可控的背景；必要时添加 Dimming Layer。
6. 自定义材质必须具备 Reduce Transparency 和 Increase Contrast 降级。
7. 颜色必须有语义用途，不能仅为“更像 Apple”。
8. SwiftUI、UIKit、AppKit 优先使用平台标准组件和材质 API。

---

## 14. 法务、品牌与内容来源

- “Glass Studio” 是项目代号，不得暗示为 Apple 官方产品；
- 对外名称、Logo 和宣传文案在发布前完成商标审查；
- Apple HIG 只作为有链接和版本信息的参考，不整页复制或冒充官方规范；
- Apple Design Resources、SF Symbols、字体和图标按各自许可使用；
- 当前 Google Fonts 中的字体声明和 Font Awesome CDN 需在生产化前审计；
- 生成代码中的第三方依赖必须列出许可证和归属要求。

---

## 15. 测试与验收矩阵

| 类型 | 最低覆盖 |
|---|---|
| Schema Unit | Token、Manifest、Generation、Migration 全部 Schema |
| Token Unit | Alias、循环、类型、单位、Mode、扩展、Hash |
| Component Unit | Props、States、Events、Keyboard、Fallback |
| Generator Golden | 每个 P0 组件 × 每个 MVP Target |
| Studio Integration | 编辑、Undo/Redo、保存、导入、导出、恢复 |
| MCP Contract | Resources、Tools、错误、超限、取消、兼容版本 |
| E2E | 12 个组件主要路径、主题、视口和保存恢复 |
| Visual Regression | Light/Dark、Regular/Clear、Reduced Transparency |
| Accessibility | axe 等自动检查 + 键盘人工检查 + 屏幕阅读器冒烟 |
| Performance | 参数更新、动画帧、生成延迟、MCP 延迟 |
| Security | 路径穿越、恶意输入、超大输入、日志泄露、stdout 污染 |
| Migration | Vanilla 与 React 夹具的计划、应用、验证和回滚 |

---

## 16. 发布门禁

### MVP Release Gate

- [ ] 当前原型截图和交互基线已固化；
- [ ] 12 个组件均有 Manifest；
- [ ] Token 文件通过 DTCG Schema 和自定义约束；
- [ ] Studio 可编辑、撤销、保存、恢复和导出 Snapshot；
- [ ] HTML/CSS 与 React/CSS Golden Tests 全部通过；
- [ ] MCP Inspector 可列出并调用全部 P0 Resources/Tools；
- [ ] 无 P0/P1 安全缺陷；
- [ ] 无阻断级无障碍缺陷；
- [ ] 兼容矩阵中的浏览器和视口通过；
- [ ] Vanilla 和 React 迁移试点通过行为、构建和回滚验证；
- [ ] 文档、版本、许可证和 Changelog 完整。

任何一项未完成，产品不得标记为“生产级”。

---

## 17. 成功指标

### 产品指标

- 从选中组件到获得可运行 MVP 目标代码，中位时间低于 60 秒；
- 90% 的 P0 组件导出无需手工修复即可通过对应 Fixture Build；
- 保存 Snapshot 后，Studio 与 MCP 返回的 Hash 100% 一致；
- 迁移计划中每个文件变化均可追溯到组件或 Token 决策。

### 质量指标

- P0 Golden Test 通过率 100%；
- Schema 和核心 Engine 单元覆盖率不低于 90%；
- Studio/MCP 应用层关键路径覆盖率不低于 80%；
- 所有已知破坏性修改均需要人工确认；
- 发布版本中没有 Critical/High 级依赖漏洞；
- 无障碍门禁达到 WCAG 2.2 AA 目标范围。

### 迁移指标

- 两个 MVP 试点均能回滚；
- Agent 不修改计划之外的文件；
- 业务事件和测试行为无未声明回归；
- 自动迁移未覆盖的部分被显式标记，而非静默猜测。

---

## 18. 依赖与假设

- 开发环境能够安装 Node.js、包管理器和浏览器测试依赖；
- 现有视觉原型被认可为 Golden Reference，而不是要求完全重新设计；
- MVP 优先本地单用户，不处理账号、云同步和多人冲突；
- Agent 宿主负责工作区文件权限、用户确认和补丁应用；
- SwiftUI 属于独立平台 Renderer，不阻塞 Web/React MVP；
- 目标客户端对 MCP 2026-07-28 的支持情况将在 Phase 0 建立矩阵。

---

## 19. 已确定的产品决策

| 决策 | 结果 |
|---|---|
| 是否覆盖旧方案文件 | 否，保留历史并新增 v2 文档 |
| 是否允许 MCP 默认写目标项目 | 否 |
| 是否将浏览器 Draft 直接作为 MCP 实时资源 | 否，只暴露已保存 Snapshot |
| 是否直接 HTML AST → SwiftUI | 否，使用 Canonical IR + Native Renderer |
| 是否一次性重写现有页面 | 否，使用 Strangler/渐进抽离 |
| MVP 框架 | HTML/CSS、React/CSS |
| MVP MCP Transport | stdio |
| Token 标准 | DTCG 2025.10 + 命名空间扩展 |
| 无障碍目标 | WCAG 2.2 AA |

---

## 20. 待后续产品决策

以下事项不阻塞 Phase 0/1，但必须在对应阶段前确认：

1. 对外正式产品名和品牌资产；
2. Studio 最终 UI 框架和设计系统文档工具；
3. Beta 优先 React/Tailwind 还是 Vue；
4. SwiftUI 的最低 OS 版本和分发方式；
5. 是否提供远程 Snapshot Registry；
6. 是否发布到官方 MCP Registry；
7. 是否允许第三方 Generator 插件及其沙箱模型。

---

## 21. 术语

| 术语 | 定义 |
|---|---|
| Draft | Studio 中尚未保存、不可被 MCP 当作稳定版本读取的编辑状态 |
| Snapshot | 已校验、版本化、带 Hash 的设计 Token 快照 |
| Component Manifest | 组件的属性、状态、语义、Token 和平台能力契约 |
| Canonical IR | 平台无关、用于驱动不同 Renderer 的组件中间表示 |
| Renderer | 将 Canonical IR 转换为特定框架文件集的生成器 |
| Golden Test | 使用固定输入验证生成输出稳定性的快照测试 |
| Migration Plan | 不直接写文件的结构化改造方案和 Patch 建议 |
| Host Agent | 连接 MCP、拥有用户授权并实际读取/修改目标项目的 Agent |

---

## 22. 参考规范

- MCP TypeScript SDK v2：<https://ts.sdk.modelcontextprotocol.io/v2/>
- MCP v1 → v2 Migration：<https://ts.sdk.modelcontextprotocol.io/v2/migration/upgrade-to-v2>
- MCP Inspector：<https://modelcontextprotocol.io/docs/tools/inspector>
- DTCG Format 2025.10：<https://www.designtokens.org/tr/2025.10/format/>
- Apple HIG Materials：<https://developer.apple.com/design/human-interface-guidelines/materials>
- Apple Adopting Liquid Glass：<https://developer.apple.com/documentation/TechnologyOverviews/adopting-liquid-glass>
- WCAG 2.2：<https://www.w3.org/TR/WCAG22/>

