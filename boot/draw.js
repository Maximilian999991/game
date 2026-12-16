/** @type {WebGL2RenderingContext} */
let webgl = null;
/** @type {WebGLProgram} */
let program = null;

export function init(_webgl, _program) {
	webgl = _webgl;
	program = _program;
}

function createCameraMatrix() {
	const fov = Math.PI / 4;
	const aspect = webgl.canvas.width / webgl.canvas.height;
	const near = 0.1;
	const far = 2000;

	const f = 1.0 / Math.tan(fov / 2);
	const nf = 1 / (near - far);

	const camX = Math.sin(performance.now() * 0.001) * 100;
	const camY = Math.cos(performance.now() * 0.0005 * Math.PI) * 100;
	const camZ = 300;

	const tx = -camX;
	const ty = -camY;
	const tz = -camZ;

	// Perspective * Translation(-camX, -camY, -camZ) in column-major order
	return new Float32Array([
		f / aspect, 0, 0, 0,
		0, f, 0, 0,
		0, 0, (far + near) * nf, -1,
		(f / aspect) * tx, f * ty, (far + near) * nf * tz + 2 * far * near * nf, -tz,
	]);
}

function createObjectMatrix() {
	const t = performance.now() * 0.001;
	const rx = t * 0.9;
	const ry = t * 1.3;

	const cx = Math.cos(rx), sx = Math.sin(rx);
	const cy = Math.cos(ry), sy = Math.sin(ry);

	// Rotation Y * Rotation X (column-major)
	return new Float32Array([
		cy, 0, -sy, 0,
		sx * sy, cx, sx * cy, 0,
		cx * sy, -sx, cx * cy, 0,
		0, 0, 0, 1,
	]);
}

/** @type {WebGLVertexArrayObject} */
let gVao = null;
export function createObjekt() {
	const s = 50;
	const vertices = new Float32Array([
		-s, -s, s,
		s, -s, s,
		s, s, s,
		-s, s, s,
		-s, -s, -s,
		s, -s, -s,
		s, s, -s,
		-s, s, -s,
	]);

	const indices = new Uint16Array([
		0, 1, 2, 0, 2, 3, // vorne
		5, 4, 7, 5, 7, 6, // hinten
		4, 0, 3, 4, 3, 7, // links
		1, 5, 6, 1, 6, 2, // rechts
		3, 2, 6, 3, 6, 7, // oben
		4, 5, 1, 4, 1, 0, // unten
	]);

	if (!webgl || !program) {
		throw new Error("webgl und program muessen zuerst ueber init() gesetzt werden.");
	}

	const positionLocation = webgl.getAttribLocation(program, "a_position");
	if (positionLocation === -1) {
		console.warn("Attribut 'a_position' nicht gefunden oder im Shader ungenutzt.");
		return;
	}

	const vao = webgl.createVertexArray();
	const buffer = webgl.createBuffer();
	const indexBuffer = webgl.createBuffer();
	if (!vao || !buffer || !indexBuffer) {
		throw new Error("Konnte VAO oder Buffer nicht erstellen.");
	}

	webgl.bindVertexArray(vao);

	webgl.bindBuffer(webgl.ARRAY_BUFFER, buffer);
	webgl.bufferData(webgl.ARRAY_BUFFER, vertices, webgl.STATIC_DRAW);

	webgl.bindBuffer(webgl.ELEMENT_ARRAY_BUFFER, indexBuffer);
	webgl.bufferData(webgl.ELEMENT_ARRAY_BUFFER, indices, webgl.STATIC_DRAW);

	webgl.enableVertexAttribArray(positionLocation);
	webgl.vertexAttribPointer(positionLocation, 3, webgl.FLOAT, false, 0, 0);

	webgl.bindVertexArray(null);
	webgl.bindBuffer(webgl.ARRAY_BUFFER, null);
	webgl.bindBuffer(webgl.ELEMENT_ARRAY_BUFFER, null);

	gVao = vao;
}

export function clear() {
	if (!webgl) return;

	webgl.viewport(0, 0, webgl.canvas.width, webgl.canvas.height);
	webgl.enable(webgl.DEPTH_TEST);
	webgl.clearColor(0.08, 0.08, 0.12, 1.0);
	webgl.clear(webgl.COLOR_BUFFER_BIT | webgl.DEPTH_BUFFER_BIT);
}

export function render() {
	if (!webgl || !program || !gVao) return;

	webgl.useProgram(program);
	webgl.bindVertexArray(gVao);

	const uMatrix = webgl.getUniformLocation(program, "u_matrix");
	if (uMatrix !== null) {
		const matrix = createCameraMatrix();
		webgl.uniformMatrix4fv(uMatrix, false, matrix);
	}

	const uModel = webgl.getUniformLocation(program, "u_model");
	if (uModel !== null) {
		const modelMatrix = createObjectMatrix();
		webgl.uniformMatrix4fv(uModel, false, modelMatrix);
	}

	const uResolution = webgl.getUniformLocation(program, "u_resolution");
	if (uResolution !== null) {
		webgl.uniform2f(uResolution, webgl.canvas.width, webgl.canvas.height);
	}

	webgl.drawElements(webgl.TRIANGLES, 36, webgl.UNSIGNED_SHORT, 0);

	webgl.bindVertexArray(null);
}