# 苹果极光毛玻璃 (Apple Liquid Glass) 动态 UI 迁移与设置引擎指南

本指南包含两部分：
1. **直接可复制给 AI 的提示词 (AI Prompt Template)** —— 直接发送给 Cursor / Antigravity / Claude 等 AI 工具使用。
2. **完整技术需求与规格文档 (PRD & Tech Spec)** —— 详细定义 CSS 变量设计系统、JS 物理引擎与设置面板集成规范。

---

## 第一部分：直接复制给 AI 的提示词 (AI Prompt)

> **使用方法**：将下面框内的文本直接复制发送给 AI，并将 `d:\ui` (或本项目的 `styles.css` 与 `main.js`) 以及你的目标项目同时提供给 AI。

```text
请参照参考项目（Apple Liquid Glass UI 设计系统）的样式与物理引擎，将我的目标项目 UI 全面改造为苹果 VisionOS / iOS 18 风格的动态极光毛玻璃 UI，并在设置/偏好设置面板中提供实时参数调节功能。

具体要求如下：

1. 设计系统与 CSS 变量提取 (CSS Variables Design System)：
   在目标项目的全局 CSS 根节点（:root）定义以下动态控制变量，并在设置面板更改时同步修改 document.documentElement.style：
   - --glass-blur: 默认 32px（背景模糊）
   - --glass-saturate: 默认 190%（色彩饱和度增强）
   - --glass-bg-opacity: 默认 0.18（毛玻璃底色透明度）
   - --glass-specular-opacity: 默认 0.65（边缘发丝高光透明度）
   - --glass-tint-color: 默认 rgba(255, 255, 255, 0.15)（支持 iOS 18 多色调切换：Clear, Slate, Blue, Emerald, Purple, Crimson）

2. 核心毛玻璃组件样式 (.glass-card)：
   所有面板卡片应用以下混合滤镜与双重内阴影高光：
   - background: rgba(255, 255, 255, var(--glass-bg-opacity));
   - backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate)) contrast(105%);
   - -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate)) contrast(105%);
   - border-radius: 24px（连续曲率 Squircle）;
   - border: 1px solid rgba(255, 255, 255, 0.28);
   - box-shadow: 0 30px 60px rgba(0, 0, 0, 0.32), inset 0 1.5px 1px rgba(255, 255, 255, var(--glass-specular-opacity)), inset 0 -1.5px 2px rgba(0, 0, 0, 0.25);

3. 可视化设置控制条 (Settings Control Panel)：
   在设置面板中添加如下滑动条与开关，实现 100% 实时响应：
   - 背景模糊 (Blur): range 0px - 64px
   - 饱和度 (Saturate): range 100% - 300%
   - 玻璃透明度: range 5% - 50%
   - 边缘发丝亮光: range 0 - 1.0
   - iOS 18 玻璃色调色块 (Tint Swatches): 点击切换色调样式类 (.tint-blue, .tint-emerald, .tint-purple, .tint-crimson)
   - 3D 物理倾斜开关 (3D Tilt Toggle): 控制鼠标悬停时的 rotateX / rotateY 物理倾斜
   - 边缘光泽跟随开关 (Specular Glare Toggle): 控制发丝高光随鼠标位置移动
   - 一键重置按钮 (Reset): 还原为苹果默认标准参数

4. 代码要求：
   - 修改必须是无损的，保留我目标项目原有的所有业务逻辑与 API 调用。
   - 保证 60FPS/120FPS 渲染性能，在 resize 或滑块调节时使用 requestAnimationFrame 批处理。
```

---

## 第二部分：完整需求与技术规格文档 (PRD & Tech Spec)

### 1. 概述与目标
为目标应用程序接入 **Apple Liquid Glass 动态主题系统**，实现全局毛玻璃外观与可视化实时调节面板（包含背景模糊、饱和度、透明度、发丝高光、色调切换及 3D 物理交互开关）。

