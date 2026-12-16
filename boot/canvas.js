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
