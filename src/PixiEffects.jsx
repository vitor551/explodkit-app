/**
 * PixiEffects - Visual Effects Layer using PixiJS
 * Provides particle effects, explosions, and card animations
 */

import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import * as PIXI from 'pixi.js';
import { Emitter } from '@pixi/particle-emitter';

// Particle configurations
const EXPLOSION_CONFIG = {
    lifetime: { min: 0.5, max: 1.2 },
    frequency: 0.001,
    emitterLifetime: 0.3,
    maxParticles: 100,
    addAtBack: false,
    pos: { x: 0, y: 0 },
    behaviors: [
        {
            type: 'alpha',
            config: { alpha: { list: [{ time: 0, value: 1 }, { time: 1, value: 0 }] } }
        },
        {
            type: 'moveSpeed',
            config: { speed: { list: [{ time: 0, value: 400 }, { time: 1, value: 50 }] } }
        },
        {
            type: 'scale',
            config: { scale: { list: [{ time: 0, value: 1 }, { time: 1, value: 0.3 }] } }
        },
        {
            type: 'color',
            config: { color: { list: [{ time: 0, value: 'ff4500' }, { time: 0.5, value: 'ff8c00' }, { time: 1, value: 'ffd700' }] } }
        },
        {
            type: 'rotation',
            config: { minStart: 0, maxStart: 360, minSpeed: -180, maxSpeed: 180 }
        },
        {
            type: 'spawnShape',
            config: { type: 'torus', data: { x: 0, y: 0, radius: 10, innerRadius: 0, affectRotation: true } }
        },
        {
            type: 'textureSingle',
            config: { texture: null } // Will be set dynamically
        }
    ]
};

const SPARKLE_CONFIG = {
    lifetime: { min: 0.3, max: 0.8 },
    frequency: 0.02,
    emitterLifetime: 0.5,
    maxParticles: 30,
    addAtBack: false,
    pos: { x: 0, y: 0 },
    behaviors: [
        {
            type: 'alpha',
            config: { alpha: { list: [{ time: 0, value: 0 }, { time: 0.2, value: 1 }, { time: 1, value: 0 }] } }
        },
        {
            type: 'moveSpeed',
            config: { speed: { list: [{ time: 0, value: 200 }, { time: 1, value: 50 }] } }
        },
        {
            type: 'scale',
            config: { scale: { list: [{ time: 0, value: 0.5 }, { time: 0.5, value: 1 }, { time: 1, value: 0 }] } }
        },
        {
            type: 'color',
            config: { color: { list: [{ time: 0, value: 'ffffff' }, { time: 0.5, value: 'ffd700' }, { time: 1, value: 'ff8c00' }] } }
        },
        {
            type: 'rotation',
            config: { minStart: 0, maxStart: 360, minSpeed: 0, maxSpeed: 0 }
        },
        {
            type: 'spawnShape',
            config: { type: 'rect', data: { x: -30, y: -40, w: 60, h: 80 } }
        },
        {
            type: 'textureSingle',
            config: { texture: null }
        }
    ]
};

const DEFUSE_CONFIG = {
    lifetime: { min: 0.5, max: 1 },
    frequency: 0.01,
    emitterLifetime: 0.6,
    maxParticles: 50,
    addAtBack: false,
    pos: { x: 0, y: 0 },
    behaviors: [
        {
            type: 'alpha',
            config: { alpha: { list: [{ time: 0, value: 0.8 }, { time: 1, value: 0 }] } }
        },
        {
            type: 'moveSpeed',
            config: { speed: { list: [{ time: 0, value: 300 }, { time: 1, value: 100 }] } }
        },
        {
            type: 'scale',
            config: { scale: { list: [{ time: 0, value: 0.8 }, { time: 1, value: 0.2 }] } }
        },
        {
            type: 'color',
            config: { color: { list: [{ time: 0, value: '2ecc71' }, { time: 0.5, value: '27ae60' }, { time: 1, value: '1e8449' }] } }
        },
        {
            type: 'rotation',
            config: { minStart: 0, maxStart: 360, minSpeed: -90, maxSpeed: 90 }
        },
        {
            type: 'spawnShape',
            config: { type: 'torus', data: { x: 0, y: 0, radius: 30, innerRadius: 0, affectRotation: true } }
        },
        {
            type: 'textureSingle',
            config: { texture: null }
        }
    ]
};

