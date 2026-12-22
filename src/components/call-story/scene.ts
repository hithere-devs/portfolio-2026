import {
	AdditiveBlending,
	BufferAttribute,
	CanvasTexture,
	CatmullRomCurve3,
	Color,
	DoubleSide,
	Group,
	InstancedBufferGeometry,
	Mesh,
	MeshBasicMaterial,
	PerspectiveCamera,
	Raycaster,
	Scene,
	ShaderMaterial,
	Sprite,
	SpriteMaterial,
	TorusGeometry,
	TubeGeometry,
	Vector2,
	Vector3,
	WebGLRenderer,
} from 'three';
import {
	beamFragment,
	beamVertex,
	CITATIONS,
	COUNT,
	fragmentShader,
	PAGE,
	vertexShader,
} from './shaders';

export type Metric = 'tools' | 'language';

/** Failure share before and after post-training. 0.125 is the middle of 85-90%. */
const FAIL: Record<Metric, [number, number]> = {
	tools: [0.4, 0.125],
	language: [0.4, 0.09],
};

export interface FrameInfo {
	/** 0..5, fractional. The integer part is the chapter, the rest is progress through it. */
	chapter: number;
	/** 0..1 progress of the first call becoming a full day. */
	grow: number;
	/** 0..1 progress of the post-training chapter. */
	fix: number;
	/** Screen positions for the pipeline labels, in CSS pixels. */
	labels: { x: number; y: number }[];
	/** 0..1 visibility of the pipeline labels. */
	labelOpacity: number;
	vertical: boolean;
}

interface Options {
	canvas: HTMLCanvasElement;
	/** Returns scroll progress through the story, 0..1. */
	progress: () => number;
	onFrame?: (info: FrameInfo) => void;
	/** `call` keeps the scene on the single lit cube, used beside the contact copy. */
	mode?: 'story' | 'call';
}

interface Pose {
	yaw: number;
	pitch: number;
	dist: number;
	y: number;
	/** Fraction of the viewport the subject is shifted right / down. */
	ox: number;
	oy: number;
}

export const CHAPTERS = 6;

const WIDE: Pose[] = [
	{ yaw: -14, pitch: 11, dist: 13.5, y: 0.25, ox: 0.2, oy: 0.04 },
	{ yaw: -7, pitch: 9, dist: 18.5, y: 0, ox: 0, oy: 0.15 },
	{ yaw: 36, pitch: 24, dist: 17, y: -0.1, ox: 0.19, oy: 0.02 },
	{ yaw: 30, pitch: 21, dist: 21, y: 0, ox: 0.19, oy: 0.02 },
	{ yaw: 52, pitch: 24, dist: 21, y: 0, ox: 0.19, oy: 0.02 },
	{ yaw: -25, pitch: 7, dist: 16.5, y: 0, ox: 0.18, oy: 0.03 },
];

const TALL: Pose[] = [
	{ yaw: -14, pitch: 13, dist: 17, y: 0.2, ox: 0, oy: -0.2 },
	{ yaw: -16, pitch: 5, dist: 34, y: 0, ox: -0.12, oy: -0.115 },
	{ yaw: 38, pitch: 24, dist: 34, y: 0, ox: 0, oy: -0.17 },
	{ yaw: 40, pitch: 22, dist: 47, y: 0, ox: 0, oy: -0.18 },
	{ yaw: 54, pitch: 24, dist: 47, y: 0, ox: 0, oy: -0.21 },
	{ yaw: -24, pitch: 7, dist: 33, y: 0, ox: 0, oy: -0.19 },
];

/** Formation shown in each chapter. Audit and training share the sliced block. */
const FORM = [0, 1, 2, 2, 2, 3];
const HOLD = 0.6;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => {
	const t = clamp(v);
	return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Three faces of a cube. The vertex shader flips them towards the camera. */
function cornerGeometry(count: number) {
	const h = 0.5;
	const position = new Float32Array([
		h, -h, -h, h, h, -h, h, h, h, h, -h, h,
		-h, h, -h, -h, h, h, h, h, h, h, h, -h,
		-h, -h, h, h, -h, h, h, h, h, -h, h, h,
	]);
	const normal = new Float32Array([
		1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0,
		0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0,
		0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1,
	]);
	const uv = new Float32Array([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1]);
	const g = new InstancedBufferGeometry();
	g.setAttribute('position', new BufferAttribute(position, 3));
	g.setAttribute('normal', new BufferAttribute(normal, 3));
	g.setAttribute('uv', new BufferAttribute(uv, 2));
	g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7, 8, 9, 10, 8, 10, 11]);
	g.instanceCount = count;
	return g;
}

