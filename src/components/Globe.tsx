"use client";

import React, { useEffect, useRef, useState } from 'react';
import createGlobe, { COBEOptions } from 'cobe';

type CobeState = Parameters<NonNullable<COBEOptions["onRender"]>>[0];

type GlobeRenderState = CobeState & {
  phi: number;
  theta: number;
  width: number;
  height: number;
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
const DRAG_SENSITIVITY = 0.0055; // radians / pixel
const VELOCITY_DAMPING = 3.2; // exponential decay rate (1 / second)
const VELOCITY_SMOOTHING = 0.35; // smoothing factor while dragging
const IDLE_RESUME_DELAY_MS = 1600; // pause before smoothly resuming auto-rotation
const AUTO_RAMP_SPEED = 1.8; // how quickly auto-rotation ramps back up
const MAX_VELOCITY = 6; // radians / second safety cap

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

  const phiRef = useRef(INITIAL_PHI);
  const thetaRef = useRef(INITIAL_THETA);
  const sizeRef = useRef(0);
  const themeRef = useRef(theme);
  const globeRef = useRef<{ destroy: () => void } | null>(null);

  // Interaction & physics refs (zero React re-renders during drag/animation)
  const isDraggingRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);
  const lastPointerRef = useRef({ x: 0, y: 0, time: 0 });
  const velocityRef = useRef({ phi: 0, theta: 0 });
  const lastInteractionTimeRef = useRef(0);
  const lastFrameTimeRef = useRef(0);
  const autoFactorRef = useRef(1);

  const [isReady, setIsReady] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const showTimer = setTimeout(() => setIsReady(true), 100);
    return () => clearTimeout(showTimer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const overlay = overlayRef.current;
    const container = containerRef.current;
    if (!canvas || !overlay || !container || typeof window === 'undefined') return;

    const isMobile = window.innerWidth < 1024;
    const overlayCtx = overlay.getContext('2d');
    let isDisposed = false;

    const drawRipples = (
      size: number,
      dpr: number,
      phi: number,
      theta: number,
      isDark: boolean,
      now: number
    ) => {
      if (!overlayCtx || !overlayRef.current || size <= 0) return;

      const px = Math.round(size * dpr);
      if (overlayRef.current.width !== px || overlayRef.current.height !== px) {
        overlayRef.current.width = px;
        overlayRef.current.height = px;
      }

      overlayCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      overlayCtx.clearRect(0, 0, size, size);

      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);
      const half = size * 0.5;
      const radiusPx = half * GLOBE_NDC_RADIUS;

      const project = (mx: number, my: number, mz: number): [number, number, number] => {
        // Exact inverse of cobe's m = l * J(theta, phi)
        const lx = cosP * mx + sinP * mz;
        const ly = sinP * sinT * mx + cosT * my - cosP * sinT * mz;
        const lz = -sinP * cosT * mx + sinT * my + cosP * cosT * mz;
        return [half + lx * radiusPx, half - ly * radiusPx, lz];
      };

      const { center, east, north } = MARKER_BASIS;
      const [cx, cy, cz] = project(center[0], center[1], center[2]);

      const rgb = isDark ? '255, 255, 255' : '15, 15, 20';

      // Draw concentric 3D water-drop ripple waves on the sphere surface
      if (cz > -0.45) {
        const baseNow = now;
        for (let r = 0; r < RIPPLE_COUNT; r++) {
          const t = ((baseNow / RIPPLE_PERIOD_MS) + r / RIPPLE_COUNT) % 1;
          // Smooth ease-out expansion like a drop hitting a pond
          const eased = 1 - Math.pow(1 - t, 2.25);
          const angularRadius = RIPPLE_MIN_RAD + (RIPPLE_MAX_RAD - RIPPLE_MIN_RAD) * eased;

          // Smooth fade-in on impact, gentle fade-out as wave dissipates
          const fadeIn = Math.min(1, t / 0.08);
          const fadeOut = Math.pow(1 - t, 1.55);
          const waveAlpha = fadeIn * fadeOut;
          if (waveAlpha < 0.01) continue;

          const cosR = Math.cos(angularRadius);
          const sinR = Math.sin(angularRadius);

          // Collect projected 3D ring points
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

          // Pass 1: subtle soft trailing wake for water-ripple depth
          overlayCtx.lineCap = 'round';
          overlayCtx.lineJoin = 'round';
          overlayCtx.lineWidth = (3.4 - 1.6 * eased) * (isMobile ? 0.9 : 1);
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
          overlayCtx.lineWidth = (1.55 - 0.65 * eased) * (isMobile ? 0.95 : 1);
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
        const dotScale = isMobile ? 0.92 : 1;

        // Soft breathing radial glow around pinpoint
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

        // Subtle crisp blinking inner ring around the drop origin
        const innerRingR = (4.8 + pulse * 2.4) * dotScale;
        overlayCtx.strokeStyle = `rgba(${rgb}, ${((0.35 + 0.5 * pulse) * limbFade).toFixed(3)})`;
        overlayCtx.lineWidth = 1.1;
        overlayCtx.beginPath();
        overlayCtx.arc(cx, cy, innerRingR, 0, Math.PI * 2);
        overlayCtx.stroke();

        // Solid luminous core dot
        const coreR = (2.6 + pulse * 0.7) * dotScale;
        overlayCtx.fillStyle = `rgba(${rgb}, ${(0.95 * limbFade).toFixed(3)})`;
        overlayCtx.beginPath();
        overlayCtx.arc(cx, cy, coreR, 0, Math.PI * 2);
        overlayCtx.fill();
      }
    };

    const initGlobe = (size: number) => {
      if (globeRef.current) {
        globeRef.current.destroy();
        globeRef.current = null;
      }

      if (isDisposed || !canvasRef.current || size <= 0) return;

      const dpr = isMobile ? Math.min(window.devicePixelRatio || 1, 2) : 2;
      const px = size * dpr;
      lastFrameTimeRef.current = performance.now();

      const globeConfig: COBEOptions = {
        devicePixelRatio: dpr,
        width: px,
        height: px,
        phi: phiRef.current,
        theta: thetaRef.current,
        dark: 1,
        diffuse: 1.2,
        mapSamples: isMobile ? 6000 : 16000,
        mapBrightness: isMobile ? 6 : 4,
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

          const isDark = themeRef.current !== 'light';
          globeState.dark = isDark ? 1 : 0;
          globeState.mapBrightness = isDark ? 6 : 10;
          globeState.baseColor = isDark ? [0.15, 0.15, 0.15] : [1, 1, 1];
          globeState.markerColor = isDark ? [1, 1, 1] : [0.1, 0.1, 0.1];
          globeState.glowColor = isDark ? [0.15, 0.15, 0.15] : [0.9, 0.9, 0.9];

          const currentSize = sizeRef.current;
          if (currentSize > 0) {
            const currentPx = currentSize * dpr;
            globeState.width = currentPx;
            globeState.height = currentPx;
          }

          if (!isDraggingRef.current) {
            // Apply gentle exponential momentum/inertia damping after release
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

            // Smoothly resume subtle auto-rotation after idle delay
            const idleElapsed = now - lastInteractionTimeRef.current;
            const targetAuto =
              lastInteractionTimeRef.current === 0 || idleElapsed >= IDLE_RESUME_DELAY_MS
                ? 1
                : 0;
            const lerp = 1 - Math.exp(-AUTO_RAMP_SPEED * dt);
            autoFactorRef.current += (targetAuto - autoFactorRef.current) * lerp;

            phiRef.current += AUTO_ROTATE_SPEED * autoFactorRef.current * dt;
          } else {
            autoFactorRef.current = 0;
          }

          globeState.phi = phiRef.current;
          globeState.theta = thetaRef.current;
          globeState.markers = [];

          // Render synced 3D pond-ripple waves & blinking Karnataka beacon
          drawRipples(currentSize, dpr, phiRef.current, thetaRef.current, isDark, now);
        },
      };

      globeRef.current = createGlobe(canvasRef.current, globeConfig);
    };

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      const size = Math.min(width, height);
      if (size > 0 && Math.abs(size - sizeRef.current) > 4) {
        sizeRef.current = size;
        initGlobe(size);
      }
    });

    observer.observe(container);

    const { offsetWidth, offsetHeight } = container;
    const immediateSize = Math.min(offsetWidth, offsetHeight);
    if (immediateSize > 0) {
      sizeRef.current = immediateSize;
      initGlobe(immediateSize);
    }

    return () => {
      isDisposed = true;
      observer.disconnect();
      globeRef.current?.destroy();
      globeRef.current = null;
      overlayCtx?.clearRect(0, 0, overlay.width, overlay.height);
      isDraggingRef.current = false;
      activePointerIdRef.current = null;
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }

    const now = performance.now();
    isDraggingRef.current = true;
    activePointerIdRef.current = e.pointerId;
    lastPointerRef.current = { x: e.clientX, y: e.clientY, time: now };
    velocityRef.current = { phi: 0, theta: 0 };
    lastInteractionTimeRef.current = now;
    autoFactorRef.current = 0;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || activePointerIdRef.current !== e.pointerId) return;

    const now = performance.now();
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    const dtSec = Math.max((now - lastPointerRef.current.time) / 1000, 1 / 120);

    // Match cobe's J(theta, phi) matrix so drag follows pointer direction directly
    const deltaPhi = dx * DRAG_SENSITIVITY;
    const deltaTheta = dy * DRAG_SENSITIVITY;

    phiRef.current += deltaPhi;
    thetaRef.current = clamp(thetaRef.current + deltaTheta, MIN_THETA, MAX_THETA);

    const instVelPhi = clamp(deltaPhi / dtSec, -MAX_VELOCITY, MAX_VELOCITY);
    const instVelTheta = clamp(deltaTheta / dtSec, -MAX_VELOCITY, MAX_VELOCITY);

    velocityRef.current.phi += (instVelPhi - velocityRef.current.phi) * VELOCITY_SMOOTHING;
    velocityRef.current.theta += (instVelTheta - velocityRef.current.theta) * VELOCITY_SMOOTHING;

    lastPointerRef.current = { x: e.clientX, y: e.clientY, time: now };
    lastInteractionTimeRef.current = now;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || activePointerIdRef.current !== e.pointerId) return;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors on cancelled pointers
    }

    const now = performance.now();
    // If pointer paused before releasing, don't fling unexpectedly
    if (now - lastPointerRef.current.time > 100) {
      velocityRef.current = { phi: 0, theta: 0 };
    }

    isDraggingRef.current = false;
    activePointerIdRef.current = null;
    lastInteractionTimeRef.current = now;
    setIsDragging(false);
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      className={`absolute inset-0 flex items-center justify-center z-0 overflow-hidden select-none touch-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      <div
        className="relative flex items-center justify-center h-full aspect-square pointer-events-none"
        style={{ height: '100%', aspectRatio: '1' }}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full transition-opacity duration-500 ease-out"
          style={{
            transform: `scale(${scale})`,
            opacity: isReady ? 1 : 0,
          }}
        />
        <canvas
          ref={overlayRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-500 ease-out"
          style={{
            transform: `scale(${scale})`,
            opacity: isReady ? 1 : 0,
          }}
        />
      </div>
    </div>
  );
};