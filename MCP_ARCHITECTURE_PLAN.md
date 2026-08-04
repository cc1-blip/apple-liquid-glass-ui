# Apple Liquid Glass Studio & Agentic MCP Platform 终极架构演进方案

## 一、 产品定位与愿景 (Product Vision)

本方案旨在将现有的前沿毛玻璃 UI 演示项目（`d:\ui`）彻底升级为一个**生产级的、双驱动（Human + AI）的现代 UI 设计与改造平台**。

*   **To Human (人类开发者/设计师)**：提供一个强大的 Web 可视化工作台（Visual Studio）。用户可以在这里通过滑动面板精调光学参数（折射率、边缘高光、动态模糊、3D 景深），可视化组装组件，并一键导出适配不同技术栈（React, Vue, Tailwind, SwiftUI）的生产级代码。
*   **To AI Agent (智能编码助手)**：提供一个符合开放标准的 **MCP (Model Context Protocol) Server**。赋予 AI（如 Antigravity, Cursor, Claude）“理解设计规范”和“自动重构老旧 UI”的超能力。Agent 可以通过 MCP 工具链获取标准组件、注入设计 Token，甚至全自动地对现存代码库进行“一键换肤”式的 UI 现代化改造。

---

## 二、 核心架构设计 (Core System Architecture)

系统采用模块化的 4 层架构，确保 UI 呈现与底层数据模型、Agent 接口的完美解耦。

```mermaid
graph TD
    subgraph Layer 1: Web Presentation (可视化工作台)
        Canvas[Interactive Component Canvas]
        TokenEditor[Real-time Token Inspector]
        ExportModal[Framework Code Exporter]
    end

    subgraph Layer 2: Core Engine (核心数据处理层)
        TokenManager[W3C Design Token Compiler]
        ASTGenerator[AST/Template Code Generator]
        ThemeState[Global Theme State Store]
    end

    subgraph Layer 3: MCP Server Interface (大模型通信层)
        NodeMCP[Node.js / TS MCP Server]
        ResourceRouter[Resources: Tokens & Docs]
        ToolRouter[Tools: CodeGen & Refactor]
        PromptRouter[Prompts: Refactor Workflows]
    end

    subgraph Layer 4: AI Agent & Target Codebase (应用执行层)
        Agent[AI Coding Agent / Antigravity]
        TargetProject[User's Target Codebase]
    end

    Canvas <--> ThemeState
    TokenEditor <--> ThemeState
    ThemeState --> TokenManager
    TokenManager --> ASTGenerator
    ASTGenerator --> ExportModal

    TokenManager -.->|Token JSON| ResourceRouter
    ASTGenerator -.->|Gen Code| ToolRouter

    NodeMCP --- ResourceRouter & ToolRouter & PromptRouter
    NodeMCP <==>|JSON-RPC over Stdio| Agent
    Agent ===>|Read/Write Source Files| TargetProject
```

---

## 三、 MCP 协议深度规范与工具链 (MCP Protocol Specification)

这是让 AI Agent 能够可靠地进行 UI 改造的核心规范。MCP Server 将严格定义以下内容：

### 1. MCP Resources (静态上下文资源)
向大模型提供只读的设计系统上下文，使其在生成代码时“有法可依”。
*   `glass://theme/tokens.json`: 实时返回标准化的 W3C Design Tokens 结构（包含色彩空间、模糊半径、光泽透明度等）。
*   `glass://docs/visionos-guidelines.md`: 苹果 Spatial UI 的设计原则文档（如：如何正确使用边缘高光、连续曲率圆角），用于强化大模型的 Prompt 上下文，防止生成违背设计美学的垃圾代码。

### 2. MCP Tools (Agent 可调用工具)
提供具有严格 JSON Schema 入参校验的执行能力，确保改造过程的**可靠性与确定性**。

#### `get_component_template`
*   **功能**：提取特定设计组件的标准代码结构。
*   **入参**：`component_id` (如 "collapse-card"), `framework` ("react" | "vue" | "html" | "swiftui"), `styling` ("css" | "tailwind")
*   **返回**：高质量、可直接粘贴的组件代码片段。

#### `analyze_and_map_ui`
*   **功能**：Agent 传入一段老旧的 UI 代码（如 Bootstrap 写的表单），工具返回组件映射建议（如：将 `card` 映射为 `glass-card layer-parallax-3d`）。
*   **入参**：`source_code` (字符串)
*   **返回**：JSON 格式的重构策略树。

#### `inject_design_system`
*   **功能**：一键生成整个项目的全局样式配置。
*   **入参**：`project_type` (如 "nextjs-tailwind")
*   **返回**：需要注入的 `tailwind.config.js` 扩展代码和 `globals.css` 中的 CSS Variables 根节点代码。

### 3. MCP Prompts (标准化改造提示词模板)
*   `ui_modernization_workflow`: 一个多步骤的 Prompt，指导 Agent：(1) 扫描用户目标项目架构 -> (2) 调用 MCP 工具提取最新 Glass Token -> (3) 注入全局样式 -> (4) 逐个替换现有普通组件为 Liquid Glass 组件。

---

