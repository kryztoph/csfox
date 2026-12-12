(() => {
    'use strict';

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    class LiquidBackdrop {
        constructor(canvas) {
            this.canvas = canvas;
            this.gl = null;
            this.program = null;
            this.uniforms = null;
            this.startTime = performance.now();
            this.frame = null;
        }

        init() {
            try {
                this.gl = this.canvas.getContext('webgl', {
                    alpha: false,
                    antialias: false,
                    depth: false,
                    powerPreference: 'low-power'
                });
                if (!this.gl) throw new Error('WebGL is unavailable');

                const vertex = `
                    attribute vec2 a_position;
                    void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
                `;
                const fragment = `
                    precision highp float;
                    uniform vec2 u_resolution;
                    uniform float u_time;

                    float hash(vec2 p) {
                        p = fract(p * vec2(123.34, 456.21));
                        p += dot(p, p + 45.32);
                        return fract(p.x * p.y);
                    }

                    float noise(vec2 p) {
                        vec2 i = floor(p);
                        vec2 f = fract(p);
                        f = f * f * (3.0 - 2.0 * f);
                        return mix(
                            mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
                            f.y
                        );
                    }

                    float fbm(vec2 p) {
                        float value = 0.0;
                        float amplitude = 0.5;
                        mat2 rotation = mat2(0.8, -0.6, 0.6, 0.8);
                        for (int i = 0; i < 5; i++) {
                            value += amplitude * noise(p);
                            p = rotation * p * 2.03 + 0.17;
                            amplitude *= 0.5;
                        }
                        return value;
                    }

                    void main() {
                        vec2 uv = gl_FragCoord.xy / u_resolution.xy;
                        float aspect = u_resolution.x / u_resolution.y;
                        vec2 p = uv;
                        p.x *= aspect;

                        float time = u_time * 0.043;
                        vec2 warp = vec2(
                            fbm(p * 1.28 + vec2(time, 0.0)),
                            fbm(p * 1.54 + vec2(-time * 0.72, 2.1))
                        );
                        p += (warp - 0.5) * 0.14;

                        vec3 color = vec3(0.025, 0.054, 0.052);
                        vec2 blueCenter = vec2(aspect * 0.73 + sin(time) * 0.08, 0.72);
                        vec2 violetCenter = vec2(aspect * 0.86 + cos(time * 1.3) * 0.1, 0.34);
                        vec2 coralCenter = vec2(aspect * 0.36 + sin(time * 0.8) * 0.1, 0.12);
                        vec2 aquaCenter = vec2(aspect * 0.1, 0.48 + cos(time) * 0.09);

                        color += vec3(0.12, 0.38, 0.36) * exp(-length((p - blueCenter) * vec2(0.9, 1.1)) * 3.1) * 0.78;
                        color += vec3(0.21, 0.29, 0.42) * exp(-length((p - violetCenter) * vec2(1.15, 0.9)) * 3.35) * 0.64;
                        color += vec3(0.24, 0.49, 0.22) * exp(-length((p - coralCenter) * vec2(0.9, 1.25)) * 4.1) * 0.38;
                        color += vec3(0.15, 0.48, 0.36) * exp(-length((p - aquaCenter) * vec2(1.2, 0.82)) * 5.0) * 0.24;

                        float ribbon = sin((p.x * 1.15 + p.y * 1.7 + warp.x * 1.7 - time) * 4.2);
                        ribbon = pow(max(0.0, 1.0 - abs(ribbon)), 12.0);
                        color += vec3(0.19, 0.31, 0.29) * ribbon * 0.22;

                        float vignette = smoothstep(1.16, 0.24, length((uv - 0.5) * vec2(0.82, 1.0)));
                        color *= 0.68 + vignette * 0.36;
                        color += (hash(gl_FragCoord.xy + u_time) - 0.5) / 255.0;
                        gl_FragColor = vec4(pow(color, vec3(0.92)), 1.0);
                    }
                `;

                const vertexShader = this.compile(this.gl.VERTEX_SHADER, vertex);
                const fragmentShader = this.compile(this.gl.FRAGMENT_SHADER, fragment);
                this.program = this.gl.createProgram();
                this.gl.attachShader(this.program, vertexShader);
                this.gl.attachShader(this.program, fragmentShader);
                this.gl.linkProgram(this.program);
                if (!this.gl.getProgramParameter(this.program, this.gl.LINK_STATUS)) {
                    throw new Error(this.gl.getProgramInfoLog(this.program) || 'Shader link failed');
                }

                const vertices = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
                const buffer = this.gl.createBuffer();
                this.gl.bindBuffer(this.gl.ARRAY_BUFFER, buffer);
                this.gl.bufferData(this.gl.ARRAY_BUFFER, vertices, this.gl.STATIC_DRAW);

                const position = this.gl.getAttribLocation(this.program, 'a_position');
                this.gl.enableVertexAttribArray(position);
                this.gl.vertexAttribPointer(position, 2, this.gl.FLOAT, false, 0, 0);
                this.uniforms = {
                    resolution: this.gl.getUniformLocation(this.program, 'u_resolution'),
                    time: this.gl.getUniformLocation(this.program, 'u_time')
                };

                this.canvas.addEventListener('webglcontextlost', () => this.pause());
                window.addEventListener('resize', () => {
                    if (!this.canvas.hidden) this.resize();
                }, { passive: true });
                return true;
            } catch {
                return false;
            }
        }

        resume() {
            if (this.frame !== null || this.gl.isContextLost()) return;
            this.canvas.hidden = false;
            this.resize();
            this.frame = requestAnimationFrame(time => this.render(time));
        }

        pause() {
            cancelAnimationFrame(this.frame);
            this.frame = null;
            this.canvas.hidden = true;
        }

        compile(type, source) {
            const shader = this.gl.createShader(type);
            this.gl.shaderSource(shader, source);
            this.gl.compileShader(shader);
            if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
                throw new Error(this.gl.getShaderInfoLog(shader) || 'Shader compilation failed');
            }
            return shader;
        }

        resize() {
            if (!this.gl) return;
            const width = Math.max(1, Math.round(this.canvas.clientWidth));
            const height = Math.max(1, Math.round(this.canvas.clientHeight));
            if (this.canvas.width !== width || this.canvas.height !== height) {
                this.canvas.width = width;
                this.canvas.height = height;
            }
            this.gl.viewport(0, 0, width, height);
        }

        render(now) {
            this.gl.useProgram(this.program);
            this.gl.uniform2f(this.uniforms.resolution, this.canvas.width, this.canvas.height);
            this.gl.uniform1f(this.uniforms.time, (now - this.startTime) / 1000);
            this.gl.drawArrays(this.gl.TRIANGLES, 0, 6);
            this.frame = requestAnimationFrame(time => this.render(time));
        }
    }

    const canvas = document.getElementById('liquid-canvas');
    const effects = window.matchMedia('(min-width: 761px) and (prefers-reduced-motion: no-preference)');
    let renderer;

    const syncEffects = () => {
        if (!effects.matches || document.hidden) {
            renderer?.pause();
            return;
        }

        if (!renderer) {
            const backdrop = new LiquidBackdrop(canvas);
            if (!backdrop.init()) return;
            renderer = backdrop;
        }

        renderer.resume();
    };

    if (canvas) {
        syncEffects();
        effects.addEventListener('change', syncEffects);
        document.addEventListener('visibilitychange', syncEffects);
    }
})();
