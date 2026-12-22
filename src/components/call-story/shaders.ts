/**
 * Every cube is one call. All 100,000 positions are computed on the GPU from
 * gl_InstanceID, so there are no per-instance buffers to upload and a formation
 * change costs nothing on the CPU.
 *
 * Formations:
 *   0 floor   400 x 250 field, one cube lit, sound rings travelling outwards
 *   1 pipe    speech bars -> tokens -> model -> tools -> speech bars
 *   2 block   50 x 40 x 50, which is exactly 100,000
 *   3 slabs   the same block cut into 10 domains, amber = failing share
 *   4 pages   5 sheets of 125 x 160 cells, a brief in front of its exhibits
 */
export const COUNT = 100_000;

/** Shared with scene.ts so the citation beams land on the right cells. */
export const PAGE = { cols: 125, rows: 160, cell: 0.037, dx: 0.62, dy: 0.3, dz: 0.85 };

/** [page, line, first column, last column] for each citation, brief then exhibit. */
export const CITATIONS = [
	{ brief: [9, 62, 98], exhibit: [1, 6, 84, 116], ok: true },
	{ brief: [15, 20, 58], exhibit: [2, 12, 90, 118], ok: true },
	{ brief: [21, 70, 104], exhibit: [3, 19, 92, 118], ok: false },
] as const;

const citationGlsl = CITATIONS.map(({ brief, exhibit, ok }) => {
	const tone = ok ? '1.0' : '2.0';
	return `
	if (page == 0 && line == ${brief[0]} && col >= ${brief[1]} && col <= ${brief[2]}) mark = ${tone};
	if (page == ${exhibit[0]} && line == ${exhibit[1]} && col >= ${exhibit[2]} && col <= ${exhibit[3]}) mark = ${tone};`;
}).join('');

