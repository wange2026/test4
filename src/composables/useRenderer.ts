import type { Stone, StoneState, Ripple, SplashParticle, Cloud, Reed } from '@/types/game';
import { COLORS, WATER_LINE_RATIO, SHORE_LINE_RATIO } from '@/utils/constants';

export function useRenderer() {
  let canvas: HTMLCanvasElement | null = null;
  let ctx: CanvasRenderingContext2D | null = null;
  let width = 0;
  let height = 0;
  let waterLineY = 0;
  let shoreLineY = 0;
  let time = 0;

  const clouds: Cloud[] = [];
  const reeds: Reed[] = [];

  const init = (canvasElement: HTMLCanvasElement) => {
    canvas = canvasElement;
    ctx = canvas.getContext('2d');
    resize();
    initClouds();
    initReeds();
  };

  const resize = () => {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    canvas.width = width * window.devicePixelRatio;
    canvas.height = height * window.devicePixelRatio;
    ctx?.scale(window.devicePixelRatio, window.devicePixelRatio);
    waterLineY = height * WATER_LINE_RATIO;
    shoreLineY = height * SHORE_LINE_RATIO;
  };

  const initClouds = () => {
    clouds.length = 0;
    for (let i = 0; i < 5; i++) {
      clouds.push({
        x: Math.random() * width,
        y: 30 + Math.random() * (waterLineY * 0.4),
        width: 80 + Math.random() * 120,
        height: 30 + Math.random() * 30,
        opacity: 0.7 + Math.random() * 0.3,
        speed: 5 + Math.random() * 10
      });
    }
  };

  const initReeds = () => {
    reeds.length = 0;
    const reedCount = Math.floor(width / 40);
    for (let i = 0; i < reedCount; i++) {
      reeds.push({
        x: i * 40 + Math.random() * 20,
        baseY: shoreLineY + 10,
        height: 40 + Math.random() * 60,
        swayOffset: Math.random() * Math.PI * 2,
        thickness: 3 + Math.random() * 3
      });
    }
  };

  const updateClouds = (dt: number) => {
    for (const cloud of clouds) {
      cloud.x += cloud.speed * dt;
      if (cloud.x > width + cloud.width) {
        cloud.x = -cloud.width;
        cloud.y = 30 + Math.random() * (waterLineY * 0.4);
      }
    }
  };

  const drawSky = () => {
    if (!ctx) return;
    const gradient = ctx.createLinearGradient(0, 0, 0, waterLineY);
    gradient.addColorStop(0, COLORS.skyTop);
    gradient.addColorStop(1, COLORS.skyBottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, waterLineY);
  };

  const drawSun = () => {
    if (!ctx) return;
    const sunX = width * 0.85;
    const sunY = waterLineY * 0.25;
    const sunRadius = 40;

    const glowGradient = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunRadius * 3);
    glowGradient.addColorStop(0, 'rgba(255, 235, 59, 0.4)');
    glowGradient.addColorStop(1, 'rgba(255, 235, 59, 0)');
    ctx.fillStyle = glowGradient;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius * 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFEB3B';
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawCloud = (cloud: Cloud) => {
    if (!ctx) return;
    ctx.save();
    ctx.globalAlpha = cloud.opacity;
    ctx.fillStyle = COLORS.cloud;

    const cx = cloud.x + cloud.width / 2;
    const cy = cloud.y + cloud.height / 2;

    ctx.beginPath();
    ctx.arc(cx - cloud.width * 0.3, cy, cloud.height * 0.5, 0, Math.PI * 2);
    ctx.arc(cx, cy - cloud.height * 0.2, cloud.height * 0.6, 0, Math.PI * 2);
    ctx.arc(cx + cloud.width * 0.3, cy, cloud.height * 0.5, 0, Math.PI * 2);
    ctx.arc(cx - cloud.width * 0.1, cy + cloud.height * 0.2, cloud.height * 0.45, 0, Math.PI * 2);
    ctx.arc(cx + cloud.width * 0.1, cy + cloud.height * 0.2, cloud.height * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const drawMountains = () => {
    if (!ctx) return;

    ctx.fillStyle = COLORS.mountainFar;
    ctx.beginPath();
    ctx.moveTo(0, waterLineY);
    for (let x = 0; x <= width; x += 50) {
      const y = waterLineY - 30 - Math.sin(x * 0.01 + 1) * 20 - Math.sin(x * 0.02) * 15;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, waterLineY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = COLORS.mountainNear;
    ctx.beginPath();
    ctx.moveTo(0, waterLineY);
    for (let x = 0; x <= width; x += 30) {
      const y = waterLineY - 15 - Math.sin(x * 0.015 + 2) * 15 - Math.sin(x * 0.03) * 10;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, waterLineY);
    ctx.closePath();
    ctx.fill();
  };

  const drawWater = () => {
    if (!ctx) return;

    const gradient = ctx.createLinearGradient(0, waterLineY, 0, height);
    gradient.addColorStop(0, COLORS.waterTop);
    gradient.addColorStop(1, COLORS.waterBottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, waterLineY, width, height - waterLineY);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const y = waterLineY + 10 + i * 25;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 5) {
        const waveY = y + Math.sin(x * 0.02 + time + i) * 3 + Math.sin(x * 0.05 + time * 1.5) * 1.5;
        if (x === 0) ctx.moveTo(x, waveY);
        else ctx.lineTo(x, waveY);
      }
      ctx.stroke();
    }

    const highlightGradient = ctx.createLinearGradient(0, waterLineY, 0, waterLineY + 60);
    highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
    highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = highlightGradient;
    ctx.fillRect(0, waterLineY, width, 60);
  };

  const drawShore = () => {
    if (!ctx) return;

    const sandGradient = ctx.createLinearGradient(0, shoreLineY - 20, 0, height);
    sandGradient.addColorStop(0, COLORS.sand);
    sandGradient.addColorStop(1, COLORS.sandDark);
    ctx.fillStyle = sandGradient;
    ctx.beginPath();
    ctx.moveTo(0, shoreLineY + 10);
    for (let x = 0; x <= width; x += 20) {
      const y = shoreLineY + Math.sin(x * 0.03 + 1) * 8 + Math.sin(x * 0.07) * 4;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    const grassGradient = ctx.createLinearGradient(0, shoreLineY - 10, 0, shoreLineY + 20);
    grassGradient.addColorStop(0, COLORS.grass);
    grassGradient.addColorStop(1, COLORS.grassDark);
    ctx.fillStyle = grassGradient;
    ctx.beginPath();
    ctx.moveTo(0, shoreLineY - 5);
    for (let x = 0; x <= width; x += 15) {
      const y = shoreLineY - 5 + Math.sin(x * 0.04 + 2) * 6 + Math.sin(x * 0.09) * 3;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, shoreLineY + 15);
    ctx.lineTo(0, shoreLineY + 15);
    ctx.closePath();
    ctx.fill();
  };

  const drawReeds = () => {
    if (!ctx) return;
    for (const reed of reeds) {
      const sway = Math.sin(time * 2 + reed.swayOffset) * 5;
      
      ctx.strokeStyle = COLORS.reed;
      ctx.lineWidth = reed.thickness;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(reed.x, reed.baseY);
      ctx.quadraticCurveTo(
        reed.x + sway * 0.5,
        reed.baseY - reed.height * 0.5,
        reed.x + sway,
        reed.baseY - reed.height
      );
      ctx.stroke();

      ctx.fillStyle = COLORS.reedTop;
      ctx.beginPath();
      ctx.arc(reed.x + sway, reed.baseY - reed.height - 5, reed.thickness * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const drawStone = (stone: Stone, state: StoneState) => {
    if (!ctx) return;
    ctx.save();
    ctx.translate(state.x, state.y);
    ctx.rotate(state.rotation);
    ctx.globalAlpha = state.opacity;

    const w = stone.size * 1.5;
    const h = stone.size * (1 - stone.flatness * 0.6);

    const gradient = ctx.createRadialGradient(-w * 0.2, -h * 0.2, 0, 0, 0, w * 0.8);
    gradient.addColorStop(0, stone.color);
    gradient.addColorStop(0.7, stone.edgeColor);
    gradient.addColorStop(1, stone.edgeColor);
    ctx.fillStyle = gradient;

    ctx.beginPath();
    ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.ellipse(-w * 0.15, -h * 0.2, w * 0.25, h * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  const drawRipple = (ripple: Ripple) => {
    if (!ctx) return;
    ctx.save();
    ctx.globalAlpha = ripple.opacity;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = ripple.lineWidth;
    ctx.beginPath();
    ctx.ellipse(ripple.x, ripple.y, ripple.radius, ripple.radius * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (ripple.radius > 20) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = ripple.lineWidth * 0.6;
      ctx.beginPath();
      ctx.ellipse(ripple.x, ripple.y, ripple.radius * 0.7, ripple.radius * 0.21, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawSplash = (splash: SplashParticle) => {
    if (!ctx) return;
    ctx.save();
    ctx.globalAlpha = splash.opacity;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.arc(splash.x, splash.y, splash.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const drawTrajectory = (points: { x: number; y: number }[]) => {
    if (!ctx || points.length < 2) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    const endPoint = points[points.length - 1];
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.beginPath();
    ctx.arc(endPoint.x, endPoint.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const drawStartStone = (stone: Stone, startX: number) => {
    if (!ctx) return;
    const y = waterLineY - 50;
    ctx.save();
    ctx.translate(startX, y);

    const w = stone.size * 1.5;
    const h = stone.size * (1 - stone.flatness * 0.6);

    const gradient = ctx.createRadialGradient(-w * 0.2, -h * 0.2, 0, 0, 0, w * 0.8);
    gradient.addColorStop(0, stone.color);
    gradient.addColorStop(0.7, stone.edgeColor);
    gradient.addColorStop(1, stone.edgeColor);
    ctx.fillStyle = gradient;

    ctx.beginPath();
    ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.ellipse(-w * 0.15, -h * 0.2, w * 0.25, h * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  const render = (
    dt: number,
    gameState: {
      phase: string;
      currentStone: Stone | null;
      stoneState: StoneState | null;
      ripples: Ripple[];
      splashes: SplashParticle[];
      trajectory: { x: number; y: number }[];
      showTrajectory: boolean;
    }
  ) => {
    if (!ctx || !canvas) return;

    time += dt;
    updateClouds(dt);

    ctx.clearRect(0, 0, width, height);

    drawSky();
    drawSun();
    for (const cloud of clouds) {
      drawCloud(cloud);
    }
    drawMountains();
    drawWater();
    drawShore();
    drawReeds();

    for (const ripple of gameState.ripples) {
      drawRipple(ripple);
    }

    if (gameState.phase === 'idle' || gameState.phase === 'aiming') {
      if (gameState.currentStone) {
        const startX = 100;
        drawStartStone(gameState.currentStone, startX);

        if (gameState.showTrajectory && gameState.trajectory.length > 0) {
          drawTrajectory(gameState.trajectory);
        }
      }
    }

    if (gameState.stoneState && gameState.currentStone) {
      drawStone(gameState.currentStone, gameState.stoneState);
    }

    for (const splash of gameState.splashes) {
      drawSplash(splash);
    }
  };

  const getStartX = () => 100;
  const getWaterLineY = () => waterLineY;
  const getWidth = () => width;
  const getHeight = () => height;

  return {
    init,
    resize,
    render,
    getStartX,
    getWaterLineY,
    getWidth,
    getHeight
  };
}
