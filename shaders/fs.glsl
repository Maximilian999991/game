#version 300 es
precision mediump float;

in vec3 v_worldPos;
out vec4 outColor;

void main() {
	vec3 normal = normalize(cross(dFdx(v_worldPos), dFdy(v_worldPos)));
	vec3 sunDir = normalize(vec3(0.5, 1.0, 0.7));
	float light = max(dot(normal, sunDir), 0.2);
	vec3 baseColor = vec3(0.2, 0.7, 1.0);
	outColor = vec4(baseColor * light, 1.0);
}