const PixiEffects = forwardRef((props, ref) => {
    const containerRef = useRef(null);
    const appRef = useRef(null);
    const emittersRef = useRef([]);
    const particleTextureRef = useRef(null);

    useEffect(() => {
        if (!containerRef.current) return;

        // Create PixiJS Application
        const app = new PIXI.Application();

        const initApp = async () => {
            await app.init({
                width: window.innerWidth,
                height: window.innerHeight,
                backgroundAlpha: 0,
                resolution: window.devicePixelRatio || 1,
                autoDensity: true,
                antialias: true
            });

            containerRef.current.appendChild(app.canvas);
            appRef.current = app;

            // Create particle texture (simple circle)
            const graphics = new PIXI.Graphics();
            graphics.circle(0, 0, 8);
            graphics.fill({ color: 0xFFFFFF });
            particleTextureRef.current = app.renderer.generateTexture(graphics);

            // Animation loop for emitters
            app.ticker.add((ticker) => {
                const delta = ticker.deltaTime / 60;
                emittersRef.current.forEach((emitter, index) => {
                    if (emitter) {
                        emitter.update(delta);
                        if (emitter.emit === false && emitter.particleCount === 0) {
                            emittersRef.current[index] = null;
                        }
                    }
                });
                // Clean up finished emitters
                emittersRef.current = emittersRef.current.filter(e => e !== null);
            });

            // Handle resize
            const handleResize = () => {
                app.renderer.resize(window.innerWidth, window.innerHeight);
            };
            window.addEventListener('resize', handleResize);

            return () => {
                window.removeEventListener('resize', handleResize);
            };
        };

        initApp();

        return () => {
            if (appRef.current) {
                appRef.current.destroy(true);
            }
        };
    }, []);

    // Create emitter with config
    const createEmitter = (config, x, y) => {
        if (!appRef.current || !particleTextureRef.current) return null;

        const container = new PIXI.Container();
        appRef.current.stage.addChild(container);

        // Update texture in config
        const configWithTexture = JSON.parse(JSON.stringify(config));
        const textureBehavior = configWithTexture.behaviors.find(b => b.type === 'textureSingle');
        if (textureBehavior) {
            textureBehavior.config.texture = particleTextureRef.current;
        }

        const emitter = new Emitter(container, configWithTexture);
        emitter.updateSpawnPos(x, y);
        emitter.emit = true;

        emittersRef.current.push(emitter);

        // Auto-cleanup container when done
        const checkComplete = setInterval(() => {
            if (emitter.emit === false && emitter.particleCount === 0) {
                appRef.current?.stage.removeChild(container);
                container.destroy();
                clearInterval(checkComplete);
            }
        }, 500);

        return emitter;
    };

    // Expose methods via ref
    useImperativeHandle(ref, () => ({
        // Explosion effect (for Exploding Kitten)
        explosion: (x = window.innerWidth / 2, y = window.innerHeight / 2) => {
            console.log('🎆 Explosion effect at', x, y);
            createEmitter(EXPLOSION_CONFIG, x, y);

            // Add screen shake effect via CSS
            document.body.classList.add('shake-effect');
            setTimeout(() => document.body.classList.remove('shake-effect'), 500);
        },

        // Sparkle effect (for playing a card)
        sparkle: (x, y) => {
            console.log('✨ Sparkle effect at', x, y);
            createEmitter(SPARKLE_CONFIG, x, y);
        },

        // Defuse success effect (green particles)
        defuseSuccess: (x = window.innerWidth / 2, y = window.innerHeight / 2) => {
            console.log('💫 Defuse effect at', x, y);
            createEmitter(DEFUSE_CONFIG, x, y);
        },

        // Draw card glow
        drawGlow: (x, y) => {
            const config = { ...SPARKLE_CONFIG, emitterLifetime: 0.2, maxParticles: 15 };
            createEmitter(config, x, y);
        }
    }));

    return (
        <div
            ref={containerRef}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: 1000
            }}
        />
    );
});

PixiEffects.displayName = 'PixiEffects';

export default PixiEffects;
