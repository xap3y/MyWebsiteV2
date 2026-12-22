"use client";

import { useEffect, useRef } from "react";

// Flakes per 10 000 px² of screen, capped so huge monitors stay smooth.
const DENSITY = 0.9;
const MAX_FLAKES = 220;
// Most flakes fall at this speed (px per frame at 60 fps).
const BASE_SPEED = 2;
// Share of flakes that fall at their own, different speed.
const ODD_SHARE = 0.15;

type Flake = {
    x: number;
    y: number;
    r: number;
    speed: number;
    alpha: number;
    phase: number;
    sway: number;
};

// December to February, by the visitor's clock.
const isWinter = () => [11, 0, 1].includes(new Date().getMonth());

export default function Snow() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!isWinter()) return;
        // Respect users who opted out of motion.
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const canvas = canvasRef.current!;
        const ctx = canvas.getContext("2d")!;
        let w = 0, h = 0, frame = 0, last = performance.now(), wind = 0;
        let flakes: Flake[] = [];

        // One pre-rendered soft flake, scaled per draw: much cheaper than a gradient per flake.
        const sprite = document.createElement("canvas");
        sprite.width = sprite.height = 32;
        const sctx = sprite.getContext("2d")!;
        const g = sctx.createRadialGradient(16, 16, 0, 16, 16, 16);
        g.addColorStop(0, "rgba(255,255,255,1)");
        g.addColorStop(0.4, "rgba(255,255,255,0.8)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        sctx.fillStyle = g;
        sctx.fillRect(0, 0, 32, 32);

        const makeFlake = (y: number): Flake => {
            const odd = Math.random() < ODD_SHARE;
            const r = Math.random() * 2.2 + 1.2;
            return {
                x: Math.random() * w,
                y,
                r,
                // Odd ones are either clearly slower or clearly faster than the rest.
                speed: odd
                    ? BASE_SPEED * (Math.random() < 0.5 ? 0.45 + Math.random() * 0.2 : 1.7 + Math.random() * 0.6)
                    : BASE_SPEED * (0.95 + Math.random() * 0.1),
                alpha: 0.5 + Math.random() * 0.5,
                phase: Math.random() * Math.PI * 2,
                sway: 0.3 + Math.random() * 0.5,
            };
        };

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const count = Math.min(MAX_FLAKES, Math.round((w * h) / 10000 * DENSITY));
            while (flakes.length < count) flakes.push(makeFlake(Math.random() * h));
            flakes = flakes.slice(0, count);
        };
        resize();
        window.addEventListener("resize", resize);

        const draw = (now: number) => {
            // Frame-rate independent; clamp so a backgrounded tab doesn't jump on return.
            const dt = Math.min((now - last) / 16.667, 3);
            last = now;
            // Slow, gentle gusts shared by all flakes.
            wind = Math.sin(now / 7000) * 0.35 + Math.sin(now / 2300) * 0.15;

            ctx.clearRect(0, 0, w, h);
            for (const f of flakes) {
                f.phase += 0.012 * dt;
                f.y += f.speed * dt;
                f.x += (Math.sin(f.phase) * f.sway + wind) * dt;
                if (f.y > h + 10) Object.assign(f, makeFlake(-10));
                if (f.x > w + 10) f.x = -10;
                else if (f.x < -10) f.x = w + 10;

                const size = f.r * 4;
                ctx.globalAlpha = f.alpha;
                ctx.drawImage(sprite, f.x - size / 2, f.y - size / 2, size, size);
            }
            frame = requestAnimationFrame(draw);
        };
        frame = requestAnimationFrame(draw);

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("resize", resize);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-50 h-full w-full"
        />
    );
}
