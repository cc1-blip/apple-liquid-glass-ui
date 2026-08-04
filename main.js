/* Apple Liquid Glass Studio JS Engine (VisionOS & iOS 18 Edition) */

document.addEventListener('DOMContentLoaded', () => {
  // Canvas Animated Background Engine
  const canvas = document.getElementById('wallpaper-canvas');
  const ctx = canvas.getContext('2d');

  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  // Background Presets Configuration
  let currentPreset = 'aurora';

  // Orbs array for animated mesh background
  const orbs = [
    { x: width * 0.2, y: height * 0.3, r: 350, vx: 0.8, vy: 0.6, color: 'rgba(0, 113, 227, 0.75)' },   // Apple Blue
    { x: width * 0.7, y: height * 0.4, r: 420, vx: -0.6, vy: 0.7, color: 'rgba(175, 82, 222, 0.7)' },   // Apple Purple
    { x: width * 0.5, y: height * 0.8, r: 380, vx: 0.5, vy: -0.8, color: 'rgba(255, 45, 85, 0.65)' },   // Apple Pink / Magenta
    { x: width * 0.8, y: height * 0.2, r: 300, vx: -0.7, vy: -0.5, color: 'rgba(255, 149, 0, 0.6)' },   // Apple Orange
    { x: width * 0.3, y: height * 0.7, r: 320, vx: 0.6, vy: 0.5, color: 'rgba(52, 199, 89, 0.65)' }    // Apple Green
  ];

  function drawWallpaper() {
    ctx.clearRect(0, 0, width, height);

    if (currentPreset === 'aurora') {
      // Dynamic Glowing Orbs Mesh
      orbs.forEach(orb => {
        orb.x += orb.vx;
        orb.y += orb.vy;

        if (orb.x < -100 || orb.x > width + 100) orb.vx *= -1;
        if (orb.y < -100 || orb.y > height + 100) orb.vy *= -1;

        const gradient = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
        gradient.addColorStop(0, orb.color);
        gradient.addColorStop(1, 'transparent');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (currentPreset === 'sequoia') {
      // macOS Sequoia Warm Gradient
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#1c0a35');
      grad.addColorStop(0.3, '#75143a');
      grad.addColorStop(0.7, '#d34827');
      grad.addColorStop(1, '#fba834');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    } else if (currentPreset === 'ios18') {
      // iOS 18 Vivid Waves Gradient
      const grad = ctx.createLinearGradient(0, height, width, 0);
      grad.addColorStop(0, '#001026');
      grad.addColorStop(0.4, '#0055ff');
      grad.addColorStop(0.7, '#00e5ff');
      grad.addColorStop(1, '#7000ff');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    } else if (currentPreset === 'cosmic') {
      // Deep Space Dark Gradient
      const grad = ctx.createRadialGradient(width/2, height/2, 100, width/2, height/2, width/1.2);
      grad.addColorStop(0, '#16192b');
      grad.addColorStop(1, '#05060a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    requestAnimationFrame(drawWallpaper);
  }

  drawWallpaper();

  // Preset Buttons Switcher
  const presetBtns = document.querySelectorAll('.preset-btn');
  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      presetBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentPreset = btn.dataset.wallpaper;
      showToast(`切换背景壁纸为: ${btn.textContent.trim()}`);
    });
  });

  // Dark/Light Mode Toggle
  const toggleDarkModeBtn = document.getElementById('toggle-dark-mode');
  toggleDarkModeBtn.addEventListener('click', () => {
    document.body.classList.toggle('theme-ios-light');
    const isLight = document.body.classList.contains('theme-ios-light');
    showToast(isLight ? '已切换至 Apple 明亮玻璃主题' : '已切换至 Apple 深色玻璃主题');
  });

  // 1. VisionOS 3D Physics Tilt, Mouse Follow Glare & Inner Layer Parallax Engine
  const glassCards = document.querySelectorAll('.glass-card');
  let enableTilt = true;
  let enableSpecular = true;
  let enableParallax = true;

  const cardStates = new Map();
  glassCards.forEach(card => {
    cardStates.set(card, {
      mouseX: 50, mouseY: 50,
      targetMouseX: 50, targetMouseY: 50,
      rotateX: 0, rotateY: 0,
      targetRotateX: 0, targetRotateY: 0,
      isHovered: false
    });
  });

  document.addEventListener('mousemove', (e) => {
    // Find the SINGLE top-most glass card directly under the mouse pointer
    const hoveredElem = document.elementFromPoint(e.clientX, e.clientY);
    const topCard = hoveredElem ? hoveredElem.closest('.glass-card') : null;

    glassCards.forEach(card => {
      const state = cardStates.get(card);

      if (card === topCard) {
        state.isHovered = true;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        state.targetMouseX = (x / rect.width) * 100;
        state.targetMouseY = (y / rect.height) * 100;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        state.targetRotateX = ((y - centerY) / centerY) * -5;
        state.targetRotateY = ((x - centerX) / centerX) * 5;
      } else {
        state.isHovered = false;
        state.targetRotateX = 0;
        state.targetRotateY = 0;
      }
    });
  });

  // Smooth Render Loop (60FPS LERP Interpolation + VisionOS Inner Parallax)
  function renderCardPhysics() {
    glassCards.forEach(card => {
      const state = cardStates.get(card);
      
      // LERP (Linear Interpolation)
      state.mouseX += (state.targetMouseX - state.mouseX) * 0.07;
      state.mouseY += (state.targetMouseY - state.mouseY) * 0.07;
      state.rotateX += (state.targetRotateX - state.rotateX) * 0.07;
      state.rotateY += (state.targetRotateY - state.rotateY) * 0.07;

      if (enableSpecular) {
        card.style.setProperty('--mouse-x', `${state.mouseX.toFixed(2)}%`);
        card.style.setProperty('--mouse-y', `${state.mouseY.toFixed(2)}%`);
      }

      if (enableTilt && !card.classList.contains('dragging') && !card.classList.contains('is-collapsed')) {
        card.style.transform = `perspective(1000px) rotateX(${state.rotateX.toFixed(2)}deg) rotateY(${state.rotateY.toFixed(2)}deg) translateZ(${state.isHovered ? 6 : 0}px)`;
      } else if (card.classList.contains('is-collapsed')) {
        card.style.transform = 'none';
      }

      // VisionOS 3D Inner Layer Parallax Shifting
      if (enableParallax) {
        const parallaxLayers = card.querySelectorAll('.layer-parallax-3d');
        parallaxLayers.forEach(layer => {
          const depth = parseFloat(layer.dataset.depth || 15);
          const shiftX = (state.rotateY * depth * 0.12).toFixed(2);
          const shiftY = (-state.rotateX * depth * 0.12).toFixed(2);
          layer.style.transform = `translateZ(${depth}px) translateX(${shiftX}px) translateY(${shiftY}px)`;
        });
      } else {
        const parallaxLayers = card.querySelectorAll('.layer-parallax-3d');
        parallaxLayers.forEach(layer => {
          layer.style.transform = 'none';
        });
      }
    });

    requestAnimationFrame(renderCardPhysics);
  }

  renderCardPhysics();

  // 2. Zero-Offset Precision Draggable Cards & Native Border Edge Resizer Engine
  const workspace = document.querySelector('.playground-workspace');
  let highestZ = 10;
  let activeCard = null;
  let dragStartX = 0;
  let dragStartY = 0;
  let cardStartLeft = 0;
  let cardStartTop = 0;

  // Native Border Edge Resizer Variables
  const BORDER_MARGIN = 10; // 10px edge detection zone
  let edgeResizeCard = null;
  let edgeDirection = '';
  let edgeStartX = 0;
  let edgeStartY = 0;
  let edgeStartW = 0;
  let edgeStartH = 0;
  let edgeStartLeft = 0;
  let edgeStartTop = 0;

  function getEdgeDirection(card, e) {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const w = rect.width;
    const h = rect.height;

    let dir = '';
    if (y <= BORDER_MARGIN) dir += 'n';
    else if (y >= h - BORDER_MARGIN) dir += 's';

    if (x <= BORDER_MARGIN) dir += 'w';
    else if (x >= w - BORDER_MARGIN) dir += 'e';

    return dir;
  }

  function getCursorForDirection(dir) {
    switch (dir) {
      case 'n': case 's': return 'ns-resize';
      case 'e': case 'w': return 'ew-resize';
      case 'nw': case 'se': return 'nwse-resize';
      case 'ne': case 'sw': return 'nesw-resize';
      default: return 'grab';
    }
  }

  let isDraggingCard = false;
  let pendingCard = null;

  glassCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      if (edgeResizeCard || activeCard) return;
      const dir = getEdgeDirection(card, e);
      card.style.cursor = getCursorForDirection(dir);
    });

    card.addEventListener('mouseleave', () => {
      if (!edgeResizeCard && !activeCard) {
        card.style.cursor = 'grab';
      }
    });

    const onStart = (e) => {
      if (e.target.closest('button, input, select, textarea, a, label, .glass-btn, .btn-icon, .tint-swatch, .preset-btn, .switch-toggle, .segmented-item, .tab-btn, .stepper-btn, .haptic-ripple-btn, .glass-slider-track, .toggle-row, .menu-header-l1, .menu-item-l2, .tree-header-l1, .tree-header-l2, .tree-leaf-l3, .app-setting-header-l1, .app-setting-header-l2, .expand-mode-btn, .l3-pill, .motion-pill, .magic-collapse-btn, #btn-magic-collapse, #btn-sphere-trigger, .collapsed-dock-icon, .hud-btn, .resize-handle')) {
        return;
      }

      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      const dir = e.touches ? '' : getEdgeDirection(card, e);

      highestZ += 1;
      card.style.zIndex = highestZ;

      const scale = canvasScale || 1;
      const workspaceRect = workspace.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();

      // Use offsetWidth and offsetHeight (true un-tilted layout dimensions)
      cardStartW = card.offsetWidth;
      cardStartH = card.offsetHeight;

      if (card.style.position === 'absolute') {
        cardStartLeft = parseFloat(card.style.left) || 0;
        cardStartTop = parseFloat(card.style.top) || 0;
      } else {
        cardStartLeft = (cardRect.left - workspaceRect.left) / scale;
        cardStartTop = (cardRect.top - workspaceRect.top) / scale;
      }

      dragStartX = clientX;
      dragStartY = clientY;

      if (dir !== '') {
        card.style.gridArea = 'auto';
        card.style.position = 'absolute';
        card.style.left = `${cardStartLeft}px`;
        card.style.top = `${cardStartTop}px`;
        card.style.width = `${cardStartW}px`;
        card.style.height = `${cardStartH}px`;

        edgeResizeCard = card;
        edgeDirection = dir;
        edgeStartX = clientX;
        edgeStartY = clientY;
        edgeStartLeft = cardStartLeft;
        edgeStartTop = cardStartTop;

        card.classList.add('resizing');
        document.addEventListener('mousemove', onEdgeResizeMove);
        document.addEventListener('mouseup', onEdgeResizeStop);
      } else {
        pendingCard = card;
        isDraggingCard = false;
      }
    };

    card.addEventListener('mousedown', onStart);
    card.addEventListener('touchstart', onStart, { passive: true });
  });

  let resizeRafId = null;

  function onEdgeResizeMove(e) {
    if (!edgeResizeCard) return;

    const mouseX = e.touches ? e.touches[0].clientX : e.clientX;
    const mouseY = e.touches ? e.touches[0].clientY : e.clientY;
    const scale = canvasScale || 1;

    if (resizeRafId) cancelAnimationFrame(resizeRafId);

    resizeRafId = requestAnimationFrame(() => {
      if (!edgeResizeCard) return;

      const dx = (mouseX - edgeStartX) / scale;
      const dy = (mouseY - edgeStartY) / scale;

      if (edgeDirection.includes('e')) {
        const newW = Math.max(260, edgeStartW + dx);
        edgeResizeCard.style.width = `${newW}px`;
      }
      if (edgeDirection.includes('s')) {
        const newH = Math.max(200, edgeStartH + dy);
        edgeResizeCard.style.height = `${newH}px`;
      }
      if (edgeDirection.includes('w')) {
        const newW = Math.max(260, edgeStartW - dx);
        if (newW > 260) {
          edgeResizeCard.style.width = `${newW}px`;
          edgeResizeCard.style.left = `${edgeStartLeft + dx}px`;
        }
      }
      if (edgeDirection.includes('n')) {
        const newH = Math.max(200, edgeStartH - dy);
        if (newH > 200) {
          edgeResizeCard.style.height = `${newH}px`;
          edgeResizeCard.style.top = `${edgeStartTop + dy}px`;
        }
      }
    });
  }

  function onEdgeResizeStop() {
    if (resizeRafId) {
      cancelAnimationFrame(resizeRafId);
      resizeRafId = null;
    }
    if (edgeResizeCard) {
      edgeResizeCard.classList.remove('resizing');
      edgeResizeCard.style.cursor = 'grab';
      edgeResizeCard = null;
    }
    document.removeEventListener('mousemove', onEdgeResizeMove);
    document.removeEventListener('mouseup', onEdgeResizeStop);
    document.removeEventListener('touchmove', onEdgeResizeMove);
    document.removeEventListener('touchend', onEdgeResizeStop);
  }

  function handleMove(e) {
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const scale = canvasScale || 1;

    if (pendingCard && !isDraggingCard) {
      const dx = Math.abs(clientX - dragStartX) / scale;
      const dy = Math.abs(clientY - dragStartY) / scale;
      if (dx > 8 || dy > 8) {
        isDraggingCard = true;
        activeCard = pendingCard;
        activeCard.classList.add('dragging');

        const workspaceRect = workspace.getBoundingClientRect();
        const cardRect = activeCard.getBoundingClientRect();

        cardStartW = activeCard.offsetWidth;
        cardStartH = activeCard.offsetHeight;

        if (activeCard.style.position === 'absolute') {
          cardStartLeft = parseFloat(activeCard.style.left) || 0;
          cardStartTop = parseFloat(activeCard.style.top) || 0;
        } else {
          cardStartLeft = (cardRect.left - workspaceRect.left) / scale;
          cardStartTop = (cardRect.top - workspaceRect.top) / scale;
        }

        activeCard.style.gridArea = 'auto';
        activeCard.style.position = 'absolute';
        activeCard.style.left = `${cardStartLeft}px`;
        activeCard.style.top = `${cardStartTop}px`;
        activeCard.style.width = `${cardStartW}px`;
        activeCard.style.height = `${cardStartH}px`;

        const state = cardStates.get(activeCard);
        if (state) {
          state.targetRotateX = 0;
          state.targetRotateY = 0;
          state.rotateX = 0;
          state.rotateY = 0;
        }
        activeCard.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
      }
    }

    if (activeCard && isDraggingCard) {
      const deltaX = (clientX - dragStartX) / scale;
      const deltaY = (clientY - dragStartY) / scale;
      activeCard.style.left = `${cardStartLeft + deltaX}px`;
      activeCard.style.top = `${cardStartTop + deltaY}px`;
    }
  }

  function handleStop() {
    pendingCard = null;
    if (activeCard) {
      activeCard.classList.remove('dragging');
      activeCard.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
      activeCard = null;
      isDraggingCard = false;
    }
  }

  document.addEventListener('mousemove', handleMove);
  document.addEventListener('touchmove', handleMove, { passive: true });

  document.addEventListener('mouseup', handleStop);
  document.addEventListener('touchend', handleStop);

  // Layer Overlap Reset Mode Button
  const toggleLayerModeBtn = document.getElementById('toggle-layer-mode');
  toggleLayerModeBtn.addEventListener('click', () => {
    const cardOverlap = document.getElementById('card-overlap');
    const cardCtrl = document.getElementById('card-control-center');
    const workspaceRect = workspace.getBoundingClientRect();
    const ctrlRect = cardCtrl.getBoundingClientRect();
    
    highestZ += 5;
    cardOverlap.style.gridArea = 'auto';
    cardOverlap.style.position = 'absolute';
    cardOverlap.style.left = `${(ctrlRect.left - workspaceRect.left) + workspace.scrollLeft + 50}px`;
    cardOverlap.style.top = `${(ctrlRect.top - workspaceRect.top) + workspace.scrollTop + 40}px`;
    cardOverlap.style.zIndex = highestZ;

    showToast('已重置卡片重叠位置：滑动观察双层毛玻璃折射与字迹透射');
  });

  // 3. iOS 18 Tint Swatch Color Picker
  const tintSwatches = document.querySelectorAll('.tint-swatch');
  tintSwatches.forEach(swatch => {
    swatch.addEventListener('click', () => {
      tintSwatches.forEach(s => s.classList.remove('active'));
      swatch.classList.add('active');

      const tint = swatch.dataset.tint;
      document.body.className = document.body.className.replace(/tint-\w+/g, '').trim();

      if (tint !== 'clear') {
        document.body.classList.add(`tint-${tint}`);
      }
      showToast(`已应用 iOS 18 毛玻璃色调: ${swatch.title}`);
    });
  });

  // 4. Music Player Play/Pause Audio-Reactive Ambient Glow & Sync
  const playMainBtn = document.getElementById('play-main-toggle');
  const diPlayBtn = document.getElementById('di-play-btn');
  const cardMusic = document.getElementById('card-music');
  const musicDiscIcon = document.getElementById('music-disc-icon');

  let isPlaying = true;

  function toggleMusicPlayback(play) {
    isPlaying = (typeof play === 'boolean') ? play : !isPlaying;
    if (isPlaying) {
      if (playMainBtn) playMainBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
      if (diPlayBtn) {
        diPlayBtn.classList.remove('fa-play');
        diPlayBtn.classList.add('fa-pause');
      }
      cardMusic.classList.add('playing-glow');
      if (musicDiscIcon) musicDiscIcon.classList.add('spin');
      showToast('开始播放音乐：激发毛玻璃发丝色彩流光律动');
    } else {
      if (playMainBtn) playMainBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
      if (diPlayBtn) {
        diPlayBtn.classList.remove('fa-pause');
        diPlayBtn.classList.add('fa-play');
      }
      cardMusic.classList.remove('playing-glow');
      if (musicDiscIcon) musicDiscIcon.classList.remove('spin');
      showToast('音乐已暂停');
    }
  }

  if (playMainBtn) playMainBtn.addEventListener('click', toggleMusicPlayback);
  if (diPlayBtn) diPlayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMusicPlayback();
  });

  // Music Progress Bar Click Interactive
  const progressBarContainer = document.querySelector('.progress-bar-container');
  if (progressBarContainer) {
    progressBarContainer.addEventListener('click', (e) => {
      const progressBar = progressBarContainer.querySelector('.progress-bar');
      const progressFill = progressBarContainer.querySelector('.progress-fill');
      const timeStamps = progressBarContainer.querySelectorAll('.time-stamps span');

      const rect = progressBar.getBoundingClientRect();
      let pct = ((e.clientX - rect.left) / rect.width) * 100;
      pct = Math.max(0, Math.min(100, pct));
      progressFill.style.width = `${pct}%`;

      const totalSec = 243; // 4:03
      const currentSec = Math.round((pct / 100) * totalSec);
      const mins = Math.floor(currentSec / 60);
      const secs = currentSec % 60;
      timeStamps[0].textContent = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
      showToast(`已跳转播放进度至: ${timeStamps[0].textContent}`);
    });
  }

  // Control Center Hyper-Responsive Vertical Glass Slider Engine (Brightness & Volume)
  function initVerticalGlassSlider(trackId, isVolume) {
    const track = document.getElementById(trackId);
    if (!track) return;

    const container = track.closest('.glass-slider-container');
    const fill = track.querySelector('.glass-slider-fill');
    const valText = container ? container.querySelector('.slider-val') : null;
    const icon = track.querySelector('.glass-slider-icon i');

    let isSliding = false;

    function updateSliderPosition(clientY) {
      const rect = track.getBoundingClientRect();
      // Height fills from bottom to top in vertical slider
      let pct = ((rect.bottom - clientY) / rect.height) * 100;
      pct = Math.max(0, Math.min(100, Math.round(pct)));

      if (fill) fill.style.height = `${pct}%`;
      if (valText) valText.textContent = `${pct}%`;

      if (isVolume && icon) {
        if (pct === 0) {
          icon.className = 'fa-solid fa-volume-xmark';
        } else if (pct < 35) {
          icon.className = 'fa-solid fa-volume-low';
        } else {
          icon.className = 'fa-solid fa-volume-high';
        }
      } else if (!isVolume && icon) {
        if (pct === 0) {
          icon.style.opacity = '0.4';
        } else {
          icon.style.opacity = '1';
        }
      }
    }

    track.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      e.preventDefault();
      isSliding = true;
      track.setPointerCapture(e.pointerId);
      updateSliderPosition(e.clientY);
      track.classList.add('active-sliding');
    });

    track.addEventListener('pointermove', (e) => {
      if (!isSliding) return;
      e.stopPropagation();
      e.preventDefault();
      updateSliderPosition(e.clientY);
    });

    function stopSliding(e) {
      if (!isSliding) return;
      isSliding = false;
      try { track.releasePointerCapture(e.pointerId); } catch(err) {}
      track.classList.remove('active-sliding');
      const finalVal = valText ? valText.textContent : '';
      showToast(`控制中心${isVolume ? '音量' : '屏幕亮度'}已调节至: ${finalVal}`);
    }

    track.addEventListener('pointerup', stopSliding);
    track.addEventListener('pointercancel', stopSliding);
  }

  initVerticalGlassSlider('brightness-track', false);
  initVerticalGlassSlider('volume-track', true);

  // Interactive Connectivity Toggles (Control Center Wi-Fi, Bluetooth, AirDrop)
  const toggleRows = document.querySelectorAll('.toggle-row');
  toggleRows.forEach(row => {
    row.addEventListener('click', () => {
      row.classList.toggle('active');
      const label = row.querySelector('.toggle-label').textContent;
      const isActive = row.classList.contains('active');
      showToast(`${label}: ${isActive ? '已开启' : '已关闭'}`);
    });
  });

  // 6. macOS Frosted Context Menu Engine
  const contextMenu = document.getElementById('glass-context-menu');
  let contextTargetCard = null;

  document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    contextTargetCard = e.target.closest('.glass-card');

    let x = e.clientX;
    let y = e.clientY;

    if (x + 240 > window.innerWidth) x = window.innerWidth - 245;
    if (y + 200 > window.innerHeight) y = window.innerHeight - 205;

    contextMenu.style.left = `${x}px`;
    contextMenu.style.top = `${y}px`;
    contextMenu.classList.add('show');
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#glass-context-menu')) {
      contextMenu.classList.remove('show');
    }
  });

  // Keyboard Shortcuts (Escape to dismiss context menu)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      contextMenu.classList.remove('show');
    }
  });

  document.getElementById('ctx-pulse').addEventListener('click', () => {
    if (cardMusic) cardMusic.classList.toggle('playing-glow');
    showToast('已触发边缘发丝彩光脉冲');
  });

  document.getElementById('ctx-reset-pos').addEventListener('click', () => {
    document.getElementById('toggle-layer-mode').click();
  });

  document.getElementById('ctx-copy').addEventListener('click', () => {
    document.getElementById('btn-copy-css').click();
  });

  // Interactive Glass Sliders (Control Center Volume/Brightness)
  setupGlassSlider('brightness-track', (val) => {
    showToast(`亮度已调节为: ${Math.round(val)}%`);
  });

  setupGlassSlider('volume-track', (val) => {
    showToast(`音量已调节为: ${Math.round(val)}%`);
  });

  function setupGlassSlider(id, callback) {
    const track = document.getElementById(id);
    if (!track) return;
    const fill = track.querySelector('.glass-slider-fill');
    const valText = track.parentElement.querySelector('.slider-val');

    let isSliding = false;

    const updateSlider = (e) => {
      const rect = track.getBoundingClientRect();
      let heightPct = ((rect.bottom - e.clientY) / rect.height) * 100;
      heightPct = Math.max(0, Math.min(100, heightPct));
      fill.style.height = `${heightPct}%`;
      if (valText) valText.textContent = `${Math.round(heightPct)}%`;
      if (callback) callback(heightPct);
    };

    track.addEventListener('mousedown', (e) => {
      isSliding = true;
      updateSlider(e);
    });

    document.addEventListener('mousemove', (e) => {
      if (isSliding) updateSlider(e);
    });

    document.addEventListener('mouseup', () => {
      isSliding = false;
    });
  }

  // Dynamic Island (Fixed Header Pill)
  const dynamicIsland = document.getElementById('dynamic-island');

  // Real-time Parameters Customizer Inspector Logic
  const inputBlur = document.getElementById('input-blur');
  const inputSaturate = document.getElementById('input-saturate');
  const inputOpacity = document.getElementById('input-opacity');
  const inputBorder = document.getElementById('input-border');

  const valBlur = document.getElementById('val-blur');
  const valSaturate = document.getElementById('val-saturate');
  const valOpacity = document.getElementById('val-opacity');
  const valBorder = document.getElementById('val-border');

  inputBlur.addEventListener('input', (e) => {
    const val = e.target.value;
    valBlur.textContent = `${val}px`;
    document.documentElement.style.setProperty('--glass-blur', `${val}px`);
    updateCodeSnippet();
  });

  inputSaturate.addEventListener('input', (e) => {
    const val = e.target.value;
    valSaturate.textContent = `${val}%`;
    document.documentElement.style.setProperty('--glass-saturate', `${val}%`);
    updateCodeSnippet();
  });

  inputOpacity.addEventListener('input', (e) => {
    const val = e.target.value;
    valOpacity.textContent = `${val}%`;
    document.documentElement.style.setProperty('--glass-bg-opacity', (val / 100).toFixed(2));
    updateCodeSnippet();
  });

  if (inputBorder) {
    inputBorder.addEventListener('input', (e) => {
      const val = (e.target.value / 100).toFixed(2);
      if (valBorder) valBorder.textContent = val;
      document.documentElement.style.setProperty('--glass-specular-opacity', val);
      updateCodeSnippet();
    });
  }

  // Customizer Toggles
  const toggleParallaxBtn = document.getElementById('toggle-parallax');
  toggleParallaxBtn.addEventListener('click', () => {
    enableParallax = !enableParallax;
    toggleParallaxBtn.classList.toggle('active');
    showToast(enableParallax ? '已开启 VisionOS 3D 视差浮动' : '已关闭 3D 视差浮动');
  });

  const toggleSpecularBtn = document.getElementById('toggle-specular');
  toggleSpecularBtn.addEventListener('click', () => {
    enableSpecular = !enableSpecular;
    toggleSpecularBtn.classList.toggle('active');
    showToast(enableSpecular ? '已开启边缘光泽跟随' : '已关闭边缘光泽跟随');
  });

  const toggleTiltBtn = document.getElementById('toggle-tilt');
  toggleTiltBtn.addEventListener('click', () => {
    enableTilt = !enableTilt;
    toggleTiltBtn.classList.toggle('active');
    if (!enableTilt) {
      glassCards.forEach(c => c.style.transform = 'none');
    }
    showToast(enableTilt ? '已开启 3D 物理倾斜' : '已关闭 3D 物理倾斜');
  });

  document.getElementById('reset-params').addEventListener('click', () => {
    inputBlur.value = 32;
    inputSaturate.value = 190;
    inputOpacity.value = 18;
    if (inputBorder) inputBorder.value = 65;
    
    valBlur.textContent = '32px';
    valSaturate.textContent = '190%';
    valOpacity.textContent = '18%';
    if (valBorder) valBorder.textContent = '0.65';

    document.documentElement.style.setProperty('--glass-blur', '32px');
    document.documentElement.style.setProperty('--glass-saturate', '190%');
    document.documentElement.style.setProperty('--glass-bg-opacity', '0.18');
    document.documentElement.style.setProperty('--glass-specular-opacity', '0.65');

    // Reset card inline position, width and height to symmetrical default grid
    glassCards.forEach(card => {
      card.style.position = '';
      card.style.left = '';
      card.style.top = '';
      card.style.width = '';
      card.style.height = '';
      card.style.gridArea = '';
      card.style.zIndex = '';
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
    });
    
    updateCodeSnippet();
    showToast('参数与所有卡片尺寸位置已重置为苹果对称标准');
  });

  // Terminal Interactive Command Simulator Engine
  const termOutput = document.getElementById('terminal-output');
  const btnTermBuild = document.getElementById('btn-term-build');
  const btnTermTest = document.getElementById('btn-term-test');
  const btnTermClear = document.getElementById('btn-term-clear');

  if (btnTermBuild && termOutput) {
    btnTermBuild.addEventListener('click', (e) => {
      e.stopPropagation();
      const line1 = document.createElement('div');
      line1.className = 'terminal-line';
      line1.innerHTML = `<span class="term-prompt">user@macbook-pro ~ %</span> <span class="term-cmd">npx agy build --release</span>`;
      
      const line2 = document.createElement('div');
      line2.className = 'terminal-line term-success';
      line2.innerHTML = `✔ Compiling SpecularPhysics.metal [100%]`;
      
      const line3 = document.createElement('div');
      line3.className = 'terminal-line term-info';
      line3.innerHTML = `✨ Apple Liquid Glass Bundle v2.0 optimized (7 cards rendered at 60FPS)`;

      termOutput.appendChild(line1);
      termOutput.appendChild(line2);
      termOutput.appendChild(line3);
      termOutput.scrollTop = termOutput.scrollHeight;
      showToast('终端指令 `agy build` 执行成功');
    });
  }

  if (btnTermTest && termOutput) {
    btnTermTest.addEventListener('click', (e) => {
      e.stopPropagation();
      const line1 = document.createElement('div');
      line1.className = 'terminal-line';
      line1.innerHTML = `<span class="term-prompt">user@macbook-pro ~ %</span> <span class="term-cmd">npx agy test --all</span>`;

      const line2 = document.createElement('div');
      line2.className = 'terminal-line term-success';
      line2.innerHTML = `PASS GlassMaterialEngineTests (0.3ms) • 12 passed`;

      termOutput.appendChild(line1);
      termOutput.appendChild(line2);
      termOutput.scrollTop = termOutput.scrollHeight;
      showToast('单元测试套件全部通过');
    });
  }

  if (btnTermClear && termOutput) {
    btnTermClear.addEventListener('click', (e) => {
      e.stopPropagation();
      termOutput.innerHTML = '';
      showToast('终端控制台已清空');
    });
  }

  // Finder Interactive File Items Selection
  const finderFileItems = document.querySelectorAll('.finder-file-item');
  const finderStatusbar = document.querySelector('.finder-statusbar span');
  finderFileItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      finderFileItems.forEach(f => f.classList.remove('active'));
      item.classList.add('active');
      const name = item.querySelector('.file-name').textContent;
      if (finderStatusbar) {
        finderStatusbar.textContent = `已选中“${name}”，可用 482.5 GB / 1 TB`;
      }
    });
  });

  // Expansion Direction Mode Switcher (Downward vs Rightward Flyout Panel)
  const btnModeDown = document.getElementById('btn-mode-down');
  const btnModeRight = document.getElementById('btn-mode-right');
  let expandDirection = 'down'; // 'down' or 'right'

  if (btnModeDown && btnModeRight) {
    btnModeDown.addEventListener('click', (e) => {
      e.stopPropagation();
      expandDirection = 'down';
      btnModeDown.classList.add('active');
      btnModeRight.classList.remove('active');
      document.querySelectorAll('.app-setting-l1').forEach(l1 => {
        l1.classList.remove('mode-flyout');
      });
      showToast('展开模式已切换为：“向下折叠”');
    });

    btnModeRight.addEventListener('click', (e) => {
      e.stopPropagation();
      expandDirection = 'right';
      btnModeRight.classList.add('active');
      btnModeDown.classList.remove('active');
      document.querySelectorAll('.app-setting-l1').forEach(l1 => {
        l1.classList.add('mode-flyout');
      });
      showToast('展开模式已切换为：“向右横向飞出面板”');
    });
  }

  // macOS Pro App 3-Level Settings Accordion & Interactive Controls
  const appSettingL1List = document.querySelectorAll('.app-setting-l1');
  appSettingL1List.forEach(l1 => {
    const headerL1 = l1.querySelector('.app-setting-header-l1');
    if (headerL1) {
      headerL1.addEventListener('click', (e) => {
        e.stopPropagation();
        const subL2 = l1.querySelector('.app-setting-sub-l2');
        const arrow = l1.querySelector('.app-setting-arrow');
        const isOpen = l1.classList.contains('open');

        if (isOpen) {
          l1.classList.remove('open');
          if (subL2) subL2.style.display = 'none';
          if (arrow) arrow.style.transform = 'rotate(0deg)';
        } else {
          l1.classList.add('open');
          if (subL2) subL2.style.display = 'flex';
          if (arrow) arrow.style.transform = expandDirection === 'right' ? 'rotate(-90deg)' : 'rotate(90deg)';
        }
      });
    }
  });

  const appSettingL2List = document.querySelectorAll('.app-setting-l2');
  appSettingL2List.forEach(l2 => {
    const headerL2 = l2.querySelector('.app-setting-header-l2');
    if (headerL2) {
      headerL2.addEventListener('click', (e) => {
        e.stopPropagation();
        const subL3 = l2.querySelector('.app-setting-sub-l3');
        const arrow = l2.querySelector('.app-setting-arrow');
        const isOpen = l2.classList.contains('open');

        if (isOpen) {
          l2.classList.remove('open');
          if (subL3) subL3.style.display = 'none';
          if (arrow) arrow.style.transform = 'rotate(0deg)';
        } else {
          l2.classList.add('open');
          if (subL3) subL3.style.display = 'flex';
          if (arrow) arrow.style.transform = 'rotate(90deg)';
        }
      });
    }
  });

  // Level 3 IOR Range Slider & Material Pills
  const inputIor = document.getElementById('input-ior');
  const valIorDisplay = document.getElementById('val-ior-display');
  if (inputIor && valIorDisplay) {
    inputIor.addEventListener('input', (e) => {
      e.stopPropagation();
      const v = (e.target.value / 100).toFixed(2);
      valIorDisplay.textContent = v;
    });
  }

  const l3PillGroup = document.querySelectorAll('.l3-pill');
  l3PillGroup.forEach(pill => {
    pill.addEventListener('click', (e) => {
      e.stopPropagation();
      l3PillGroup.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      showToast(`折射材质已切换为：“${pill.textContent}”`);
    });
  });

  // Card 12 Logic: Clean Click-vs-Drag Discriminator & Zero-Jump Coordinates
  const btnMagicCollapse = document.getElementById('btn-magic-collapse');
  const cardCollapse = document.getElementById('card-collapse');
  const motionPillList = document.querySelectorAll('.motion-pill');

  let collapsePressX = 0;
  let collapsePressY = 0;

  if (cardCollapse) {
    cardCollapse.addEventListener('mousedown', (e) => {
      collapsePressX = e.clientX;
      collapsePressY = e.clientY;
    });

    cardCollapse.addEventListener('mouseup', (e) => {
      // Only trigger collapse/expand if mouse moved <= 4px (Clean Click)
      const dx = Math.abs(e.clientX - collapsePressX);
      const dy = Math.abs(e.clientY - collapsePressY);

      if (dx <= 4 && dy <= 4) {
        // Was a clean click on button or collapsed sphere -> Toggle!
        if (e.target.closest('#btn-magic-collapse') || cardCollapse.classList.contains('is-collapsed')) {
          toggleCollapseCard();
        }
      }
    });
  }

  function toggleCollapseCard() {
    if (!cardCollapse) return;

    const isNowCollapsed = cardCollapse.classList.toggle('is-collapsed');
    const icon = btnMagicCollapse ? btnMagicCollapse.querySelector('.collapse-icon') : null;

    if (isNowCollapsed) {
      // If card was already dragged to absolute position, shift left & top smoothly to align 36px sphere over button
      if (cardCollapse.style.position === 'absolute') {
        const oldL = parseFloat(cardCollapse.style.left) || 0;
        const oldT = parseFloat(cardCollapse.style.top) || 0;
        cardCollapse.dataset.savedDragL = oldL;
        cardCollapse.dataset.savedDragT = oldT;
        cardCollapse.style.left = `${oldL + 330}px`;
        cardCollapse.style.top = `${oldT + 14}px`;
        cardCollapse.style.width = '36px';
        cardCollapse.style.height = '36px';
      }

      if (icon) icon.className = 'fa-solid fa-up-right-and-down-left-from-center collapse-icon';
      showToast('卡片已收缩为 36px 浮动单球（按住拖拽 / 点击展开）');
    } else {
      // Expanding out from current sphere position!
      if (window.innerWidth <= 768) {
        cardCollapse.style.width = '';
        cardCollapse.style.height = '';
      } else if (cardCollapse.style.position === 'absolute' && cardCollapse.dataset.savedDragL) {
        const sphereL = parseFloat(cardCollapse.style.left) || 0;
        const sphereT = parseFloat(cardCollapse.style.top) || 0;
        cardCollapse.style.left = `${sphereL - 330}px`;
        cardCollapse.style.top = `${sphereT - 14}px`;
        cardCollapse.style.width = '380px';
        cardCollapse.style.height = '460px';
      } else {
        cardCollapse.style.width = '380px';
        cardCollapse.style.height = '460px';
      }

      if (icon) icon.className = 'fa-solid fa-down-left-and-up-right-to-center collapse-icon';
      showToast('卡片已平滑展开为完整视窗');
    }
  }

  // 6 Motion Effect Presets Switcher
  motionPillList.forEach(pill => {
    pill.addEventListener('click', (e) => {
      e.stopPropagation();
      motionPillList.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      const mode = pill.dataset.motion || 'spring';
      cardCollapse.classList.remove('motion-spring', 'motion-morph', 'motion-whirl', 'motion-slingshot', 'motion-quantum', 'motion-pulse');
      cardCollapse.classList.add(`motion-${mode}`);

      showToast(`收放动效已切换为：“${pill.textContent.trim()}”`);
    });
  });

  // Safari Interactive Tab Switcher
  const safariTabs = document.querySelectorAll('.safari-tab');
  safariTabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.stopPropagation();
      safariTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      showToast(`已切换至 Safari 标签页：“${tab.querySelector('span').textContent}”`);
    });
  });
    
    updateCodeSnippet();
    showToast('参数与所有卡片尺寸位置已重置为苹果对称标准');
  });

  // Code Snippet Updater
  function updateCodeSnippet() {
    const codeElem = document.getElementById('code-output');
    if (!codeElem) return;
    const blur = inputBlur.value;
    const sat = inputSaturate.value;
    const opacity = (inputOpacity.value / 100).toFixed(2);
    const border = inputBorder ? (inputBorder.value / 100).toFixed(2) : '0.65';

    codeElem.textContent = `/* 苹果规范 Apple Liquid Glass Dynamic CSS */
.apple-frosted-glass {
  background: rgba(255, 255, 255, ${opacity});
  backdrop-filter: blur(${blur}px) saturate(${sat}%) contrast(105%);
  -webkit-backdrop-filter: blur(${blur}px) saturate(${sat}%) contrast(105%);
  border-radius: 28px;
  border: 1px solid rgba(255, 255, 255, 0.28);
  box-shadow: 
    0 30px 60px rgba(0, 0, 0, 0.32),
    inset 0 1.5px 1px rgba(255, 255, 255, ${border}),
    inset 0 -1.5px 2px rgba(0, 0, 0, 0.25);
}`;
  }

  // Copy CSS Button with Cross-Browser Fallback
  document.getElementById('btn-copy-css').addEventListener('click', () => {
    const code = document.getElementById('code-output').textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(() => {
        showToast('CSS 代码已复制到剪贴板！');
      }).catch(() => {
        fallbackCopyText(code);
      });
    } else {
      fallbackCopyText(code);
    }
  });

  function fallbackCopyText(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      showToast('CSS 代码已复制到剪贴板！');
    } catch (err) {
      showToast('复制失败，请手动选择复制');
    }
    document.body.removeChild(textArea);
  }

  // 7. Apple Switches & Interactive Controls Laboratory JS Logic
  // iOS Spring Toggles
  const toggleTrueTone = document.getElementById('toggle-truetone');
  const toggleNightShift = document.getElementById('toggle-nightshift');
  const toggleProMotion = document.getElementById('toggle-promotion');

  if (toggleTrueTone) {
    toggleTrueTone.addEventListener('change', (e) => {
      showToast(`原彩显示 (True Tone): ${e.target.checked ? '已开启' : '已关闭'}`);
    });
  }

  if (toggleNightShift) {
    toggleNightShift.addEventListener('change', (e) => {
      showToast(`夜览模式 (Night Shift): ${e.target.checked ? '已开启' : '已关闭'}`);
    });
  }

  if (toggleProMotion) {
    toggleProMotion.addEventListener('change', (e) => {
      showToast(`ProMotion (120Hz): ${e.target.checked ? '已启用高帧率渲染' : '已降频节能'}`);
    });
  }

  // macOS Segmented Control Indicator Slider
  const segmentBtns = document.querySelectorAll('.segment-btn');
  const segmentIndicator = document.getElementById('segment-indicator');

  segmentBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      segmentBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const index = parseInt(btn.dataset.index || 0);
      if (segmentIndicator) {
        segmentIndicator.style.transform = `translateX(${index * 100}%)`;
      }

      showToast(`外观主题模式已设为: ${btn.textContent.trim()}`);
    });
  });

  // VisionOS Radio Pills
  const radioPills = document.querySelectorAll('.radio-pill');
  radioPills.forEach(pill => {
    pill.addEventListener('click', () => {
      radioPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      showToast(`切换 VisionOS 性能模式: ${pill.textContent.trim()}`);
    });
  });

  // Stepper Dial (+ / -)
  const stepperMinus = document.getElementById('stepper-minus');
  const stepperPlus = document.getElementById('stepper-plus');
  const stepperVal = document.getElementById('stepper-val');
  let currentRadius = 28;

  if (stepperMinus && stepperPlus) {
    stepperMinus.addEventListener('click', () => {
      if (currentRadius > 12) {
        currentRadius -= 4;
        updateRadius();
      }
    });

    stepperPlus.addEventListener('click', () => {
      if (currentRadius < 44) {
        currentRadius += 4;
        updateRadius();
      }
    });
  }

  function updateRadius() {
    if (stepperVal) stepperVal.textContent = `${currentRadius}px`;
    document.documentElement.style.setProperty('--squircle-radius', `${currentRadius}px`);
    showToast(`毛玻璃曲率圆角调节为: ${currentRadius}px`);
  }

  // Glass Haptic Ripple Button
  const hapticBtn = document.getElementById('haptic-ripple-btn');
  if (hapticBtn) {
    hapticBtn.addEventListener('click', function(e) {
      const rect = this.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const ripple = document.createElement('span');
      ripple.classList.add('ripple-wave');
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      ripple.style.width = `${Math.max(rect.width, rect.height)}px`;
      ripple.style.height = `${Math.max(rect.width, rect.height)}px`;

      this.appendChild(ripple);

      setTimeout(() => {
        ripple.remove();
      }, 600);

      showToast('激发苹果触感波纹涟漪 (Haptic Feedback Wave)');
    });
  }

  // 2-Level Nested System Settings Accordion Listener
  document.querySelectorAll('.menu-header-l1').forEach(header => {
    header.addEventListener('click', (e) => {
      e.stopPropagation();
      const parent = header.closest('.menu-item-l1');
      if (parent) {
        parent.classList.toggle('open');
      }
    });
  });

  document.querySelectorAll('.menu-item-l2').forEach(item => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      document.querySelectorAll('.menu-item-l2').forEach(el => el.classList.remove('active'));
      item.classList.add('active');
    });
  });

  // 3-Level File Explorer Tree Node Accordion Listener
  document.querySelectorAll('.tree-header-l1, .tree-header-l2').forEach(header => {
    header.addEventListener('click', (e) => {
      e.stopPropagation();
      const parent = header.closest('.tree-node-l1, .tree-node-l2');
      if (parent) {
        parent.classList.toggle('open');
        const arrow = header.querySelector('.tree-arrow');
        const folder = header.querySelector('.folder-icon');
        const sub = parent.querySelector(':scope > .tree-sub-l2, :scope > .tree-sub-l3');

        const isOpen = parent.classList.contains('open');
        if (sub) sub.style.display = isOpen ? 'flex' : 'none';
        if (arrow) arrow.className = isOpen ? 'fa-solid fa-chevron-down tree-arrow' : 'fa-solid fa-chevron-right tree-arrow';
        if (folder) folder.className = isOpen ? 'fa-solid fa-folder-open folder-icon' : 'fa-solid fa-folder folder-icon';
      }
    });
  });

  document.querySelectorAll('.tree-leaf-l3').forEach(leaf => {
    leaf.addEventListener('click', (e) => {
      e.stopPropagation();
      document.querySelectorAll('.tree-leaf-l3').forEach(el => el.classList.remove('active'));
      leaf.classList.add('active');
      const filename = leaf.querySelector('span').textContent;
      showToast(`已选择空间文件: ${filename}`);
    });
  });

  // Infinite Spatial Canvas & Viewport Panning / Zoom Physics Engine
  const workspaceEl = document.getElementById('playground-workspace') || document.querySelector('.playground-workspace');
  const btnZoomIn = document.getElementById('btn-zoom-in');
  const btnZoomOut = document.getElementById('btn-zoom-out');
  const btnResetCanvas = document.getElementById('btn-reset-canvas');
  const hudZoomVal = document.getElementById('hud-zoom-val');

  let canvasPanX = 20;
  let canvasPanY = 20;
  let canvasScale = 1;
  let isCanvasPanning = false;
  let startPanMouseX = 0;
  let startPanMouseY = 0;

  function applyCanvasTransform() {
    if (!workspaceEl) return;
    if (window.innerWidth <= 768) {
      workspaceEl.style.transform = 'none';
      if (hudZoomVal) hudZoomVal.textContent = '100%';
      return;
    }
    workspaceEl.style.transform = `translate3d(${canvasPanX}px, ${canvasPanY}px, 0px) scale(${canvasScale})`;
    if (hudZoomVal) hudZoomVal.textContent = `${Math.round(canvasScale * 100)}%`;
  }

  window.addEventListener('resize', applyCanvasTransform);
  applyCanvasTransform();

  // 1. Wheel Zoom & Touchpad Pinch-to-zoom
  document.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) {
      e.preventDefault();
      const zoomFactor = e.deltaY < 0 ? 1.08 : 0.92;
      canvasScale = Math.max(0.35, Math.min(2.2, canvasScale * zoomFactor));
      applyCanvasTransform();
    }
  }, { passive: false });

  // 2. HUD Controls (Zoom In, Zoom Out, Reset)
  if (btnZoomIn) {
    btnZoomIn.addEventListener('click', () => {
      canvasScale = Math.min(2.2, canvasScale + 0.15);
      applyCanvasTransform();
    });
  }

  if (btnZoomOut) {
    btnZoomOut.addEventListener('click', () => {
      canvasScale = Math.max(0.35, canvasScale - 0.15);
      applyCanvasTransform();
    });
  }

  if (btnResetCanvas) {
    btnResetCanvas.addEventListener('click', () => {
      canvasPanX = 20;
      canvasPanY = 20;
      canvasScale = 1;
      applyCanvasTransform();
      showToast('视界与无限画布已居中复位');
    });
  }

  // Universal Bottom Customizer Dock Collapsible Listener (Fixed Sphere Morphing with 300ms Debounce)
  const customizerFooter = document.getElementById('customizer-footer');
  const collapsedDockIcon = document.getElementById('collapsed-dock-icon');
  const btnToggleDock = document.getElementById('btn-toggle-dock');
  let lastDockToggleTime = 0;

  function toggleFooterDock(e) {
    if (e) {
      if (e.stopPropagation) e.stopPropagation();
    }
    const now = Date.now();
    if (now - lastDockToggleTime < 300) return; // Prevent double-trigger within 300ms
    lastDockToggleTime = now;

    if (!customizerFooter) return;

    const isCurrentlyCollapsed = customizerFooter.classList.contains('is-collapsed');
    if (isCurrentlyCollapsed) {
      customizerFooter.classList.remove('is-collapsed');
      customizerFooter.classList.remove('is-mobile-collapsed');
      showToast('极光控制台已展开');
    } else {
      customizerFooter.classList.add('is-collapsed');
      customizerFooter.classList.add('is-mobile-collapsed');
      showToast('极光控制台已收起至右下角');
    }
  }

  if (collapsedDockIcon) {
    collapsedDockIcon.addEventListener('click', toggleFooterDock);
  }

  if (btnToggleDock) {
    btnToggleDock.addEventListener('click', toggleFooterDock);
  }

  if (customizerFooter) {
    customizerFooter.addEventListener('click', (e) => {
      if (customizerFooter.classList.contains('is-collapsed')) {
        toggleFooterDock(e);
      }
    });
  }

  // Stop propagation on customizer inputs so range slider dragging never triggers canvas panning
  document.querySelectorAll('input[type="range"], .customizer-bar-glass, .customizer-group, .customizer-switches, .collapsed-dock-icon, .btn-collapse-dock').forEach(el => {
    el.addEventListener('mousedown', (e) => e.stopPropagation());
    el.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
  });

  // 3. Canvas Background Panning (Mouse Drag / Touch Drag on Empty Background)
  document.addEventListener('mousedown', (e) => {
    if (e.target.closest('button, input, select, textarea, a, label, footer, .glass-card, .navbar-glass, .customizer-bar-glass, .customizer-group, .customizer-switches, .collapsed-dock-icon, .btn-collapse-dock, .canvas-control-hud, .top-control-bar, .settings-toolbar, .glass-subcard, .setting-item, .glass-slider-track, .glass-btn, .tint-swatch, .preset-btn, .icon-btn, .switch-toggle, .segmented-item, .tab-btn, .stepper-btn')) {
      return;
    }
    isCanvasPanning = true;
    startPanMouseX = e.clientX - canvasPanX;
    startPanMouseY = e.clientY - canvasPanY;
    if (workspaceEl) workspaceEl.classList.add('canvas-panning');
  });

  document.addEventListener('mousemove', (e) => {
    if (!isCanvasPanning) return;
    canvasPanX = e.clientX - startPanMouseX;
    canvasPanY = e.clientY - startPanMouseY;
    applyCanvasTransform();
  });

  document.addEventListener('mouseup', () => {
    if (isCanvasPanning) {
      isCanvasPanning = false;
      if (workspaceEl) workspaceEl.classList.remove('canvas-panning');
    }
  });

  // Mobile Touch Canvas Panning & Touch Gestures
  let touchStartDist = 0;
  let initialScale = 1;

  document.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      touchStartDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      initialScale = canvasScale;
    } else if (e.touches.length === 1) {
      if (e.target.closest('button, input, select, textarea, a, label, footer, .glass-card, .navbar-glass, .customizer-bar-glass, .customizer-group, .customizer-switches, .collapsed-dock-icon, .btn-collapse-dock, .canvas-control-hud, .top-control-bar, .settings-toolbar, .glass-subcard, .setting-item, .glass-slider-track, .glass-btn, .tint-swatch, .preset-btn, .icon-btn, .switch-toggle, .segmented-item, .tab-btn, .stepper-btn')) {
        return;
      }
      isCanvasPanning = true;
      startPanMouseX = e.touches[0].clientX - canvasPanX;
      startPanMouseY = e.touches[0].clientY - canvasPanY;
    }
  }, { passive: true });

  document.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && touchStartDist > 0) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      canvasScale = Math.max(0.35, Math.min(2.2, initialScale * (dist / touchStartDist)));
      applyCanvasTransform();
    } else if (e.touches.length === 1 && isCanvasPanning) {
      canvasPanX = e.touches[0].clientX - startPanMouseX;
      canvasPanY = e.touches[0].clientY - startPanMouseY;
      applyCanvasTransform();
    }
  }, { passive: true });

  document.addEventListener('touchend', () => {
    isCanvasPanning = false;
    touchStartDist = 0;
  });

  // Toast Notification Helper
  function showToast(message) {
    const toast = document.getElementById('toast');
    const toastText = document.getElementById('toast-text');
    toastText.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 2500);
  }
