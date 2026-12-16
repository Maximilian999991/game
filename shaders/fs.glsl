#version 300 es
precision mediump float;

uniform vec2 u_resolution;
out vec4 fragColor;

void main() {
    float x = gl_FragCoord.x / max(u_resolution.x, 1.0);

    if (x < 1.0 / 3.0) {
        // Rot
        fragColor = vec4(1.0, 0.0, 0.0, 1.0);
    } else if (x < 2.0 / 3.0) {
        // Gruen
        fragColor = vec4(0.0, 1.0, 0.0, 1.0);
    } else {
        // Blau
        fragColor = vec4(0.0, 0.0, 1.0, 1.0);
    }
}