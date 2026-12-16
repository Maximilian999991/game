#version 300 es

in vec3 a_position;
uniform mat4 u_matrix;
uniform mat4 u_model;

out vec3 v_worldPos;

void main() {
	vec4 worldPos = u_model * vec4(a_position, 1.0);
	v_worldPos = worldPos.xyz;
	gl_Position = u_matrix * worldPos;
}