---

### 2. CSS 设计系统与变量定义 (CSS Tokens Specification)

全局 `:root` 样式声明：

```css
:root {
  /* 动态毛玻璃 Core Tokens */
  --glass-blur: 32px;
  --glass-saturate: 190%;
  --glass-bg-opacity: 0.18;
  --glass-specular-opacity: 0.65;
  --squircle-radius: 24px;
  --glass-tint-color: rgba(255, 255, 255, 0.15);

  /* iOS 18 色调预设 */
  --tint-blue: rgba(0, 113, 227, 0.25);
  --tint-emerald: rgba(52, 199, 89, 0.25);
  --tint-purple: rgba(175, 82, 222, 0.25);
  --tint-crimson: rgba(255, 45, 85, 0.25);
}

/* 核心毛玻璃卡片规范 */
.glass-card {
  background: var(--glass-tint-color);
  backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate)) contrast(105%);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate)) contrast(105%);
  border-radius: var(--squircle-radius);
  border: 1px solid rgba(255, 255, 255, 0.25);
  box-shadow: 
    0 24px 48px rgba(0, 0, 0, 0.3),
    inset 0 1.5px 1px rgba(255, 255, 255, var(--glass-specular-opacity)),
    inset 0 -1.5px 2px rgba(0, 0, 0, 0.2);
  transition: background 0.3s ease, backdrop-filter 0.3s ease, box-shadow 0.3s ease;
  position: relative;
  overflow: hidden;
}

/* iOS 18 色调主题类 */
body.tint-blue .glass-card { --glass-tint-color: var(--tint-blue); }
body.tint-emerald .glass-card { --glass-tint-color: var(--tint-emerald); }
body.tint-purple .glass-card { --glass-tint-color: var(--tint-purple); }
body.tint-crimson .glass-card { --glass-tint-color: var(--tint-crimson); }
```

---

### 3. 设置控制面板 HTML 规范 (Settings Toolbar HTML Structure)

在控制台或设置界面中插入以下 HTML 结构：

```html
<div class="glass-card settings-toolbar">
  <!-- 1. 背景模糊调节 -->
  <div class="setting-item">
    <label><i class="fa-solid fa-droplet"></i> 背景模糊 (Blur): <span id="val-blur">32px</span></label>
    <input type="range" id="input-blur" min="0" max="64" value="32">
  </div>

  <!-- 2. 饱和度调节 -->
  <div class="setting-item">
    <label><i class="fa-solid fa-circle-half-stroke"></i> 饱和度 (Saturate): <span id="val-saturate">190%</span></label>
    <input type="range" id="input-saturate" min="100" max="300" value="190">
  </div>

  <!-- 3. 玻璃透明度调节 -->
  <div class="setting-item">
    <label><i class="fa-solid fa-ghost"></i> 玻璃透明度: <span id="val-opacity">18%</span></label>
    <input type="range" id="input-opacity" min="5" max="50" value="18">
  </div>

  <!-- 4. 边缘发丝亮光调节 -->
  <div class="setting-item">
    <label><i class="fa-solid fa-sun"></i> 边缘发丝亮光: <span id="val-border">0.65</span></label>
    <input type="range" id="input-border" min="0" max="100" value="65">
  </div>

  <!-- 5. iOS 18 玻璃色调选择 -->
  <div class="setting-item tint-picker">
    <span>iOS 18 玻璃色调:</span>
    <div class="tint-swatch active" data-tint="clear" style="background: rgba(255,255,255,0.2);"></div>
    <div class="tint-swatch" data-tint="blue" style="background: #0071e3;"></div>
    <div class="tint-swatch" data-tint="emerald" style="background: #34c759;"></div>
    <div class="tint-swatch" data-tint="purple" style="background: #af52de;"></div>
    <div class="tint-swatch" data-tint="crimson" style="background: #ff2d55;"></div>
  </div>

  <!-- 6. 交互功能开关与重置 -->
  <div class="setting-item action-buttons">
    <button id="toggle-tilt" class="glass-btn active"><i class="fa-solid fa-cube"></i> 3D 倾斜</button>
    <button id="toggle-specular" class="glass-btn active"><i class="fa-solid fa-wand-magic-sparkles"></i> 边缘光泽</button>
    <button id="reset-params" class="glass-btn"><i class="fa-solid fa-rotate-left"></i> 重置</button>
  </div>
</div>
```