export const vertexShader = /* glsl */ `
precision highp float;
precision highp int;

uniform float uTime;
uniform float uFrom;
uniform float uTo;
uniform float uMix;
uniform float uGap;
uniform float uAmber;
uniform float uFix;
uniform float uFailBefore;
uniform float uFailAfter;
uniform float uCite;
uniform float uPipeLength;
uniform float uPipeRadius;
uniform float uVertical;
uniform vec3 uRayO;
uniform vec3 uRayD;
uniform float uPush;
uniform vec3 uFog;
uniform vec2 uFogRange;

varying vec3 vColor;
varying vec2 vFace;
varying float vFog;
varying float vGlow;

const float PI = 3.14159265;
const vec3 AMBER = vec3(1.0, 0.60, 0.22);
const vec3 BRAND = vec3(0.32, 0.50, 1.0);
const vec3 ICE = vec3(0.86, 0.91, 1.0);
const vec3 DEEP = vec3(0.050, 0.085, 0.225);

struct Form { vec3 p; vec3 s; float tone; float glow; float amber; };

uvec3 pcg(uvec3 v) {
	v = v * 1664525u + 1013904223u;
	v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
	v ^= v >> 16u;
	v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
	return v;
}
vec3 rand3(int a, int b) { return vec3(pcg(uvec3(uint(a), uint(b), 77u))) / 4294967295.0; }

mat3 rotAxis(vec3 a, float t) {
	float c = cos(t), s = sin(t), k = 1.0 - c;
	return mat3(
		c + a.x * a.x * k, a.x * a.y * k + a.z * s, a.x * a.z * k - a.y * s,
		a.x * a.y * k - a.z * s, c + a.y * a.y * k, a.y * a.z * k + a.x * s,
		a.x * a.z * k + a.y * s, a.y * a.z * k - a.x * s, c + a.z * a.z * k
	);
}

Form floorForm(int id) {
	Form f;
	vec2 c = (vec2(float(id % 400), float(id / 400)) - vec2(200.0, 125.0)) * 0.2;
	float d = length(c);
	float phase = d * 1.9 - uTime * 2.1;
	float env = exp(-d * 0.085) * smoothstep(0.2, 1.6, d);
	float crest = pow(0.5 + 0.5 * sin(phase), 3.0) * env;
	f.p = vec3(c.x, crest * 0.42 - 0.7, c.y);
	f.s = vec3(0.055 + crest * 0.05);
	f.tone = 0.16 + crest * 1.1;
	f.glow = crest * 0.35;
	f.amber = 0.0;
	if (id == 50200) {
		f.p = vec3(0.0, 0.62 + sin(uTime * 1.3) * 0.07, 0.0);
		f.s = vec3(1.0);
		f.tone = 1.0;
		f.glow = 1.0;
	}
	return f;
}

// Calls travel down the pipe in 150 groups. A group is a bar of audio, then a
// token, then part of the model, then a tool request, then a bar of audio again.
Form pipeForm(int id, vec3 r) {
	Form f;
	int group = id % 150;
	vec3 g = rand3(group, 9);
	float u = fract((float(group) + 0.5) / 150.0 + uTime * 0.022);
	float q = u * 5.0;
	int seg = int(floor(q));
	float k = fract(q);
	vec3 o = r - 0.5;
	float R = uPipeRadius;
	float x = (u - 0.5) * uPipeLength;

	float talk = abs(sin(u * 31.0 + g.x * 2.4) * sin(u * 11.0 + 1.0)) * 0.85 + 0.12;
	vec3 voice = vec3(x + o.x * 0.05, o.y * 2.3 * talk * R, o.z * 0.34 * R);
	vec3 token = vec3(x + o.x * 0.075, (floor(g.y * 3.0) - 1.0) * 0.5 * R + o.y * 0.30 * R, (floor(g.z * 3.0) - 1.0) * 0.5 * R + o.z * 0.30 * R);

	float mid = (2.5 / 5.0 - 0.5) * uPipeLength;
	vec3 dir = normalize(o + vec3(1e-4));
	float spin = uTime * 0.55 + r.x * 0.8;
	dir.xz = mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * dir.xz;
	float shell = (r.y > 0.45 ? 1.05 : 0.62) + 0.07 * sin(dir.y * 9.0 + uTime * 2.0);
	vec3 model = vec3(mid, 0.0, 0.0) + dir * shell * R;

	float lane = float(group % 4);
	float la = lane * PI * 0.5 + 0.6;
	float open = sin(PI * clamp(k, 0.0, 1.0));
	vec3 tool = vec3(x + o.x * 0.11, cos(la) * open * 0.95 * R + o.y * 0.26 * R, sin(la) * open * 0.95 * R + o.z * 0.26 * R);

	vec3 cur, prev;
	float tone, ptone;
	if (seg == 0) { cur = voice; prev = voice; tone = 0.85; ptone = 0.85; }
	else if (seg == 1) { cur = token; prev = voice; tone = 0.62; ptone = 0.85; }
	else if (seg == 2) { cur = model; prev = token; tone = 0.95; ptone = 0.62; }
	else if (seg == 3) { cur = tool; prev = model; tone = 0.62; ptone = 0.95; }
	else { cur = voice; prev = tool; tone = 1.05; ptone = 0.62; }
	float w = smoothstep(0.0, seg == 2 || seg == 3 ? 0.34 : 0.2, k + r.z * 0.04);
	f.p = mix(prev, cur, w);
	f.tone = mix(ptone, tone, w);
	if (uVertical > 0.5) f.p = vec3(f.p.y, -f.p.x, f.p.z);
	f.s = vec3(0.046) * smoothstep(0.0, 0.03, u) * smoothstep(1.0, 0.97, u);
	f.glow = seg == 4 ? 0.28 * w : 0.06;
	f.amber = 0.0;
	return f;
}

Form blockForm(int id, vec3 r, float gap) {
	Form f;
	int ix = id % 50;
	int iy = (id / 50) % 40;
	int iz = id / 2000;
	vec3 cell = vec3(float(ix), float(iy), float(iz));
	vec3 c = (cell - vec3(24.5, 19.5, 24.5)) * 0.094;
	float slab = float(ix / 5) - 4.5;
	c.x += slab * gap;
	f.p = c;
	f.s = vec3(0.078);

	// Darken towards the lower edges so the mass reads as one solid.
	float h = cell.y / 39.0;
	f.tone = 0.30 + 0.34 * h + (r.x - 0.5) * 0.20;
	f.glow = 0.0;

	// Live traffic: a few cells brighten and fade like calls connecting.
	float beat = fract(r.y * 13.0 + uTime * (0.10 + r.z * 0.16));
	float live = step(0.90, r.x) * smoothstep(0.0, 0.08, beat) * smoothstep(0.55, 0.1, beat);
	f.glow += live * 0.75 * (1.0 - uAmber);

	// Failing share. Cubes between the two rates are the ones training recovers.
	float fails = step(r.z, uFailBefore);
	float recovers = fails * step(uFailAfter, r.z);
	float tau = clamp(uFix * 1.7 - r.y * 0.7, 0.0, 1.0) * recovers;
	float lift = sin(PI * tau);
	float a = r.x * 2.0 * PI + uTime * 0.25 + tau * 3.4;
	float ringR = 4.9 + (r.y - 0.5) * 1.0;
	vec3 ring = vec3(cos(a) * ringR, (r.z / max(uFailBefore, 0.01) - 0.5) * 0.5 + sin(a * 2.0) * 0.35, sin(a) * ringR);
	f.p = mix(f.p, ring, smoothstep(0.0, 1.0, lift));
	f.amber = fails * uAmber * (1.0 - smoothstep(0.42, 0.62, tau) * recovers);
	f.p += (rand3(id, 4) - 0.5) * 0.11 * f.amber;
	f.glow = max(f.glow, lift * 0.6);
	return f;
}

Form pageForm(int id, vec3 r) {
	Form f;
	int page = id / 20000;
	int n = id % 20000;
	int col = n % ${PAGE.cols};
	int row = n / ${PAGE.cols};
	int line = (row - 14) / 5;
	int inLine = (row - 14) - line * 5;
	float pg = float(page);
	f.p = vec3(
		(float(col) - 62.0) * ${PAGE.cell} + pg * ${PAGE.dx} - 1.1,
		(79.5 - float(row)) * ${PAGE.cell} + pg * ${PAGE.dy} - 0.55,
		-pg * ${PAGE.dz} + 1.4
	);

	bool body = row >= 14 && row < 148 && col >= 12 && col < 113;
	vec3 lr = rand3(line * 31 + page * 977, 21);
	float word = rand3(line * 131 + page * 7919 + (col + int(lr.x * 9.0)) / 9, 5).x;
	bool gapCell = (col + int(lr.x * 9.0)) % 9 == 0;
	bool shortLine = (line % 7 == 6);
	bool ink = body && inLine < 2 && !gapCell && word > 0.05 && !(shortLine && col > 48) && !(line % 7 == 0 && col < 20);
	if (page == 0 && line == 0) ink = body && inLine < 3 && col < 84;

	float mark = 0.0;
	if (inLine < 3 && row >= 14) { ${citationGlsl}
	}

	f.s = ink ? vec3(0.036, 0.036, 0.07) : vec3(0.0368, 0.0368, 0.012);
	f.tone = ink ? 0.98 - pg * 0.10 : 0.14 - pg * 0.012;
	f.glow = ink ? 0.10 : 0.0;
	f.amber = 0.0;
	if (mark > 0.5) {
		f.s = vec3(0.037, 0.037, 0.07 + 0.14 * uCite);
		f.tone = 1.0;
		f.glow = max(0.1, uCite);
		f.amber = mark > 1.5 ? uCite : 0.0;
	}
	return f;
}

Form pick(float which, int id, vec3 r) {
	if (which < 0.5) return floorForm(id);
	if (which < 1.5) return pipeForm(id, r);
	if (which < 2.5) return blockForm(id, r, uGap);
	return pageForm(id, r);
}

void main() {
	int id = gl_InstanceID;
	vec3 r = rand3(id, 1);
	Form f = pick(uFrom, id, r);
	float spin = 0.0;
	if (uMix > 0.0005) {
		Form b = pick(uTo, id, r);
		float t = smoothstep(0.0, 1.0, clamp(uMix * 1.6 - r.x * 0.6, 0.0, 1.0));
		float arc = sin(PI * t);
		vec3 q = mix(f.p, b.p, t);
		vec3 scatter = rand3(id, 3) - 0.5;
		q += scatter * vec3(3.2, 2.4, 3.2) * arc;
		f.p = q;
		f.s = mix(f.s, b.s, t);
		f.tone = mix(f.tone, b.tone, t);
		f.glow = mix(f.glow, b.glow, t);
		f.amber = mix(f.amber, b.amber, t);
		spin = arc * (2.0 + r.y * 3.0);
	}

	// The pointer pushes calls out of its way.
	vec3 rel = f.p - uRayO;
	vec3 away = rel - uRayD * dot(rel, uRayD);
	float dist = length(away);
	float push = exp(-dist * dist * 2.6) * uPush * (1.0 - step(0.5, f.s.x));
	f.p += (away / max(dist, 0.02)) * push * 0.55 - uRayD * push * 0.75;
	f.glow += push * 0.35;
	spin += push * 1.4;

	mat3 m = spin > 0.001 ? rotAxis(normalize(rand3(id, 6) - 0.5 + vec3(1e-3)), spin) : mat3(1.0);

	// Only the three faces that can face the camera are ever drawn.
	vec3 toCam = (cameraPosition - f.p) * m;
	vec3 flip = vec3(toCam.x < 0.0 ? -1.0 : 1.0, toCam.y < 0.0 ? -1.0 : 1.0, toCam.z < 0.0 ? -1.0 : 1.0);
	vec3 local = position * flip * f.s;
	vec3 n = m * (normal * flip);
	vec4 view = viewMatrix * vec4(f.p + m * local, 1.0);
	gl_Position = projectionMatrix * view;

	vec3 base = mix(DEEP, BRAND, clamp(f.tone, 0.0, 1.0));
	base = mix(base, ICE, clamp(f.tone * f.tone * 0.34 + (f.tone - 0.8) * 0.8, 0.0, 0.75));
	float key = max(dot(n, normalize(vec3(-0.35, 0.86, 0.48))), 0.0);
	float rim = max(dot(n, normalize(vec3(0.9, 0.05, 0.25))), 0.0);
	vec3 lit = base * (0.30 + 1.05 * key) + BRAND * rim * 0.16;
	vec3 hot = mix(mix(BRAND, ICE, 0.72), AMBER, clamp(f.amber, 0.0, 1.0)) * (0.62 + 0.52 * key + 0.12 * rim);
	vColor = mix(lit, hot, clamp(max(f.glow, f.amber), 0.0, 1.0));
	vGlow = clamp(max(f.glow, f.amber), 0.0, 1.0);
	vFace = uv - 0.5;
	vFog = smoothstep(uFogRange.x, uFogRange.y, -view.z);
	vColor = mix(vColor, uFog, vFog);
}
`;

