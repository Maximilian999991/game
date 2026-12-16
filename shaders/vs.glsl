#version 300 es

// Eingehende Attribute/Vektoren werden deklariert, aber absichtlich ignoriert
in vec3 a_position;
in vec3 a_normal;
in vec2 a_texcoord;

void main() {
    // Ignoriert alle Eingabevektoren und gibt eine feste Clip-Space-Position aus
    gl_Position = vec4(0.0, 0.0, 0.0, 1.0);
}