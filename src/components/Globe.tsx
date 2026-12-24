"use client";

import React, { useEffect, useRef, useState } from 'react';
import createGlobe, { COBEOptions } from 'cobe';

type CobeState = Parameters<NonNullable<COBEOptions["onRender"]>>[0];

type GlobeRenderState = CobeState & {
  phi: number;
  theta: number;
  width: number;
  height: number;
  scale: number;
  mapSamples: number;
  mapBrightness: number;
  diffuse: number;
  markers: [];
};

interface GlobeProps {
  theme?: string;
  scale?: number;
}

// Shimoga, Karnataka, India
const MARKER_LAT = 13.9299;
const MARKER_LON = 75.5681;

// Precompute unit-sphere vector & orthonormal tangent basis matching cobe's coordinate system
const createMarkerBasis = (lat: number, lon: number) => {
  const latRad = (lat * Math.PI) / 180;
  const lonRad = (lon * Math.PI) / 180 - Math.PI;
  const cosLat = Math.cos(latRad);

  const center: [number, number, number] = [
    -cosLat * Math.cos(lonRad),
    Math.sin(latRad),
    cosLat * Math.sin(lonRad),
  ];

  // east = normalize(up x center)
  const ex = center[2];
  const ey = 0;
  const ez = -center[0];
  const eLen = Math.hypot(ex, ey, ez) || 1;
  const east: [number, number, number] = [ex / eLen, ey / eLen, ez / eLen];

  // north = center x east
  const north: [number, number, number] = [
    center[1] * east[2] - center[2] * east[1],
    center[2] * east[0] - center[0] * east[2],
    center[0] * east[1] - center[1] * east[0],
  ];

  return { center, east, north };
};

const MARKER_BASIS = createMarkerBasis(MARKER_LAT, MARKER_LON);

// Start facing Karnataka cleanly above the bottom info overlay
const INITIAL_PHI = 3.22;
const INITIAL_THETA = 0.08;
const MIN_THETA = -1.2;
const MAX_THETA = 1.2;

const AUTO_ROTATE_SPEED = 0.22; // radians / second (subtle continuous spin)
const DRAG_SENSITIVITY = 0.0055; // radians / pixel at 1x zoom
const VELOCITY_DAMPING = 3.2; // exponential decay rate (1 / second)
const VELOCITY_SMOOTHING = 0.35; // smoothing factor while dragging
const IDLE_RESUME_DELAY_MS = 1600; // pause before smoothly resuming auto-rotation
const AUTO_RAMP_SPEED = 1.8; // how quickly auto-rotation ramps back up
const MAX_VELOCITY = 6; // radians / second safety cap

// Smooth native WebGL zoom & dynamic dot clarity config
const MIN_ZOOM = 0.78; // zoom out slightly to show full sphere
const MAX_ZOOM = 2.3; // zoom in smoothly with higher dot clarity
const DOUBLE_TAP_ZOOM = 1.85; // quick zoom target on double-click / double-tap
const WHEEL_ZOOM_SENSITIVITY = 0.0016;
const ZOOM_SMOOTHING = 9.5; // responsive lerp while zooming in/out
const ZOOM_RETURN_SMOOTHING = 2.4; // gentle ease back to normal size
const ZOOM_RESET_DELAY_MS = 2800; // idle time before returning to normal size