function glowTexture() {
	const c = document.createElement('canvas');
	c.width = c.height = 128;
	const ctx = c.getContext('2d')!;
	const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
	g.addColorStop(0, 'rgba(120,160,255,0.75)');
	g.addColorStop(0.25, 'rgba(82,128,255,0.30)');
	g.addColorStop(1, 'rgba(82,128,255,0)');
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, 128, 128);
	return new CanvasTexture(c);
}

function cellPosition(page: number, line: number, col: number) {
	const row = 14 + line * 5 + 1;
	return new Vector3(
		(col - 62) * PAGE.cell + page * PAGE.dx - 1.1,
		(79.5 - row) * PAGE.cell + page * PAGE.dy - 0.55,
		-page * PAGE.dz + 1.4
	);
}

export class CallScene {
	private renderer: WebGLRenderer;
	private scene = new Scene();
	private camera = new PerspectiveCamera(30, 1, 0.1, 160);
	private material: ShaderMaterial;
	private gates = new Group();
	private gateMaterial = new MeshBasicMaterial({ color: '#5280ff', transparent: true, opacity: 0, depthWrite: false });
	private beams: ShaderMaterial[] = [];
	private beamGroup = new Group();
	private halo: Sprite;
	private raycaster = new Raycaster();
	private pointer = new Vector2(2, 2);
	private pointerTarget = 0;
	private push = 0;
	private size = { w: 1, h: 1 };
	private tall = false;
	private poses = WIDE;
	/** Phones vary a lot in height, so the subject is fitted to the space above the copy. */
	private fit = { zoom: 1, shift: 0 };
	private raf = 0;
	private last = 0;
	private clock = 0;
	private current = -1;
	private failBefore = FAIL.tools[0];
	private failAfter = FAIL.tools[1];
	private metric: Metric = 'tools';
	private dragging = false;
	private dragX = 0;
	private yaw = 0;
	private yawVelocity = 0;
	private dpr: number;
	private samples: number[] = [];
	private observer: ResizeObserver;
	private abort = new AbortController();
	private opts: Options;

	constructor(opts: Options) {
		this.opts = opts;
		const { canvas } = opts;
		this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
		// The shaders write display values directly, so nothing here is colour-managed.
		this.renderer.outputColorSpace = 'srgb-linear';
		const fog = new Color().setRGB(3 / 255, 7 / 255, 18 / 255, 'srgb-linear');
		this.renderer.setClearColor(fog, 1);
		this.dpr = Math.min(window.devicePixelRatio || 1, 1.75);

		this.material = new ShaderMaterial({
			vertexShader,
			fragmentShader,
			side: DoubleSide,
			uniforms: {
				uTime: { value: 0 },
				uFrom: { value: 0 },
				uTo: { value: 0 },
				uMix: { value: 0 },
				uGap: { value: 0 },
				uAmber: { value: 0 },
				uFix: { value: 0 },
				uFailBefore: { value: this.failBefore },
				uFailAfter: { value: this.failAfter },
				uCite: { value: 0 },
				uPipeLength: { value: 15 },
				uPipeRadius: { value: 1 },
				uVertical: { value: 0 },
				uRayO: { value: new Vector3() },
				uRayD: { value: new Vector3(0, 0, -1) },
				uPush: { value: 0 },
				uFog: { value: new Vector3(fog.r, fog.g, fog.b) },
				uFogRange: { value: new Vector2(14, 40) },
			},
		});
		const mesh = new Mesh(cornerGeometry(COUNT), this.material);
		mesh.frustumCulled = false;
		this.scene.add(mesh);

		this.gateMaterial.color.setRGB(0.32, 0.5, 1, 'srgb-linear');
		const ring = new TorusGeometry(1.42, 0.011, 6, 96);
		for (let i = 0; i < 4; i++) this.gates.add(new Mesh(ring, this.gateMaterial));
		this.scene.add(this.gates);

		for (const { brief, exhibit, ok } of CITATIONS) {
			const a = cellPosition(0, brief[0], brief[2]);
			const b = cellPosition(exhibit[0], exhibit[1], exhibit[3]);
			a.z += 0.12;
			b.z += 0.12;
			const m1 = a.clone().lerp(b, 0.3).add(new Vector3(1.15, 0.2, 0.7));
			const m2 = a.clone().lerp(b, 0.75).add(new Vector3(1.0, 0.15, 0.5));
			const material = new ShaderMaterial({
				vertexShader: beamVertex,
				fragmentShader: beamFragment,
				uniforms: {
					uDraw: { value: 0 },
					uTime: { value: 0 },
					uBroken: { value: ok ? 0 : 1 },
					uColor: { value: ok ? new Vector3(0.45, 0.62, 1) : new Vector3(1, 0.6, 0.22) },
				},
			});
			this.beams.push(material);
			this.beamGroup.add(new Mesh(new TubeGeometry(new CatmullRomCurve3([a, m1, m2, b]), 64, 0.014, 6), material));
		}
		this.scene.add(this.beamGroup);

		this.halo = new Sprite(
			new SpriteMaterial({ map: glowTexture(), blending: AdditiveBlending, transparent: true, depthWrite: false })
		);
		this.halo.position.set(0, 0.62, 0);
		this.halo.scale.setScalar(6.5);
		this.scene.add(this.halo);

		this.observer = new ResizeObserver(() => this.resize());
		this.observer.observe(canvas.parentElement!);
		this.resize();
		this.listen(canvas);
	}

