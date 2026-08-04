---
name: apple-liquid-glass-ui
description: Complete design system, component catalog, and physics engine skill for transforming any web application, dashboard, or UI component into Apple VisionOS and iOS 18 style dynamic Liquid Glass UI with live parameter controls (blur, opacity, saturation, specular light, 3D tilt, tint swatches).
---

# Apple Liquid Glass UI & Dynamic Settings Control Engine Skill

This skill provides a production-grade design system, CSS token specification, JavaScript physics engine, and component catalog for creating and refactoring web applications into **Apple VisionOS & iOS 18 Liquid Glass UI**.

---

## 1. Core Design System & CSS Tokens (`:root`)

Always inject these CSS variables into the global stylesheet (`:root` selector) to allow real-time runtime customization via JavaScript:

```css
:root {
  /* Core Glass Material Tokens */
  --glass-blur: 32px;
  --glass-saturate: 190%;
  --glass-bg-opacity: 0.18;
  --glass-specular-opacity: 0.65;
  --squircle-radius: 24px;
  --glass-tint-color: rgba(255, 255, 255, 0.15);

  /* iOS 18 Tint Presets */
  --tint-blue: rgba(0, 113, 227, 0.25);
  --tint-emerald: rgba(52, 199, 89, 0.25);
  --tint-purple: rgba(175, 82, 222, 0.25);
  --tint-crimson: rgba(255, 45, 85, 0.25);

  /* Typography & Transitions */
  --font-apple: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", Roboto, sans-serif;
  --spring-ease: cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* Master Glass Card Class */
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
  transition: background 0.3s ease, backdrop-filter 0.3s ease, box-shadow 0.3s ease, transform 0.3s var(--spring-ease);
  position: relative;
  overflow: hidden;
}

/* Specular Hairline Glare Surface Overlay */
.specular-glare {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  background: radial-gradient(
    600px circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
    rgba(255, 255, 255, var(--glass-specular-opacity)),
    transparent 40%
  );
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: 1;
}

.glass-card:hover .specular-glare {
  opacity: 1;
}

/* iOS 18 Tint Swatch Modifiers */
body.tint-blue .glass-card { --glass-tint-color: var(--tint-blue); }
body.tint-emerald .glass-card { --glass-tint-color: var(--tint-emerald); }
body.tint-purple .glass-card { --glass-tint-color: var(--tint-purple); }
body.tint-crimson .glass-card { --glass-tint-color: var(--tint-crimson); }
```

---

## 2. Interactive Parameter Settings Control Panel

Use this HTML structure to provide user settings for tweaking blur, saturation, opacity, specular light, iOS 18 tints, and 3D physics:

```html
<div class="glass-card settings-control-bar">
  <!-- Blur Slider -->
  <div class="setting-control">
    <label><i class="fa-solid fa-droplet"></i> 背景模糊 (Blur): <span id="val-blur">32px</span></label>
    <input type="range" id="input-blur" min="0" max="64" value="32">
  </div>

  <!-- Saturation Slider -->
  <div class="setting-control">
    <label><i class="fa-solid fa-circle-half-stroke"></i> 饱和度 (Saturate): <span id="val-saturate">190%</span></label>
    <input type="range" id="input-saturate" min="100" max="300" value="190">
  </div>

  <!-- Glass Opacity Slider -->
  <div class="setting-control">
    <label><i class="fa-solid fa-ghost"></i> 玻璃透明度: <span id="val-opacity">18%</span></label>
    <input type="range" id="input-opacity" min="5" max="50" value="18">
  </div>

  <!-- Specular Light Slider -->
  <div class="setting-control">
    <label><i class="fa-solid fa-sun"></i> 边缘发丝亮光: <span id="val-border">0.65</span></label>
    <input type="range" id="input-border" min="0" max="100" value="65">
  </div>

  <!-- iOS 18 Swatches -->
  <div class="setting-control tint-selector">
    <span>iOS 18 色调:</span>
    <button class="tint-swatch active" data-tint="clear" style="background: rgba(255,255,255,0.25);"></button>
    <button class="tint-swatch" data-tint="blue" style="background: #0071e3;"></button>
    <button class="tint-swatch" data-tint="emerald" style="background: #34c759;"></button>
    <button class="tint-swatch" data-tint="purple" style="background: #af52de;"></button>
    <button class="tint-swatch" data-tint="crimson" style="background: #ff2d55;"></button>
  </div>

  <!-- Action Toggles -->
  <div class="setting-actions">
    <button id="toggle-tilt" class="glass-btn active"><i class="fa-solid fa-cube"></i> 3D 倾斜</button>
    <button id="toggle-specular" class="glass-btn active"><i class="fa-solid fa-wand-magic-sparkles"></i> 边缘光泽</button>
    <button id="reset-params" class="glass-btn"><i class="fa-solid fa-rotate-left"></i> 重置</button>
  </div>
</div>
```