export const fragmentShader = /* glsl */ `
precision highp float;
varying vec3 vColor;
varying vec2 vFace;
varying float vFog;
varying float vGlow;

void main() {
	// Bevel: a bright edge that fades out once a cube is only a few pixels wide.
	vec2 a = abs(vFace);
	float edge = max(a.x, a.y);
	float px = fwidth(edge);
	float bevel = smoothstep(0.5 - max(0.035, px * 1.5), 0.5, edge) * clamp(1.0 - px * 9.0, 0.0, 1.0);
	vec3 c = vColor * (1.0 + bevel * 0.55 * (1.0 - vFog)) + bevel * 0.03 * (1.0 - vFog);
	gl_FragColor = vec4(c, 1.0);
}
`;

/** Citation beams: a dash of light runs from the brief to the exhibit. */
export const beamVertex = /* glsl */ `
varying float vAlong;
void main() {
	vAlong = uv.x;
	gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const beamFragment = /* glsl */ `
precision highp float;
varying float vAlong;
uniform float uDraw;
uniform float uTime;
uniform vec3 uColor;
uniform float uBroken;
void main() {
	if (vAlong > uDraw) discard;
	if (uBroken > 0.5 && fract(vAlong * 16.0) > 0.5) discard;
	float pulse = smoothstep(0.12, 0.0, abs(fract(vAlong - uTime * 0.35) - 0.5));
	gl_FragColor = vec4(uColor * (0.75 + pulse * 0.7), 1.0);
}
`;