---

### 4. 动态逻辑与响应式 JS 引擎 (JavaScript Engine)

```javascript
// 实时绑定控制面板输入事件
function initGlassSettingsEngine() {
  const inputBlur = document.getElementById('input-blur');
  const inputSaturate = document.getElementById('input-saturate');
  const inputOpacity = document.getElementById('input-opacity');
  const inputBorder = document.getElementById('input-border');

  const valBlur = document.getElementById('val-blur');
  const valSaturate = document.getElementById('val-saturate');
  const valOpacity = document.getElementById('val-opacity');
  const valBorder = document.getElementById('val-border');

  // 1. 动态调节背景模糊
  if (inputBlur) {
    inputBlur.addEventListener('input', (e) => {
      const val = `${e.target.value}px`;
      document.documentElement.style.setProperty('--glass-blur', val);
      if (valBlur) valBlur.textContent = val;
    });
  }

  // 2. 动态调节饱和度
  if (inputSaturate) {
    inputSaturate.addEventListener('input', (e) => {
      const val = `${e.target.value}%`;
      document.documentElement.style.setProperty('--glass-saturate', val);
      if (valSaturate) valSaturate.textContent = val;
    });
  }

  // 3. 动态调节玻璃透明度
  if (inputOpacity) {
    inputOpacity.addEventListener('input', (e) => {
      const val = e.target.value / 100;
      document.documentElement.style.setProperty('--glass-bg-opacity', val);
      if (valOpacity) valOpacity.textContent = `${e.target.value}%`;
    });
  }

  // 4. 动态调节边缘高光
  if (inputBorder) {
    inputBorder.addEventListener('input', (e) => {
      const val = e.target.value / 100;
      document.documentElement.style.setProperty('--glass-specular-opacity', val);
      if (valBorder) valBorder.textContent = val.toFixed(2);
    });
  }

  // 5. iOS 18 色调切换
  const swatches = document.querySelectorAll('.tint-swatch');
  swatches.forEach(swatch => {
    swatch.addEventListener('click', () => {
      swatches.forEach(s => s.classList.remove('active'));
      swatch.classList.add('active');
      const tint = swatch.dataset.tint;
      document.body.className = document.body.className.replace(/tint-\w+/g, '').trim();
      if (tint !== 'clear') {
        document.body.classList.add(`tint-${tint}`);
      }
    });
  });

  // 6. 参数重置
  const resetBtn = document.getElementById('reset-params');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      document.documentElement.style.setProperty('--glass-blur', '32px');
      document.documentElement.style.setProperty('--glass-saturate', '190%');
      document.documentElement.style.setProperty('--glass-bg-opacity', '0.18');
      document.documentElement.style.setProperty('--glass-specular-opacity', '0.65');

      if (inputBlur) inputBlur.value = 32;
      if (inputSaturate) inputSaturate.value = 190;
      if (inputOpacity) inputOpacity.value = 18;
      if (inputBorder) inputBorder.value = 65;

      if (valBlur) valBlur.textContent = '32px';
      if (valSaturate) valSaturate.textContent = '190%';
      if (valOpacity) valOpacity.textContent = '18%';
      if (valBorder) valBorder.textContent = '0.65';
    });
  }
}

// 页面加载完毕后初始化
document.addEventListener('DOMContentLoaded', initGlassSettingsEngine);
```