	private listen(canvas: HTMLCanvasElement) {
		const { signal } = this.abort;
		const host = canvas.parentElement!;
		window.addEventListener(
			'pointermove',
			(e) => {
				if (this.dragging) {
					const dx = e.clientX - this.dragX;
					this.dragX = e.clientX;
					this.yawVelocity = -dx * 0.42;
					this.yaw += this.yawVelocity;
				}
				const r = host.getBoundingClientRect();
				this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
				this.pointerTarget = e.pointerType === 'mouse' || this.dragging ? 1 : 0;
			},
			{ passive: true, signal }
		);
		canvas.addEventListener(
			'pointerdown',
			(e) => {
				this.dragging = true;
				this.dragX = e.clientX;
			},
			{ signal }
		);
		const end = () => {
			this.dragging = false;
			this.pointerTarget = 0;
		};
		window.addEventListener('pointerup', end, { signal });
		window.addEventListener('pointercancel', end, { signal });
		document.documentElement.addEventListener('pointerleave', () => (this.pointerTarget = 0), { signal });
	}

	setMetric(metric: Metric) {
		this.metric = metric;
	}

	start() {
		if (this.raf) return;
		this.last = performance.now();
		const loop = (now: number) => {
			this.raf = requestAnimationFrame(loop);
			const ms = now - this.last;
			this.last = now;
			this.adapt(ms);
			this.render(Math.min(ms / 1000, 0.05));
		};
		this.raf = requestAnimationFrame(loop);
	}

	stop() {
		cancelAnimationFrame(this.raf);
		this.raf = 0;
		this.samples = [];
	}

	/** Drop resolution before dropping frames. The cube count never changes. */
	private adapt(ms: number) {
		if (ms > 200) return;
		this.samples.push(ms);
		if (this.samples.length < 45) return;
		const sorted = this.samples.sort((a, b) => a - b);
		const median = sorted[22];
		this.samples = [];
		if (median > 24 && this.dpr > 0.85) {
			this.dpr = Math.max(0.8, this.dpr * 0.8);
			this.resize();
		}
	}

	private resize() {
		const host = this.renderer.domElement.parentElement!;
		const w = host.clientWidth || 1;
		const h = host.clientHeight || 1;
		this.size = { w, h };
		this.tall = w / h < 0.95;
		this.poses = this.tall ? TALL : WIDE;
		const nav = 72;
		const copy = this.opts.mode === 'call' ? 480 : h < 760 ? 318 : 400;
		const free = Math.max(140, h - nav - copy);
		this.fit = this.tall
			? { zoom: clamp(0.44 / (free / h), 0.86, 1.6), shift: (nav + free / 2) / h - 0.5 + 0.19 }
			: { zoom: 1, shift: 0 };
		this.renderer.setPixelRatio(this.dpr);
		this.renderer.setSize(w, h, false);
		this.camera.aspect = w / h;

		const length = this.tall ? 10 : 15;
		const radius = this.tall ? 0.86 : 1.1;
		const u = this.material.uniforms;
		u.uPipeLength.value = length;
		u.uPipeRadius.value = radius;
		u.uVertical.value = this.tall ? 1 : 0;
		this.gates.children.forEach((gate, i) => {
			const at = ((i + 1) / 5 - 0.5) * length;
			gate.position.set(this.tall ? 0 : at, this.tall ? -at : 0, 0);
			gate.rotation.set(this.tall ? Math.PI / 2 : 0, this.tall ? 0 : Math.PI / 2, 0);
			gate.scale.setScalar(radius);
		});
	}

