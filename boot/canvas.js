export function createCanvas() {
	const canvas = document.createElement("canvas");
	function resize() {
		canvas.width = window.innerWidth;
		canvas.height = window.innerHeight;
	}
	resize();
	window.addEventListener("resize", resize);
	document.body.appendChild(canvas);
	return canvas;
}

export function getWebGL(canvas) {
	const webgl = canvas.getContext("webgl2", {
		alpha: false,
		antialias: false,
		powerPreference: "high-performance"
	})
	if (!webgl) {
		throw new Error("WebGL2 Not Suportet")
	}
	return webgl;
}

export async function fetchShaders() {
	async function loadShader(url) {
		const res = await fetch(url);
		if (!res.ok) {
			throw new Error("Shader Download Error (" + url + "):" + res.status);
		}
		return res.text();
	}

	const [vs, fs] = await Promise.all([
		loadShader("./shaders/vs.glsl"),
		loadShader("./shaders/fs.glsl"),
	]);

	return { vs, fs };
}

export function applyShaders(webgl, { vs, fs }) {
	function compileShader(type, source) {
		const shader = webgl.createShader(type);
		webgl.shaderSource(shader, source);
		webgl.compileShader(shader);
		if (!webgl.getShaderParameter(shader, webgl.COMPILE_STATUS)) {
			const info = webgl.getShaderInfoLog(shader);
			webgl.deleteShader(shader);
			throw new Error("Shader Compile Error: " + info);
		}
		return shader;
	}

	const vertexShader = compileShader(webgl.VERTEX_SHADER, vs);
	const fragmentShader = compileShader(webgl.FRAGMENT_SHADER, fs);

	const program = webgl.createProgram();
	webgl.attachShader(program, vertexShader);
	webgl.attachShader(program, fragmentShader);
	webgl.linkProgram(program);

	webgl.deleteShader(vertexShader);
	webgl.deleteShader(fragmentShader);

	if (!webgl.getProgramParameter(program, webgl.LINK_STATUS)) {
		const info = webgl.getProgramInfoLog(program);
		webgl.deleteProgram(program);
		throw new Error("Program Link Error: " + info);
	}

	webgl.useProgram(program);
	return program;
}