// Water-drop pond ripple config
const RIPPLE_COUNT = 3;
const RIPPLE_PERIOD_MS = 2800;
const RIPPLE_MIN_RAD = (0.8 * Math.PI) / 180;
const RIPPLE_MAX_RAD = (26 * Math.PI) / 180;
const RIPPLE_SEGMENTS = 72;
const GLOBE_NDC_RADIUS = 0.8; // matches cobe's c <= 0.64 sphere radius

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export const Globe: React.FC<GlobeProps> = ({ theme, scale = 1.2 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const baseScaleRef = useRef(scale);
  const phiRef = useRef(INITIAL_PHI);
  const thetaRef = useRef(INITIAL_THETA);
  const dimensionsRef = useRef({ width: 0, height: 0 });
  const themeRef = useRef(theme);
  const globeRef = useRef<{ destroy: () => void } | null>(null);

  // Zoom state refs (zero React re-renders during smooth zoom/clarity transitions)
  const zoomRef = useRef(1);
  const targetZoomRef = useRef(1);
  const isReturningZoomRef = useRef(false);
  const lastZoomInteractionRef = useRef(0);

  // Pointer & physics refs (supports single-pointer drag & two-finger pinch zoom)
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const lastPinchDistRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);
  const lastPointerRef = useRef({ x: 0, y: 0, time: 0 });
  const velocityRef = useRef({ phi: 0, theta: 0 });
  const lastInteractionTimeRef = useRef(0);
  const lastFrameTimeRef = useRef(0);
  const autoFactorRef = useRef(1);
  const lastTapTimeRef = useRef(0);

  const [isReady, setIsReady] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    baseScaleRef.current = scale;
  }, [scale]);

  useEffect(() => {
    const showTimer = setTimeout(() => setIsReady(true), 100);
    return () => clearTimeout(showTimer);
  }, []);

  // Wheel / trackpad pinch zoom listener (non-passive so we can prevent scroll when zooming)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      const wantsPinchZoom = e.ctrlKey || e.metaKey;
      const zoomingIn = e.deltaY < 0;
      const zoomingOut = e.deltaY > 0;
      const canZoomIn = targetZoomRef.current < MAX_ZOOM - 0.005;
      const canZoomOut = targetZoomRef.current > MIN_ZOOM + 0.005;
      const isCurrentlyZoomed = Math.abs(targetZoomRef.current - 1) > 0.01;

      // Let normal downward page scroll pass through when already at normal/min zoom
      if (!wantsPinchZoom && !isCurrentlyZoomed && zoomingOut) return;
      if (!wantsPinchZoom && ((zoomingIn && !canZoomIn) || (zoomingOut && !canZoomOut))) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      const multiplier = wantsPinchZoom ? WHEEL_ZOOM_SENSITIVITY * 2.4 : WHEEL_ZOOM_SENSITIVITY;
      const factor = Math.exp(-e.deltaY * multiplier);
      targetZoomRef.current = clamp(targetZoomRef.current * factor, MIN_ZOOM, MAX_ZOOM);
      isReturningZoomRef.current = false;

      const now = performance.now();
      lastZoomInteractionRef.current = now;
      lastInteractionTimeRef.current = now;
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const overlay = overlayRef.current;
    const container = containerRef.current;
    if (!canvas || !overlay || !container || typeof window === 'undefined') return;

    const isMobile = window.innerWidth < 1024;
    const overlayCtx = overlay.getContext('2d');
    const activePointers = pointersRef.current;
    const baseSamples = isMobile ? 8000 : 16000;
    const maxSamples = isMobile ? 24000 : 34000;
    let isDisposed = false;

    const drawRipples = (
      width: number,
      height: number,
      dpr: number,
      phi: number,
      theta: number,
      effectiveScale: number,
      zoomFactor: number,
      isDark: boolean,
      now: number
    ) => {
      if (!overlayCtx || !overlayRef.current || width <= 0 || height <= 0) return;

      const pxW = Math.round(width * dpr);
      const pxH = Math.round(height * dpr);
      if (overlayRef.current.width !== pxW || overlayRef.current.height !== pxH) {
        overlayRef.current.width = pxW;
        overlayRef.current.height = pxH;
      }

      overlayCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      overlayCtx.clearRect(0, 0, width, height);

      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);
      const halfW = width * 0.5;
      const halfH = height * 0.5;
      // Exact match to cobe's a.x *= w.x/w.y and c <= 0.64 scaled by uniform B (scale)
      const radiusPx = halfH * GLOBE_NDC_RADIUS * effectiveScale;

      const project = (mx: number, my: number, mz: number): [number, number, number] => {
        const lx = cosP * mx + sinP * mz;
        const ly = sinP * sinT * mx + cosT * my - cosP * sinT * mz;
        const lz = -sinP * cosT * mx + sinT * my + cosP * cosT * mz;
        return [halfW + lx * radiusPx, halfH - ly * radiusPx, lz];
      };

      const { center, east, north } = MARKER_BASIS;
      const [cx, cy, cz] = project(center[0], center[1], center[2]);

      const rgb = isDark ? '255, 255, 255' : '15, 15, 20';
      const detailScale = clamp(Math.pow(zoomFactor, 0.3), 0.85, 1.35);

      // Draw concentric 3D water-drop ripple waves on the sphere surface
      if (cz > -0.45) {
        // Gently tighten angular radius when zoomed in so waves stay crisp inside frame
        const rippleMaxRad = RIPPLE_MAX_RAD / clamp(Math.pow(zoomFactor, 0.35), 0.9, 1.35);

        for (let r = 0; r < RIPPLE_COUNT; r++) {
          const t = ((now / RIPPLE_PERIOD_MS) + r / RIPPLE_COUNT) % 1;
          const eased = 1 - Math.pow(1 - t, 2.25);
          const angularRadius = RIPPLE_MIN_RAD + (rippleMaxRad - RIPPLE_MIN_RAD) * eased;

          const fadeIn = Math.min(1, t / 0.08);
          const fadeOut = Math.pow(1 - t, 1.55);
          const waveAlpha = fadeIn * fadeOut;
          if (waveAlpha < 0.01) continue;

          const cosR = Math.cos(angularRadius);
          const sinR = Math.sin(angularRadius);

          const pts: Array<[number, number, number]> = [];
          for (let i = 0; i <= RIPPLE_SEGMENTS; i++) {
            const a = (i / RIPPLE_SEGMENTS) * Math.PI * 2;
            const ca = Math.cos(a);
            const sa = Math.sin(a);
            const wx = cosR * center[0] + sinR * (ca * east[0] + sa * north[0]);
            const wy = cosR * center[1] + sinR * (ca * east[1] + sa * north[1]);
            const wz = cosR * center[2] + sinR * (ca * east[2] + sa * north[2]);
            pts.push(project(wx, wy, wz));
          }

          overlayCtx.lineCap = 'round';
          overlayCtx.lineJoin = 'round';

          // Pass 1: soft trailing wake
          overlayCtx.lineWidth = (3.4 - 1.6 * eased) * (isMobile ? 0.9 : 1) * detailScale;
          for (let i = 0; i < RIPPLE_SEGMENTS; i++) {
            const p0 = pts[i];
            const p1 = pts[i + 1];
            const avgZ = (p0[2] + p1[2]) * 0.5;
            if (avgZ <= 0) continue;
            const limbFade = clamp(avgZ / 0.24, 0, 1);
            const a = waveAlpha * limbFade * (isDark ? 0.22 : 0.16);
            if (a < 0.008) continue;

            overlayCtx.strokeStyle = `rgba(${rgb}, ${a.toFixed(3)})`;
            overlayCtx.beginPath();
            overlayCtx.moveTo(p0[0], p0[1]);
            overlayCtx.lineTo(p1[0], p1[1]);
            overlayCtx.stroke();
          }

          // Pass 2: crisp leading wave crest
          overlayCtx.lineWidth = (1.55 - 0.65 * eased) * (isMobile ? 0.95 : 1) * detailScale;
          for (let i = 0; i < RIPPLE_SEGMENTS; i++) {
            const p0 = pts[i];
            const p1 = pts[i + 1];
            const avgZ = (p0[2] + p1[2]) * 0.5;
            if (avgZ <= 0) continue;
            const limbFade = clamp(avgZ / 0.22, 0, 1);
            const a = waveAlpha * limbFade * (isDark ? 0.85 : 0.72);
            if (a < 0.01) continue;

            overlayCtx.strokeStyle = `rgba(${rgb}, ${a.toFixed(3)})`;
            overlayCtx.beginPath();
            overlayCtx.moveTo(p0[0], p0[1]);
            overlayCtx.lineTo(p1[0], p1[1]);
            overlayCtx.stroke();
          }
        }
      }

      // Draw crisp blinking pinpoint beacon at Shimoga, Karnataka
      if (cz > 0) {
        const limbFade = clamp(cz / 0.18, 0, 1);
        const pulse = 0.5 + 0.5 * Math.sin(now * 0.0052);
        const dotScale = (isMobile ? 0.92 : 1) * detailScale;

        const glowRadius = (10 + pulse * 6) * dotScale;
        const glow = overlayCtx.createRadialGradient(cx, cy, 0, cx, cy, glowRadius);
        const glowPeak = (isDark ? 0.55 : 0.35) * (0.65 + 0.35 * pulse) * limbFade;
        glow.addColorStop(0, `rgba(${rgb}, ${glowPeak.toFixed(3)})`);
        glow.addColorStop(0.45, `rgba(${rgb}, ${(glowPeak * 0.32).toFixed(3)})`);
        glow.addColorStop(1, `rgba(${rgb}, 0)`);
        overlayCtx.fillStyle = glow;
        overlayCtx.beginPath();
        overlayCtx.arc(cx, cy, glowRadius, 0, Math.PI * 2);
        overlayCtx.fill();

        const innerRingR = (4.8 + pulse * 2.4) * dotScale;
        overlayCtx.strokeStyle = `rgba(${rgb}, ${((0.35 + 0.5 * pulse) * limbFade).toFixed(3)})`;
        overlayCtx.lineWidth = 1.1;
        overlayCtx.beginPath();
        overlayCtx.arc(cx, cy, innerRingR, 0, Math.PI * 2);
        overlayCtx.stroke();

        const coreR = (2.6 + pulse * 0.7) * dotScale;
        overlayCtx.fillStyle = `rgba(${rgb}, ${(0.95 * limbFade).toFixed(3)})`;
        overlayCtx.beginPath();
        overlayCtx.arc(cx, cy, coreR, 0, Math.PI * 2);
        overlayCtx.fill();
      }
    };

    const initGlobe = (width: number, height: number) => {
      if (globeRef.current) {
        globeRef.current.destroy();
        globeRef.current = null;
      }

      if (isDisposed || !canvasRef.current || width <= 0 || height <= 0) return;

      const dpr = isMobile
        ? Math.min(window.devicePixelRatio || 1, 2)
        : Math.min(Math.max(window.devicePixelRatio || 2, 2), 2.5);
      const pxW = Math.round(width * dpr);
      const pxH = Math.round(height * dpr);
      lastFrameTimeRef.current = performance.now();

      const globeConfig: COBEOptions = {
        devicePixelRatio: dpr,
        width: pxW,
        height: pxH,
        phi: phiRef.current,
        theta: thetaRef.current,
        scale: baseScaleRef.current * zoomRef.current,
        dark: 1,
        diffuse: 1.2,
        mapSamples: baseSamples,
        mapBrightness: isMobile ? 6 : 5,
        baseColor: [0.15, 0.15, 0.15],
        markerColor: [1, 1, 1],
        glowColor: [0.15, 0.15, 0.15],
        opacity: 1,
        markers: [],
        onRender: (state) => {
          if (isDisposed) return;

          const now = performance.now();
          const dt = Math.min(Math.max((now - lastFrameTimeRef.current) / 1000, 0), 0.1);
          lastFrameTimeRef.current = now;

          const globeState = state as GlobeRenderState;

          // Smooth auto-reset of zoom back to 1.0 after idle delay
          const isPinching = pointersRef.current.size >= 2;
          if (
            !isPinching &&
            !isDraggingRef.current &&
            lastZoomInteractionRef.current > 0 &&
            now - lastZoomInteractionRef.current >= ZOOM_RESET_DELAY_MS &&
            Math.abs(targetZoomRef.current - 1) > 0.002
          ) {
            targetZoomRef.current = 1;
            isReturningZoomRef.current = true;
          }

          const zoomLerpRate = isReturningZoomRef.current
            ? ZOOM_RETURN_SMOOTHING
            : ZOOM_SMOOTHING;
          const zoomLerp = 1 - Math.exp(-zoomLerpRate * dt);
          zoomRef.current += (targetZoomRef.current - zoomRef.current) * zoomLerp;

          if (Math.abs(targetZoomRef.current - zoomRef.current) < 0.0008) {
            zoomRef.current = targetZoomRef.current;
            if (targetZoomRef.current === 1) {
              isReturningZoomRef.current = false;
            }
          }

          const currentZoom = zoomRef.current;
          const effectiveScale = baseScaleRef.current * currentZoom;
          // Normalize zoom progress [0..1] for progressive dot clarity enhancement
          const zoomClarity = clamp((currentZoom - 1) / (MAX_ZOOM - 1), 0, 1);

          const isDark = themeRef.current !== 'light';
          globeState.dark = isDark ? 1 : 0;
          globeState.baseColor = isDark ? [0.15, 0.15, 0.15] : [1, 1, 1];
          globeState.markerColor = isDark ? [1, 1, 1] : [0.1, 0.1, 0.1];
          globeState.glowColor = isDark ? [0.15, 0.15, 0.15] : [0.9, 0.9, 0.9];

          // Native WebGL scale + progressive dot density/brightness for razor-sharp zoomed clarity
          globeState.scale = effectiveScale;
          globeState.mapSamples = Math.round(
            baseSamples + (maxSamples - baseSamples) * zoomClarity
          );
          globeState.mapBrightness = isDark
            ? 6 + zoomClarity * 2.4
            : 10 + zoomClarity * 1.5;
          globeState.diffuse = 1.2 + zoomClarity * 0.28;

          if (!isDraggingRef.current && !isPinching) {
            const damping = Math.exp(-VELOCITY_DAMPING * dt);
            velocityRef.current.phi *= damping;
            velocityRef.current.theta *= damping;

            if (Math.abs(velocityRef.current.phi) < 0.001) velocityRef.current.phi = 0;
            if (Math.abs(velocityRef.current.theta) < 0.001) velocityRef.current.theta = 0;

            phiRef.current += velocityRef.current.phi * dt;
            thetaRef.current = clamp(
              thetaRef.current + velocityRef.current.theta * dt,
              MIN_THETA,
              MAX_THETA
            );

            const idleElapsed = now - lastInteractionTimeRef.current;
            const targetAuto =
              lastInteractionTimeRef.current === 0 || idleElapsed >= IDLE_RESUME_DELAY_MS
                ? 1
                : 0;
            const lerp = 1 - Math.exp(-AUTO_RAMP_SPEED * dt);
            autoFactorRef.current += (targetAuto - autoFactorRef.current) * lerp;

            // Gently slow auto-spin when zoomed in so close-ups feel calm and clear
            const speedScale = 1 / Math.sqrt(Math.max(currentZoom, 0.85));
            phiRef.current += AUTO_ROTATE_SPEED * speedScale * autoFactorRef.current * dt;
          } else {
            autoFactorRef.current = 0;
          }

          globeState.phi = phiRef.current;
          globeState.theta = thetaRef.current;
          globeState.markers = [];

          const { width: curW, height: curH } = dimensionsRef.current;
          if (curW > 0 && curH > 0) {
            drawRipples(
              curW,
              curH,
              dpr,
              phiRef.current,
              thetaRef.current,
              effectiveScale,
              currentZoom,
              isDark,
              now
            );
          }
        },
      };

      globeRef.current = createGlobe(canvasRef.current, globeConfig);
    };

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      if (
        width > 0 &&
        height > 0 &&
        (Math.abs(width - dimensionsRef.current.width) > 4 ||
          Math.abs(height - dimensionsRef.current.height) > 4)
      ) {
        dimensionsRef.current = { width, height };
        initGlobe(width, height);
      }
    });

    observer.observe(container);

    const { offsetWidth, offsetHeight } = container;
    if (offsetWidth > 0 && offsetHeight > 0) {
      dimensionsRef.current = { width: offsetWidth, height: offsetHeight };
      initGlobe(offsetWidth, offsetHeight);
    }

    return () => {
      isDisposed = true;
      observer.disconnect();
      globeRef.current?.destroy();
      globeRef.current = null;
      overlayCtx?.clearRect(0, 0, overlay.width, overlay.height);
      activePointers.clear();
      lastPinchDistRef.current = null;
      isDraggingRef.current = false;
      activePointerIdRef.current = null;
    };
  }, []);

  const getPinchDistance = () => {
    const pts = Array.from(pointersRef.current.values());
    if (pts.length < 2) return null;
    return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }

    const now = performance.now();
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      // Double-tap / double-click toggles a smooth zoom-in to inspect Karnataka closely
      if (e.pointerType !== 'mouse' && now - lastTapTimeRef.current < 280) {
        targetZoomRef.current = targetZoomRef.current > 1.25 ? 1 : DOUBLE_TAP_ZOOM;
        isReturningZoomRef.current = false;
        lastZoomInteractionRef.current = now;
        lastTapTimeRef.current = 0;
      } else if (e.pointerType !== 'mouse') {
        lastTapTimeRef.current = now;
      }

      isDraggingRef.current = true;
      activePointerIdRef.current = e.pointerId;
      lastPointerRef.current = { x: e.clientX, y: e.clientY, time: now };
      velocityRef.current = { phi: 0, theta: 0 };
      setIsDragging(true);
    } else if (pointersRef.current.size === 2) {
      // Switch smoothly into two-finger pinch zoom
      isDraggingRef.current = false;
      activePointerIdRef.current = null;
      velocityRef.current = { phi: 0, theta: 0 };
      lastPinchDistRef.current = getPinchDistance();
      lastZoomInteractionRef.current = now;
      isReturningZoomRef.current = false;
      setIsDragging(false);
    }

    lastInteractionTimeRef.current = now;
    if (Math.abs(targetZoomRef.current - 1) > 0.01) {
      lastZoomInteractionRef.current = now;
    }
    autoFactorRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const now = performance.now();

    // Two-finger pinch zoom (mobile/touch)
    if (pointersRef.current.size >= 2) {
      const dist = getPinchDistance();
      if (dist && lastPinchDistRef.current && lastPinchDistRef.current > 0) {
        const ratio = dist / lastPinchDistRef.current;
        targetZoomRef.current = clamp(targetZoomRef.current * ratio, MIN_ZOOM, MAX_ZOOM);
        isReturningZoomRef.current = false;
      }
      lastPinchDistRef.current = dist;
      lastZoomInteractionRef.current = now;
      lastInteractionTimeRef.current = now;
      return;
    }

    if (!isDraggingRef.current || activePointerIdRef.current !== e.pointerId) return;

    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    const dtSec = Math.max((now - lastPointerRef.current.time) / 1000, 1 / 120);

    // Scale drag sensitivity inversely with zoom so surface stays locked under pointer
    const sensitivity = DRAG_SENSITIVITY / Math.max(zoomRef.current, 0.75);
    const deltaPhi = dx * sensitivity;
    const deltaTheta = dy * sensitivity;

    phiRef.current += deltaPhi;
    thetaRef.current = clamp(thetaRef.current + deltaTheta, MIN_THETA, MAX_THETA);

    const instVelPhi = clamp(deltaPhi / dtSec, -MAX_VELOCITY, MAX_VELOCITY);
    const instVelTheta = clamp(deltaTheta / dtSec, -MAX_VELOCITY, MAX_VELOCITY);

    velocityRef.current.phi += (instVelPhi - velocityRef.current.phi) * VELOCITY_SMOOTHING;
    velocityRef.current.theta += (instVelTheta - velocityRef.current.theta) * VELOCITY_SMOOTHING;

    lastPointerRef.current = { x: e.clientX, y: e.clientY, time: now };
    lastInteractionTimeRef.current = now;
    if (Math.abs(targetZoomRef.current - 1) > 0.01) {
      lastZoomInteractionRef.current = now;
    }
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const hadPointer = pointersRef.current.delete(e.pointerId);
    if (!hadPointer) return;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors on cancelled pointers
    }

    const now = performance.now();

    if (pointersRef.current.size < 2) {
      lastPinchDistRef.current = null;
    }

    // If one finger remains after a pinch, hand off smoothly to dragging
    if (pointersRef.current.size === 1) {
      const [remainingId, remainingPos] = pointersRef.current.entries().next().value!;
      activePointerIdRef.current = remainingId;
      isDraggingRef.current = true;
      lastPointerRef.current = { x: remainingPos.x, y: remainingPos.y, time: now };
      velocityRef.current = { phi: 0, theta: 0 };
      setIsDragging(true);
      lastInteractionTimeRef.current = now;
      return;
    }

    if (activePointerIdRef.current === e.pointerId && now - lastPointerRef.current.time > 100) {
      velocityRef.current = { phi: 0, theta: 0 };
    }

    isDraggingRef.current = false;
    activePointerIdRef.current = null;
    lastInteractionTimeRef.current = now;
    if (Math.abs(targetZoomRef.current - 1) > 0.01) {
      lastZoomInteractionRef.current = now;
    }
    setIsDragging(false);
  };

  const handleDoubleClick = () => {
    const now = performance.now();
    targetZoomRef.current = targetZoomRef.current > 1.25 ? 1 : DOUBLE_TAP_ZOOM;
    isReturningZoomRef.current = false;
    lastZoomInteractionRef.current = now;
    lastInteractionTimeRef.current = now;
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      onDoubleClick={handleDoubleClick}
      className={`absolute inset-0 z-0 overflow-hidden select-none touch-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block transition-opacity duration-500 ease-out"
        style={{ opacity: isReady ? 1 : 0 }}
      />
      <canvas
        ref={overlayRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-500 ease-out"
        style={{ opacity: isReady ? 1 : 0 }}
      />
    </div>
  );
};