	private render(dt: number) {
		this.clock += dt;
		const u = this.material.uniforms;
		const call = this.opts.mode === 'call';
		const target = call ? 0 : clamp(this.opts.progress()) * (CHAPTERS - 1 + HOLD);
		if (this.current < 0) this.current = target;
		this.current = lerp(this.current, target, 1 - Math.exp(-dt * 7));
		const c = this.current;
		const index = Math.min(CHAPTERS - 1, Math.floor(c));
		const next = Math.min(CHAPTERS - 1, index + 1);
		const move = index === next ? 0 : clamp((c - index - HOLD) / (1 - HOLD));
		const eased = smooth(move);

		u.uTime.value = this.clock;
		u.uFrom.value = FORM[index];
		u.uTo.value = FORM[next];
		u.uMix.value = FORM[index] === FORM[next] ? 0 : move;

		// Chapter 3 slices the block, chapter 4 trains it back together.
		const sliced = smooth((c - 2.62) / 0.36) * (1 - smooth((c - 4.35) / 0.35) * 0.75);
		u.uGap.value = sliced * 0.46;
		u.uAmber.value = smooth((c - 2.8) / 0.3);
		const fix = clamp((c - 3.72) / 0.72);
		u.uFix.value = fix;
		const [before, after] = FAIL[this.metric];
		const settle = 1 - Math.exp(-dt * 6);
		this.failBefore = lerp(this.failBefore, before, settle);
		this.failAfter = lerp(this.failAfter, after, settle);
		u.uFailBefore.value = this.failBefore;
		u.uFailAfter.value = this.failAfter;

		const cite = smooth((c - 4.98) / 0.3);
		u.uCite.value = cite;
		this.beamGroup.visible = cite > 0.01;
		this.beams.forEach((m, i) => {
			m.uniforms.uTime.value = this.clock;
			m.uniforms.uDraw.value = smooth((c - 5.06 - i * 0.09) / 0.26);
		});

		const gate = smooth((c - 0.86) / 0.2) * (1 - smooth((c - 1.6) / 0.16));
		this.gateMaterial.opacity = gate * 0.55;
		this.gates.visible = gate > 0.01;
		this.halo.visible = c < 0.95;
		(this.halo.material as SpriteMaterial).opacity = (1 - smooth((c - 0.55) / 0.3)) * (0.86 + Math.sin(this.clock * 2) * 0.14);

		// Camera
		if (!this.dragging) {
			this.yaw += this.yawVelocity;
			this.yawVelocity *= Math.exp(-dt * 4);
			this.yaw *= Math.exp(-dt * 0.55);
		}
		const a = this.poses[index];
		const b = this.poses[next];
		const mix = (k: keyof Pose) => lerp(a[k], b[k], eased);
		const drift = Math.sin(this.clock * 0.14) * 4 + (c - index) * 9 * (FORM[index] === 1 ? 0.4 : 1);
		const yaw = ((mix('yaw') + this.yaw + (index === 5 ? drift * 0.45 : drift)) * Math.PI) / 180;
		const pitch = (mix('pitch') * Math.PI) / 180;
		const dist = mix('dist') * (call ? 0.82 : 1) * this.fit.zoom;
		const y = mix('y');
		this.camera.position.set(
			Math.sin(yaw) * Math.cos(pitch) * dist,
			Math.sin(pitch) * dist + y,
			Math.cos(yaw) * Math.cos(pitch) * dist
		);
		this.camera.lookAt(0, y, 0);
		const { w, h } = this.size;
		const ox = call ? (this.tall ? 0 : 0.2) : mix('ox');
		const oy = (call ? (this.tall ? -0.2 : 0.02) : mix('oy')) + this.fit.shift;
		this.camera.setViewOffset(w, h, -ox * w, -oy * h, w, h);
		this.camera.updateMatrixWorld();
		const flat = FORM[index] === 0 ? 1 - eased : FORM[next] === 0 ? eased : 0;
		u.uFogRange.value.set(lerp(dist + 5, dist - 2, flat), lerp(dist + 30, dist + 17, flat));

		// Pointer
		this.push = lerp(this.push, this.pointerTarget, 1 - Math.exp(-dt * 5));
		u.uPush.value = this.push;
		if (this.push > 0.01) {
			this.raycaster.setFromCamera(this.pointer, this.camera);
			u.uRayO.value.copy(this.raycaster.ray.origin);
			u.uRayD.value.copy(this.raycaster.ray.direction);
		}

		this.renderer.render(this.scene, this.camera);

		if (this.opts.onFrame) {
			const length = u.uPipeLength.value;
			const reach = u.uPipeRadius.value * 1.62;
			const labels = [0, 1, 2, 3, 4].map((i) => {
				const at = ((i + 0.5) / 5 - 0.5) * length;
				const p = (this.tall ? new Vector3(reach, -at, 0) : new Vector3(at, -reach, 0)).project(this.camera);
				return { x: ((p.x + 1) / 2) * w, y: ((1 - p.y) / 2) * h };
			});
			this.opts.onFrame({
				chapter: c,
				grow: smooth((c - 1.66) / 0.36),
				fix,
				labels,
				labelOpacity: gate,
				vertical: this.tall,
			});
		}
	}

	dispose() {
		this.stop();
		this.abort.abort();
		this.observer.disconnect();
		this.scene.traverse((o) => {
			if (o instanceof Mesh) {
				o.geometry.dispose();
				(o.material as ShaderMaterial).dispose();
			}
		});
		(this.halo.material as SpriteMaterial).map?.dispose();
		this.halo.material.dispose();
		this.renderer.dispose();
	}
}
