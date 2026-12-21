import React, { useEffect, useRef, useState } from 'react';

const BRAND_LETTERS = 'KEERTHANA'.split('');
const ROPE_SEGMENTS = 22;

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export default function ZeroGHeroCanvas({ resetSignal, onTelemetry }) {
  const canvasRef = useRef(null);
  const resetRef = useRef(null);
  const [cursorMode, setCursorMode] = useState('default'); // 'default' | 'hover' | 'grab'

  useEffect(() => {
    if (resetSignal > 0 && resetRef.current) {
      resetRef.current();
    }
  }, [resetSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = canvas.clientWidth || window.innerWidth;
    let height = canvas.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let stars = [];
    let dust = [];
    let letters = [];
    let rope = [];

    const pod = {
      x: 84,
      y: height * 0.24,
      vx: 1.1,
      vy: 0.35,
      angle: 0.14,
      angVel: 0.008,
      radius: 22,
      grabbed: false,
      grabOffsetX: 0,
      grabOffsetY: 0,
      pointerHistory: [],
    };

    const anchor = {
      x: 42,
      y: 0,
    };

    let segmentLen = 18;
    let maxTetherPx = 420;
    let rafId = null;
    let time = 0;
    let lastTelemetryPush = 0;

    function initScene() {
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isCompact = width < 768;
      anchor.x = isCompact ? 24 : Math.max(width * 0.03, 32);
      anchor.y = -4;

      pod.radius = isCompact ? 16 : 21;
      maxTetherPx = isCompact
        ? Math.min(width * 0.32, 160)
        : Math.min(width * 0.2, height * 0.28, 195);
      segmentLen = maxTetherPx / ROPE_SEGMENTS;

      // Twinkling stars
      stars = Array.from({ length: isCompact ? 55 : 95 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.55 + 0.35,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.025 + 0.008,
        tint: Math.random() > 0.8 ? '#38BDF8' : Math.random() > 0.88 ? '#FF9F43' : '#F3F6FB',
      }));

      // Drifting space dust motes
      dust = Array.from({ length: isCompact ? 18 : 32 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.2 + 0.8,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.22,
        alpha: Math.random() * 0.25 + 0.08,
      }));

      // Larger KEERTHANA tumbling letters strictly bounded to the dark left zone so they never disturb the portrait
      const containerLeft = Math.max((width - 1240) * 0.5, 24) + 32;
      const safeRightEdge = isCompact ? width - 24 : width * 0.44;
      const safeSpan = Math.max(safeRightEdge - containerLeft, 200);
      const letterFontSize = isCompact
        ? clamp(width * 0.085, 28, 44)
        : clamp(Math.min(width * 0.045, safeSpan / 7.2), 28, 56);
      const spacing = letterFontSize * 0.78;
      const totalWordWidth = (BRAND_LETTERS.length - 1) * spacing;
      const startX = isCompact
        ? (width - totalWordWidth) * 0.5
        : containerLeft + letterFontSize * 0.35;
      const baseY = isCompact ? height * 0.17 : height * 0.22;

      letters = BRAND_LETTERS.map((char, index) => ({
        char,
        homeX: startX + index * spacing,
        homeY: baseY,
        x: startX + index * spacing,
        y: baseY,
        vx: 0,
        vy: 0,
        angle: 0,
        angVel: 0,
        fontSize: letterFontSize,
        radius: letterFontSize * 0.4,
        hitGlow: 0,
      }));

      // Position compact camera hanging cleanly in the top-left corner on a shorter thread
      pod.x = isCompact ? 48 : Math.max(width * 0.055, 68);
      pod.y = isCompact ? height * 0.16 : height * 0.18;
      pod.vx = 0.75;
      pod.vy = 0.25;
      pod.angle = 0.1;
      pod.angVel = 0.005;
      pod.grabbed = false;

      // Initialize Verlet rope nodes with a tight, neat zero-G curve from top-left corner
      rope = Array.from({ length: ROPE_SEGMENTS + 1 }, (_, i) => {
        const t = i / ROPE_SEGMENTS;
        const curl = Math.sin(t * Math.PI * 1.8) * 7;
        const x = anchor.x + (pod.x - anchor.x) * t + curl;
        const y = anchor.y + (pod.y - anchor.y) * t + Math.sin(t * Math.PI) * 6;
        return { x, y, oldX: x, oldY: y };
      });
    }

    resetRef.current = () => {
      letters.forEach((l) => {
        l.vx = (l.homeX - l.x) * 0.08;
        l.vy = (l.homeY - l.y) * 0.08;
        l.angVel = -l.angle * 0.1;
        l.hitGlow = 0.8;
      });
      pod.vx = -3.8;
      pod.vy = -1.2;
      pod.angVel = 0.04;
    };

    initScene();

    // Pointer Helpers (Grab + Throw)
    function getPointerPos(event) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };
    }

    function onPointerDown(event) {
      const pos = getPointerPos(event);
      const dx = pos.x - pod.x;
      const dy = pos.y - pod.y;
      const dist = Math.hypot(dx, dy);

      // Generous grab hitbox so grabbing feels effortless
      if (dist <= pod.radius * 2.1) {
        pod.grabbed = true;
        pod.grabOffsetX = dx;
        pod.grabOffsetY = dy;
        pod.vx = 0;
        pod.vy = 0;
        pod.pointerHistory = [{ x: pos.x, y: pos.y, t: performance.now() }];
        setCursorMode('grab');
        if (canvas.setPointerCapture) {
          try {
            canvas.setPointerCapture(event.pointerId);
          } catch {
            // ignore synthetic events
          }
        }
      }
    }

    function onPointerMove(event) {
      const pos = getPointerPos(event);

      if (pod.grabbed) {
        const targetX = clamp(pos.x - pod.grabOffsetX, pod.radius, width - pod.radius);
        const targetY = clamp(pos.y - pod.grabOffsetY, pod.radius + 70, height - pod.radius);
        const moveDx = targetX - pod.x;
        const moveDy = targetY - pod.y;

        pod.x = targetX;
        pod.y = targetY;
        // Spin gently from contact drag direction
        pod.angVel = clamp(moveDx * 0.008 - moveDy * 0.004, -0.18, 0.18);
        pod.angle += pod.angVel;

        const now = performance.now();
        pod.pointerHistory.push({ x: pos.x, y: pos.y, t: now });
        if (pod.pointerHistory.length > 6) {
          pod.pointerHistory.shift();
        }
        return;
      }

      const hoverDist = Math.hypot(pos.x - pod.x, pos.y - pod.y);
      setCursorMode(hoverDist <= pod.radius * 2.1 ? 'hover' : 'default');
    }

    function releasePod(event) {
      if (!pod.grabbed) return;
      pod.grabbed = false;
      setCursorMode('default');

      if (canvas.releasePointerCapture && event?.pointerId !== undefined) {
        try {
          canvas.releasePointerCapture(event.pointerId);
        } catch {
          // ignore
        }
      }

      const history = pod.pointerHistory;
      if (history.length >= 2) {
        const first = history[0];
        const last = history[history.length - 1];
        const dt = Math.max(last.t - first.t, 12);
        const scale = 16.6 / dt;
        pod.vx = clamp((last.x - first.x) * scale * 1.25, -28, 28);
        pod.vy = clamp((last.y - first.y) * scale * 1.25, -28, 28);
        pod.angVel = clamp((pod.vx * 0.014) - (pod.vy * 0.006), -0.26, 0.26);
      }
      pod.pointerHistory = [];
    }

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', releasePod);
    window.addEventListener('pointercancel', releasePod);

    let resizeTimer;
    function onResize() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(initScene, 140);
    }
    window.addEventListener('resize', onResize);

    // Physics Step
    function stepPhysics() {
      time += 0.016;

      // Update drifting dust
      for (let i = 0; i < dust.length; i++) {
        const d = dust[i];
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < -10) d.x = width + 10;
        if (d.x > width + 10) d.x = -10;
        if (d.y < -10) d.y = height + 10;
        if (d.y > height + 10) d.y = -10;
      }

      // Pod free zero-G flight + tether snap-back when taut
      if (!pod.grabbed) {
        // Gentle orbital micro-drift
        pod.vx += Math.cos(time * 0.55) * 0.014;
        pod.vy += Math.sin(time * 0.42) * 0.012;

        // Soft zero-G damping
        pod.vx *= 0.992;
        pod.vy *= 0.992;
        pod.angVel *= 0.985;

        pod.x += pod.vx;
        pod.y += pod.vy;
        pod.angle += pod.angVel;

        // Soft viewport bounds bounce
        const pad = pod.radius + 10;
        if (pod.x < pad) {
          pod.x = pad;
          pod.vx = Math.abs(pod.vx) * 0.72;
          pod.angVel += 0.04;
        } else if (pod.x > width - pad) {
          pod.x = width - pad;
          pod.vx = -Math.abs(pod.vx) * 0.72;
          pod.angVel -= 0.04;
        }
        if (pod.y < pad + 64) {
          pod.y = pad + 64;
          pod.vy = Math.abs(pod.vy) * 0.72;
        } else if (pod.y > height - pad) {
          pod.y = height - pad;
          pod.vy = -Math.abs(pod.vy) * 0.72;
        }

        // Tether taut snap-back constraint
        const dxAnchor = pod.x - anchor.x;
        const dyAnchor = pod.y - anchor.y;
        const distAnchor = Math.hypot(dxAnchor, dyAnchor) || 1;
        if (distAnchor > maxTetherPx) {
          const nx = dxAnchor / distAnchor;
          const ny = dyAnchor / distAnchor;
          const stretch = distAnchor - maxTetherPx;

          // Pull pod smoothly back & create elastic yank velocity
          pod.x = anchor.x + nx * maxTetherPx;
          pod.y = anchor.y + ny * maxTetherPx;

          const outwardVel = pod.vx * nx + pod.vy * ny;
          if (outwardVel > 0) {
            pod.vx -= nx * outwardVel * 1.55;
            pod.vy -= ny * outwardVel * 1.55;
          }
          pod.vx -= nx * stretch * 0.08;
          pod.vy -= ny * stretch * 0.08;
          pod.angVel += (nx * pod.vy - ny * pod.vx) * 0.008;
        }
      }

      // Verlet rope simulation
      for (let i = 1; i < rope.length - 1; i++) {
        const node = rope[i];
        const vx = (node.x - node.oldX) * 0.965;
        const vy = (node.y - node.oldY) * 0.965;
        node.oldX = node.x;
        node.oldY = node.y;
        // Subtle zero-G sinusoidal wave so slack rope curls gracefully
        const wave = Math.sin(time * 1.6 + i * 0.42) * 0.14;
        node.x += vx + wave;
        node.y += vy + Math.cos(time * 1.3 + i * 0.35) * 0.12;
      }

      // Pin rope ends & relax segment constraints
      for (let iter = 0; iter < 10; iter++) {
        rope[0].x = anchor.x;
        rope[0].y = anchor.y;

        // Attach rope tail directly to the camera's left strap lug as it rotates
        const lugLocalX = -pod.radius * 1.1;
        const lugLocalY = -pod.radius * 0.34;
        const cosA = Math.cos(pod.angle);
        const sinA = Math.sin(pod.angle);
        const attachX = pod.x + lugLocalX * cosA - lugLocalY * sinA;
        const attachY = pod.y + lugLocalX * sinA + lugLocalY * cosA;
        rope[rope.length - 1].x = attachX;
        rope[rope.length - 1].y = attachY;

        for (let i = 0; i < rope.length - 1; i++) {
          const p1 = rope[i];
          const p2 = rope[i + 1];
          const dx = p2.x - p1.x;
          const dy = p2.y - p1.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          const diff = (segmentLen - dist) / dist;

          if (i === 0) {
            p2.x += dx * diff;
            p2.y += dy * diff;
          } else if (i === rope.length - 2) {
            p1.x -= dx * diff;
            p1.y -= dy * diff;
          } else {
            p1.x -= dx * diff * 0.5;
            p1.y -= dy * diff * 0.5;
            p2.x += dx * diff * 0.5;
            p2.y += dy * diff * 0.5;
          }
        }
      }

      // Pod vs Letter rigid-body collisions (tumbling letters!)
      const podSpeed = Math.hypot(pod.vx, pod.vy);
      for (let i = 0; i < letters.length; i++) {
        const l = letters[i];
        const dx = l.x - pod.x;
        const dy = l.y - pod.y;
        const dist = Math.hypot(dx, dy) || 1;
        const minDist = l.radius + pod.radius;

        if (dist < minDist) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = minDist - dist;

          // Separate
          l.x += nx * overlap * 0.85;
          l.y += ny * overlap * 0.85;

          const impact = Math.max(podSpeed * 0.85, pod.grabbed ? 7.5 : 4.2);
          l.vx += nx * impact + pod.vx * 0.45;
          l.vy += ny * impact + pod.vy * 0.45;

          // Spin letter based on off-center hit
          const cross = nx * pod.vy - ny * pod.vx;
          l.angVel += clamp(cross * 0.025 + (Math.random() - 0.5) * 0.14, -0.28, 0.28);
          l.hitGlow = 1;

          // Recoil pod slightly when not grabbed
          if (!pod.grabbed) {
            pod.vx -= nx * impact * 0.38;
            pod.vy -= ny * impact * 0.38;
            pod.angVel += (Math.random() - 0.5) * 0.08;
          }
        }
      }

      // Letter-to-letter chain collisions
      for (let i = 0; i < letters.length; i++) {
        for (let j = i + 1; j < letters.length; j++) {
          const a = letters[i];
          const b = letters[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 1;
          const minDist = (a.radius + b.radius) * 0.85;

          if (dist < minDist) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minDist - dist) * 0.5;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const sepVel = rvx * nx + rvy * ny;
            if (sepVel < 0) {
              const impulse = -sepVel * 0.65;
              a.vx -= nx * impulse;
              a.vy -= ny * impulse;
              b.vx += nx * impulse;
              b.vy += ny * impulse;
              a.angVel -= impulse * 0.015;
              b.angVel += impulse * 0.015;
              a.hitGlow = Math.max(a.hitGlow, 0.65);
              b.hitGlow = Math.max(b.hitGlow, 0.65);
            }
          }
        }
      }

      // Update letter drift + gentle homing spring
      let tumbledCount = 0;
      for (let i = 0; i < letters.length; i++) {
        const l = letters[i];
        const floatY = Math.sin(time * 1.15 + i * 0.55) * 4.5;
        const targetX = l.homeX;
        const targetY = l.homeY + floatY;

        // Very gentle zero-G homing so letters stay tumbling for several seconds before settling
        l.vx += (targetX - l.x) * 0.0024;
        l.vy += (targetY - l.y) * 0.0024;
        l.angVel += -l.angle * 0.0028;

        l.vx *= 0.968;
        l.vy *= 0.968;
        l.angVel *= 0.965;

        l.x += l.vx;
        l.y += l.vy;
        l.angle += l.angVel;
        l.hitGlow = Math.max(0, l.hitGlow - 0.018);

        if (Math.hypot(l.x - l.homeX, l.y - l.homeY) > 16 || Math.abs(l.angle) > 0.15) {
          tumbledCount++;
        }
      }

      // Throttled HUD telemetry update (~10Hz)
      const now = performance.now();
      if (onTelemetry && now - lastTelemetryPush > 100) {
        lastTelemetryPush = now;
        const distAnchor = Math.hypot(pod.x - anchor.x, pod.y - anchor.y);
        const tetherRatio = clamp(distAnchor / maxTetherPx, 0, 1);
        onTelemetry({
          tetherMeters: (tetherRatio * 18.0).toFixed(1),
          tensionPct: Math.round(tetherRatio * 100),
          speedMps: (Math.hypot(pod.vx, pod.vy) * 0.85).toFixed(1),
          tumbledCount,
        });
      }
    }

    // Draw Helpers
    function drawStarsAndDust() {
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 2.4 + s.phase));
        ctx.globalAlpha = twinkle * 0.85;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < dust.length; i++) {
        const d = dust[i];
        ctx.globalAlpha = d.alpha;
        ctx.fillStyle = '#94A3B8';
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function drawLetters() {
      for (let i = 0; i < letters.length; i++) {
        const l = letters[i];
        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.rotate(l.angle);

        ctx.font = `700 ${l.fontSize}px "Space Grotesk", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // 3D depth extrusion shadow
        ctx.fillStyle = 'rgba(5, 7, 11, 0.72)';
        ctx.fillText(l.char, 4, 6);

        // Metallic lunar-white face (warms with visor gold on impact!)
        const grad = ctx.createLinearGradient(0, -l.fontSize * 0.5, 0, l.fontSize * 0.5);
        if (l.hitGlow > 0.05) {
          grad.addColorStop(0, '#FFFFFF');
          grad.addColorStop(0.55, `rgba(255, 159, 67, ${0.45 + l.hitGlow * 0.55})`);
          grad.addColorStop(1, '#38BDF8');
        } else {
          grad.addColorStop(0, 'rgba(243, 246, 251, 0.24)');
          grad.addColorStop(0.5, 'rgba(148, 163, 184, 0.15)');
          grad.addColorStop(1, 'rgba(56, 189, 248, 0.14)');
        }

        ctx.fillStyle = grad;
        ctx.fillText(l.char, 0, 0);

        // Crisp illuminated rim stroke
        ctx.lineWidth = l.hitGlow > 0.05 ? 1.8 : 1.1;
        ctx.strokeStyle =
          l.hitGlow > 0.05
            ? `rgba(255, 159, 67, ${0.55 + l.hitGlow * 0.45})`
            : 'rgba(243, 246, 251, 0.22)';
        ctx.strokeText(l.char, 0, 0);

        ctx.restore();
      }
    }

    function draw3DTether() {
      if (rope.length < 2) return;

      const distAnchor = Math.hypot(pod.x - anchor.x, pod.y - anchor.y);
      const tension = clamp((distAnchor / maxTetherPx - 0.7) / 0.3, 0, 1);

      const traceRopePath = () => {
        ctx.beginPath();
        ctx.moveTo(rope[0].x, rope[0].y);
        for (let i = 1; i < rope.length - 1; i++) {
          const xc = (rope[i].x + rope[i + 1].x) * 0.5;
          const yc = (rope[i].y + rope[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(rope[i].x, rope[i].y, xc, yc);
        }
        ctx.lineTo(rope[rope.length - 1].x, rope[rope.length - 1].y);
      };

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Outer subtle aura (shifts cyan -> visor gold when taut)
      traceRopePath();
      ctx.strokeStyle =
        tension > 0.25
          ? `rgba(255, 159, 67, ${0.14 + tension * 0.2})`
          : 'rgba(56, 189, 248, 0.14)';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Delicate thin 3D thread body
      traceRopePath();
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Fine specular highlight along thread
      ctx.save();
      ctx.translate(-0.45, -0.45);
      traceRopePath();
      ctx.strokeStyle = tension > 0.4 ? '#FF9F43' : '#93C5FD';
      ctx.lineWidth = 0.85;
      ctx.stroke();
      ctx.restore();

      // Minimal anchor dot
      ctx.beginPath();
      ctx.arc(anchor.x, Math.max(anchor.y, 3), 2.4, 0, Math.PI * 2);
      ctx.fillStyle = '#38BDF8';
      ctx.fill();
    }

    function drawRoundedRect(x, y, w, h, radius) {
      const rr = Math.min(radius, w * 0.5, h * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.lineTo(x + w - rr, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
      ctx.lineTo(x + w, y + h - rr);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
      ctx.lineTo(x + rr, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
      ctx.lineTo(x, y + rr);
      ctx.quadraticCurveTo(x, y, x + rr, y);
      ctx.closePath();
    }

    function drawZeroGPod() {
      ctx.save();
      ctx.translate(pod.x, pod.y);
      ctx.rotate(pod.angle);

      const r = pod.radius;
      const bodyW = r * 2.25;
      const bodyH = r * 1.48;
      const halfW = bodyW * 0.5;
      const halfH = bodyH * 0.5;

      // Ambient orbital halo behind the camera
      const halo = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 2.1);
      halo.addColorStop(0, pod.grabbed ? 'rgba(255, 159, 67, 0.34)' : 'rgba(56, 189, 248, 0.2)');
      halo.addColorStop(1, 'rgba(5, 7, 11, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Shutter button (top-left shoulder)
      drawRoundedRect(-halfW + r * 0.22, -halfH - r * 0.16, r * 0.34, r * 0.2, 3);
      ctx.fillStyle = '#FF9F43';
      ctx.fill();

      // Mode dial (top-right shoulder)
      drawRoundedRect(halfW - r * 0.58, -halfH - r * 0.13, r * 0.34, r * 0.16, 2.5);
      ctx.fillStyle = '#94A3B8';
      ctx.fill();

      // Classic DSLR Pentaprism Viewfinder Crown (top center)
      ctx.beginPath();
      ctx.moveTo(-r * 0.54, -halfH + 2);
      ctx.lineTo(-r * 0.36, -halfH - r * 0.34);
      ctx.lineTo(r * 0.36, -halfH - r * 0.34);
      ctx.lineTo(r * 0.54, -halfH + 2);
      ctx.closePath();
      const prismGrad = ctx.createLinearGradient(0, -halfH - r * 0.34, 0, -halfH + 2);
      prismGrad.addColorStop(0, '#CBD5E1');
      prismGrad.addColorStop(0.45, '#334155');
      prismGrad.addColorStop(1, '#0F172A');
      ctx.fillStyle = prismGrad;
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(243, 246, 251, 0.4)';
      ctx.stroke();

      // Hot-shoe metallic strip atop pentaprism
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(-r * 0.2, -halfH - r * 0.37, r * 0.4, 3);

      // Main 3D-shaded Magnesium Camera Body
      drawRoundedRect(-halfW, -halfH, bodyW, bodyH, r * 0.24);
      const bodyGrad = ctx.createLinearGradient(-halfW, -halfH, halfW, halfH);
      bodyGrad.addColorStop(0, '#475569');
      bodyGrad.addColorStop(0.28, '#1E293B');
      bodyGrad.addColorStop(0.75, '#0F172A');
      bodyGrad.addColorStop(1, '#05070B');
      ctx.fillStyle = bodyGrad;
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = pod.grabbed ? '#FF9F43' : 'rgba(243, 246, 251, 0.45)';
      ctx.stroke();

      // Ergonomic leatherette grip strip (left side)
      drawRoundedRect(-halfW + 3, -halfH + r * 0.22, r * 0.38, bodyH - r * 0.44, r * 0.12);
      ctx.fillStyle = 'rgba(5, 7, 11, 0.52)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 159, 67, 0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Small flash / AF-assist LED on upper-right face
      ctx.beginPath();
      ctx.arc(halfW - r * 0.32, -halfH + r * 0.3, r * 0.085, 0, Math.PI * 2);
      ctx.fillStyle = '#38BDF8';
      ctx.fill();

      // Outer 3D Lens Barrel & Silver Focus Ring
      const barrelR = r * 0.62;
      const barrelGrad = ctx.createRadialGradient(-barrelR * 0.3, -barrelR * 0.3, barrelR * 0.1, 0, 0, barrelR);
      barrelGrad.addColorStop(0, '#E2E8F0');
      barrelGrad.addColorStop(0.55, '#475569');
      barrelGrad.addColorStop(1, '#090D16');

      ctx.beginPath();
      ctx.arc(r * 0.06, r * 0.04, barrelR, 0, Math.PI * 2);
      ctx.fillStyle = barrelGrad;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(243, 246, 251, 0.55)';
      ctx.stroke();

      // Optical Multi-Coated Camera Lens Glass
      const lensR = r * 0.46;
      const lensX = r * 0.06;
      const lensY = r * 0.04;
      const lensGrad = ctx.createLinearGradient(
        lensX - lensR,
        lensY - lensR,
        lensX + lensR,
        lensY + lensR
      );
      lensGrad.addColorStop(0, '#05070B');
      lensGrad.addColorStop(0.42, '#172554');
      lensGrad.addColorStop(0.78, '#FF9F43');
      lensGrad.addColorStop(1, '#38BDF8');

      ctx.beginPath();
      ctx.arc(lensX, lensY, lensR, 0, Math.PI * 2);
      ctx.fillStyle = lensGrad;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#05070B';
      ctx.stroke();

      // Sweeping optical glass glint across lens
      const glintOffset = Math.sin(time * 2.1) * lensR * 0.58;
      ctx.save();
      ctx.beginPath();
      ctx.arc(lensX, lensY, lensR - 1.5, 0, Math.PI * 2);
      ctx.clip();

      const glintGrad = ctx.createLinearGradient(
        lensX + glintOffset - 14,
        lensY - lensR,
        lensX + glintOffset + 14,
        lensY + lensR
      );
      glintGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      glintGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.65)');
      glintGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.fillStyle = glintGrad;
      ctx.fillRect(lensX - lensR, lensY - lensR, lensR * 2, lensR * 2);
      ctx.restore();

      // Inner aperture blades ring & specular lens reflection
      ctx.beginPath();
      ctx.arc(lensX, lensY, lensR * 0.46, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(243, 246, 251, 0.55)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(lensX - lensR * 0.28, lensY - lensR * 0.28, r * 0.085, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.fill();

      // Left-hand Camera Strap Lug (where the 3D tether attaches from the top-left corner)
      const lugX = -r * 1.1;
      const lugY = -r * 0.34;
      ctx.beginPath();
      ctx.arc(lugX, lugY, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#FF9F43';
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#F3F6FB';
      ctx.stroke();

      ctx.restore();
    }

    function render() {
      ctx.clearRect(0, 0, width, height);
      drawStarsAndDust();
      drawLetters();
      draw3DTether();
      drawZeroGPod();
    }

    function loop() {
      if (!prefersReducedMotion) {
        stepPhysics();
      }
      render();
      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(resizeTimer);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', releasePod);
      window.removeEventListener('pointercancel', releasePod);
      window.removeEventListener('resize', onResize);
    };
  }, [onTelemetry]);

  const cursorClass =
    cursorMode === 'grab'
      ? ' is-grabbing'
      : cursorMode === 'hover'
        ? ' is-hovering'
        : '';

  return (
    <canvas
      ref={canvasRef}
      className={`zero-g-canvas${cursorClass}`}
      aria-label="Interactive zero-gravity 3D tethered camera pod and tumbling Keerthana letters. Grab and throw the glowing lens pod to scatter the letters."
    />
  );
}