---

## 3. JavaScript Real-time Settings Engine & 3D Tilt Physics

Attach this JS logic to make all settings 100% responsive without lagging:

```javascript
// Master Liquid Glass Engine Initialization
function initAppleLiquidGlassEngine() {
  const inputBlur = document.getElementById('input-blur');
  const inputSaturate = document.getElementById('input-saturate');
  const inputOpacity = document.getElementById('input-opacity');
  const inputBorder = document.getElementById('input-border');

  const valBlur = document.getElementById('val-blur');
  const valSaturate = document.getElementById('val-saturate');
  const valOpacity = document.getElementById('val-opacity');
  const valBorder = document.getElementById('val-border');

  let enableTilt = true;
  let enableSpecular = true;

  // 1. Live Range Slider Binds
  if (inputBlur) {
    inputBlur.addEventListener('input', (e) => {
      const val = `${e.target.value}px`;
      document.documentElement.style.setProperty('--glass-blur', val);
      if (valBlur) valBlur.textContent = val;
    });
  }

  if (inputSaturate) {
    inputSaturate.addEventListener('input', (e) => {
      const val = `${e.target.value}%`;
      document.documentElement.style.setProperty('--glass-saturate', val);
      if (valSaturate) valSaturate.textContent = val;
    });
  }

  if (inputOpacity) {
    inputOpacity.addEventListener('input', (e) => {
      const opacity = e.target.value / 100;
      document.documentElement.style.setProperty('--glass-bg-opacity', opacity);
      if (valOpacity) valOpacity.textContent = `${e.target.value}%`;
    });
  }

  if (inputBorder) {
    inputBorder.addEventListener('input', (e) => {
      const opacity = e.target.value / 100;
      document.documentElement.style.setProperty('--glass-specular-opacity', opacity);
      if (valBorder) valBorder.textContent = opacity.toFixed(2);
    });
  }

  // 2. iOS 18 Tint Swatch Selector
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

  // 3. 3D Tilt & Mouse Light Follow Engine
  const glassCards = document.querySelectorAll('.glass-card');
  glassCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (enableSpecular) {
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
      }

      if (enableTilt && !card.classList.contains('is-collapsed')) {
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -7; // Max tilt 7 deg
        const rotateY = ((x - centerX) / centerX) * 7;
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.01)`;
      }
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
    });
  });

  // 4. Reset Button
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

document.addEventListener('DOMContentLoaded', initAppleLiquidGlassEngine);
```

---

## 4. Single-Button Radial Collapse Window Pattern (Card 12)

To create a collapsible window that shrinks physically into a 36px sphere button at `top: 14px; right: 14px`:

```css
#card-collapse {
  width: 380px;
  height: 460px;
  position: relative;
  transition: width 0.5s cubic-bezier(0.34, 1.56, 0.64, 1),
              height 0.5s cubic-bezier(0.34, 1.56, 0.64, 1),
              margin-left 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

#card-collapse.is-collapsed {
  width: 36px !important;
  height: 36px !important;
  margin-left: auto !important;
  margin-right: 14px !important;
  margin-top: 14px !important;
  border-radius: 50% !important;
  padding: 0 !important;
  overflow: hidden !important;
  background-color: rgba(0, 113, 227, 0.88) !important;
  cursor: grab !important;
}
```

---

## 5. Refactoring Checklist for AI Agents

When refactoring a target codebase to use this skill:
1. **Inject CSS Variables**: Add `:root` variables to the master stylesheet.
2. **Wrap Containers in `.glass-card`**: Replace standard div cards with `<div class="glass-card">`.
3. **Add Specular Layer**: Append `<div class="specular-glare"></div>` inside each `.glass-card`.
4. **Mount Control Panel**: Place the `.settings-control-bar` into the user's Settings modal or header bar.
5. **Initialize Physics Engine**: Call `initAppleLiquidGlassEngine()` in `DOMContentLoaded` or React `useEffect`.