## 四、 AI 自动化 UI 改造的可靠工作流 (Agentic Transformation Workflow)

为了保证 Agent 改造其他程序 UI 时的**完整细节与极高可靠性**，我们设计了标准的 Agent 行为范式：

1.  **环境感知 (Audit)**：Agent 接收用户指令（“帮我把这个控制台应用改成苹果毛玻璃风格”），首先读取目标项目结构，判断使用的是 React 还是原生 HTML。
2.  **获取基准 (Contextualize)**：Agent 请求 MCP Server 的 `glass://theme/tokens.json` 和 `glass://docs/visionos-guidelines.md`，将毛玻璃的 CSS 变量注入其记忆流。
3.  **系统级注入 (Bootstrap)**：Agent 利用现有工具（如 `replace_file_content`），在目标项目的全局 CSS 文件中写入毛玻璃所需的 CSS Variables 和动效类（`.glass-card`, `.layer-parallax-3d`）。
4.  **增量重构 (Iterative Refactor)**：针对目标项目中的特定组件（如老旧的 `<div class="panel">`），Agent 调用 MCP Tool `get_component_template` 获取极光毛玻璃卡片的标准 AST，然后利用文件编辑工具，将老组件的业务逻辑（onClick, 数据绑定）安全地迁移到新的毛玻璃 DOM 结构中。
5.  **物理动效修复 (Physics Binding)**：Agent 自动将 `main.js` 中的 3D 悬浮引擎和光泽跟随引擎（Vanilla JS 脚本或 React Hook）注入到目标应用中。

---

## 五、 Web 可视化设计工作台功能 (Web Studio Features)

在 `http://localhost:8080` 提供给人类设计师的界面将包含：

1.  **全局 Token 检查器 (Token Studio Sidebar)**：
    *   可视化滑块：精确控制 `Blur (0-100px)`、`Specular Opacity (0-1)`、`Squircle Radius`。
    *   实时主题切换：iOS 18 Tint、深空暗色、极光流体模式。
2.  **模块化组件库 (Component Gallery)**：
    *   目前沉淀的 12 大复杂组件（控制中心、Finder、折叠弹簧卡片等）转化为独立模块。
3.  **多框架代码导出中心 (Framework Exporter)**：
    *   点击任意组件，弹出“代码面板”。
    *   利用 AST 转换引擎，实时将 HTML+CSS 翻译为 React+Tailwind 代码，或是 VisionOS 的 `SwiftUI` 材质代码。支持一键 Copy 或下载。

---

## 六、 实施路径与里程碑 (Implementation Roadmap)

### Phase 1: 设计系统数据化与导出引擎 (2 Days)
*   **目标**：将 `styles.css` 中零散的硬编码抽离为基于 CSS Variables 的语义化 Token 系统。
*   **交付物**：完整的 `design-tokens.json`，以及在 Web 端增加一个可多语言导出的代码面板（支持 React/Tailwind/CSS 转换）。

### Phase 2: Web 工作台完善与组件化 (2 Days)
*   **目标**：将现有的 12 张卡片拆分为标准的 DOM 模板，提供可视化侧边栏供用户手动调整所有毛玻璃参数。
*   **交付物**：升级版的 `d:\ui\index.html`，带有 Token 调节滑块和“一键复制组件代码”按钮。

### Phase 3: MCP Server 核心构建 (3 Days)
*   **目标**：使用 `@modelcontextprotocol/sdk` 在独立目录 (`d:\ui\mcp-server`) 构建 Node.js 进程。
*   **交付物**：实现基于 stdio 的 JSON-RPC 通信，暴露全部资源 (Resources) 和工具 (Tools)，实现严谨的 Zod / JSON Schema 入参校验。

### Phase 4: Agent 集成与端到端测试验证 (1 Day)
*   **目标**：将此 MCP Server 配置到 Antigravity 或 Cursor 中，在一处真实的外部前端项目上进行“自动化 UI 翻新”测试。
*   **交付物**：验证报告，确保 Agent 能够不破坏原有业务逻辑地完成 UI 替换。

---

## 七、 为什么这个方案是“可靠”的？(Reliability Guarantee)

1.  **无损注入 (Non-Destructive)**：MCP 提供的 Token 和样式属于 UI 表现层，与业务逻辑（JS/API）严格解耦。Agent 在改造目标程序时，只需替换 className 或外层 div，不会篡改核心业务状态。
2.  **Schema 强校验**：所有 MCP Tools 的输入输出全部定义了严格的 JSON Schema，防止 LLM 产生幻觉生成不存在的组件或错误的 CSS 属性。
3.  **单点真理 (Single Source of Truth)**：无论是在 Web UI 上拖拽，还是 Agent 请求 MCP 工具，底层获取的均是同一套 `design-tokens.json`，确保设计标准的高度统一和零偏差。

> [!IMPORTANT]
> **用户审查与反馈**
> 这份升级版架构方案已经极大地提升了系统工程的严谨度，明确了 AI 工作流的落地细节。请您审查这些技术规范和路径。如果符合您“完美、具体、可靠”的要求，请批准该方案，我们将立即进入 **Phase 1** 的代码实施阶段！
