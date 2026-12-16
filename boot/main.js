import { createCanvas, getWebGL, fetchShaders, applyShaders } from "./canvas.js";
import { init, clear, render, createObjekt } from "./draw.js";

async function main() {
	let wasmMemory = null;

	const importObject = {
		env: {
			print: (ptr, len) => {
				const bytes = new Uint8Array(wasmMemory.buffer, ptr, len);
				const decode = new TextDecoder("utf-8").decode(bytes);
				console.log(decode);
			},
			performance: () => Math.floor(performance.now()),
			clear: () => clear(),
			render: () => render(),
			wait_frame: new WebAssembly.Suspending(
				(ms) => new Promise((resolve) => {
					if (ms === undefined || ms === 0) {
						requestAnimationFrame(() => resolve());
					} else {
						setTimeout(() => resolve(), ms);
					}
				})
			)
		},
		wasi_snapshot_preview1: {
			fd_write: () => 0,
			fd_close: () => 0,
			fd_seek: () => 0,
			environ_sizes_get: () => 0,
			environ_get: () => 0,
			proc_exit: (code) => {
				console.log(`WASI proc_exit: ${code}`);
			}
		}
	};

	try {
		console.log("[Boot] (" + performance.now() + ") Start Fetching");

		const response = await fetch("./out/main.wasm");
		const shaders = await fetchShaders();
		if (!response.ok) {
			throw new Error("[Boot] (" + performance.now() + ") Fetching Error: " + response.status);
		}
		console.log("[Boot] (" + performance.now() + ") Ende Fetching");

		const dataBuffer = await response.arrayBuffer();

		console.log("[Boot] (" + performance.now() + ") Start Compiling");
		const { instance } = await WebAssembly.instantiate(
			dataBuffer,
			importObject
		);
		wasmMemory = instance.exports.memory;
		console.log("[Boot] (" + performance.now() + ") Ende Compiling");

		console.log("[Boot] (" + performance.now() + ") Run");
		console.log(" ");
		const canvas = createCanvas();
		const webgl = getWebGL(canvas);

		const pg = applyShaders(webgl, shaders);
		init(webgl, pg);
		createObjekt();

		const wasmMain = WebAssembly.promising(instance.exports.main);
		const exitCode = await wasmMain();
		console.log(" ");
		console.log("[Boot] (" + performance.now() + ") Exit-Code: " + exitCode);
	} catch (err) {
		console.error("[Boot] (" + performance.now() + ") Error: ", err);
	}
}

main();