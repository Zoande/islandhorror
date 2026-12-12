import { Cast, loadCast } from "./cast.ts";
import { paths, resolution } from "./paths.ts";
import { lightGrid } from "./lights.ts";
import { mat4 } from "gl-matrix";
import { Mesh, type V, add, scale } from "./geometry.ts";
import { rng, smooth, sheltered, type Lamp } from "./world.ts";
import source from "./island.wgsl?raw";

export type Camera = {
  eye: V;
  zoom?: number;
  dark?: boolean;
  beaconOut?: boolean;
  depart?: number;
  launch?: number;
  underground?: boolean;
  yaw: number;
  pitch: number;
  time: number;
  flash: number;
  storm: number;
  fear: number;
  shock: number;
  black: number;
};
const layout: GPUVertexBufferLayout = {
  arrayStride: 20,
  attributes: [
    { format: "float32x3", offset: 0, shaderLocation: 0 },
    { format: "snorm8x4", offset: 12, shaderLocation: 1 },
    { format: "unorm8x4", offset: 16, shaderLocation: 2 },
  ],
};
function projection(origin: V, dir: V, angle: number, ratio = 1) {
  const p = angle
    ? mat4.perspectiveZO(mat4.create(), angle, ratio, 0.06, 400)
    : mat4.orthoZO(mat4.create(), -210, 210, -210, 210, 0.1, 510);
  return mat4.multiply(
    p,
    p,
    mat4.lookAt(mat4.create(), origin, add(origin, dir), [0, 1, 0]),
  );
}

// Only positions need full precision. Pack both static and animated normals.
function packVertex(mesh: Mesh, j: number, out: Uint32Array, at: number) {
  const n = (v: number) => Math.round(v * 127) & 255;
  out[at] = mesh.bytes[j];
  out[at + 1] = mesh.bytes[j + 1];
  out[at + 2] = mesh.bytes[j + 2];
  out[at + 3] =
    n(mesh.data[j + 3]) |
    (n(mesh.data[j + 4]) << 8) |
    (n(mesh.data[j + 5]) << 16);
  // Negative joint indices are reserved for the two boats.
  const surface = mesh.bytes[j + 6];
  out[at + 3] |= -(surface >>> 30) << 24;
  out[at + 4] = surface & 0x3fffffff;
}
// Reorder once into spatial batches. Camera and beam reuse the same vertex buffer.
function indexMesh(mesh: Mesh, vertices: Uint32Array) {
  const buckets = new Map<number, number[]>();
  // Cull sub-pixel debris in bulk. Keep long, thin geometry such as wires.
  const extent = (i: number) =>
    Math.max(
      Math.abs(mesh.data[i + 7] - mesh.data[i]),
      Math.abs(mesh.data[i + 14] - mesh.data[i]),
      Math.abs(mesh.data[i + 8] - mesh.data[i + 1]),
      Math.abs(mesh.data[i + 15] - mesh.data[i + 1]),
      Math.abs(mesh.data[i + 9] - mesh.data[i + 2]),
      Math.abs(mesh.data[i + 16] - mesh.data[i + 2]),
    );
  for (let i = 0; i < mesh.size; i += 21) {
    const size = extent(i);
    // Keep the lantern room in its own draw group, above the walkable tower.
    const lantern =
      mesh.data[i + 1] > 33.23 &&
      Math.abs(mesh.data[i] + 98) < 4.1 &&
      Math.abs(mesh.data[i + 2] + 114) < 4.1;
    const id =
      (lantern ? 3 : mesh.bytes[i + 6] >>> 30) * 100000 +
      (size < 0.19 ? 20000 : size < 0.61 ? 10000 : 0) +
      Math.floor(mesh.data[i] / 13) +
      100 * Math.floor(mesh.data[i + 2] / 13);
    if (!buckets.has(id)) buckets.set(id, []);
    buckets.get(id)!.push(i);
  }

  let first = 0;
  const chunks = Array.from(buckets.entries(), ([key, ids]) => {
    let x0 = 1e3,
      x1 = -1e3,
      z0 = 1e3,
      z1 = -1e3,
      y0 = 1e3,
      y1 = -1e3;
    const start = first;
    for (const i of ids) {
      for (let j = i; j < i + 21; j += 7) {
        packVertex(mesh, j, vertices, first);
        first += 5;
        const x = mesh.data[j],
          y = mesh.data[j + 1],
          z = mesh.data[j + 2];
        x0 = Math.min(x, x0);
        x1 = Math.max(x, x1);
        y0 = Math.min(y, y0);
        y1 = Math.max(y, y1);
        z0 = Math.min(z, z0);
        z1 = Math.max(z, z1);
      }
    }
    return {
      vessel: Math.round(key / 100000),
      limit: key > 90000 ? 236 : key > 15000 ? 34 : key > 5000 ? 72 : 236,
      first: start / 5,
      count: (first - start) / 5,
      x: (x0 + x1) / 2,
      y: (y0 + y1) / 2,
      z: (z0 + z1) / 2,
      r: 0.51 * Math.hypot(x1 - x0, y1 - y0, z1 - z0) + 0.2,
    };
  });
  return chunks;
}
export async function createRenderer(
  canvas: HTMLCanvasElement,
  mesh: Mesh,
  lamps: Lamp[],
) {
  const adapter = await navigator.gpu?.requestAdapter({
    powerPreference: "high-performance",
  });
  if (!adapter) throw Error("Saltwake needs WebGPU on localhost or HTTPS.");
  const gpu = await adapter.requestDevice();
  gpu.onuncapturederror = (e) => console.error(e.error.message);
  const cast = new Cast(),
    rig = await loadCast(gpu);
  const ctx = canvas.getContext("webgpu")!;
  const format = navigator.gpu.getPreferredCanvasFormat();
  ctx.configure({ device: gpu, format, alphaMode: "opaque" });
  const module = gpu.createShaderModule({ code: source });
  const errors = (await module.getCompilationInfo()).messages.filter(
    (m) => m.type === "error",
  );
  if (errors.length)
    throw Error(errors.map((e) => e.lineNum + ": " + e.message).join("\n"));

  const world = gpu.createBuffer({
    size: (mesh.size / 7) * 20,
    usage: GPUBufferUsage.VERTEX,
    mappedAtCreation: true,
  });
  const chunks = indexMesh(mesh, new Uint32Array(world.getMappedRange()));
  world.unmap();
  const packedActors = new Uint32Array(2 ** 21);
  const actors = gpu.createBuffer({
    size: 2 ** 23,
    usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
  });
  const fittings = gpu.createBuffer({
    size: 2 ** 23,
    usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
  });
  let fittingCount = 0;
  function upload(target: GPUBuffer, mesh: Mesh) {
    if (!mesh.size) return;
    for (let j = 0; j < mesh.size; j += 7)
      packVertex(mesh, j, packedActors, (j / 7) * 5);
    gpu.queue.writeBuffer(
      target,
      0,
      packedActors.buffer,
      0,
      (mesh.size / 7) * 20,
    );
  }
  const grid = lightGrid(lamps);
  const bank = gpu.createBuffer({
    size: grid.byteLength,
    mappedAtCreation: true,
    usage: GPUBufferUsage.STORAGE,
  });
  new Uint32Array(bank.getMappedRange()).set(new Uint32Array(grid.buffer));
  bank.unmap();
  const frame = new Float32Array(176 + 84 * 16 + 10 * 8 + 4);
  const uniform = gpu.createBuffer({
    size: frame.byteLength,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  const tex = (
    width: number,
    height: number,
    format: GPUTextureFormat = "rgba16float",
  ) =>
    gpu.createTexture({
      size: [width, height],
      format,
      usage:
        GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
    });
  const depthFormat = "depth32float";
  const moon = tex(4096, 4096, depthFormat),
    beam = tex(768, 768, depthFormat);
  const field = gpu.createTexture({
    size: [256, 256],
    format: "r8unorm",
    usage: GPUTextureUsage.COPY_DST | GPUTextureUsage.TEXTURE_BINDING,
  });
  const rand = rng(1134);
  gpu.queue.writeTexture(
    { texture: field },
    Uint8Array.from({ length: 65536 }, () => rand() * 256),
    { bytesPerRow: 256 },
    [256, 256],
  );
  const lanes = gpu.createTexture({
    size: [resolution, resolution],
    format: "rg8unorm",
    usage: GPUTextureUsage.COPY_DST | GPUTextureUsage.TEXTURE_BINDING,
  });
  gpu.queue.writeTexture(
    { texture: lanes },
    paths,
    { bytesPerRow: resolution * 2 },
    [resolution, resolution],
  );
  const compare = gpu.createSampler({
    compare: "less-equal",
    minFilter: "linear",
    magFilter: "linear",
  });
  const linear = gpu.createSampler({
    minFilter: "linear",
    magFilter: "linear",
  });
  const repeat = gpu.createSampler({
    minFilter: "linear",
    magFilter: "linear",
    addressModeU: "repeat",
    addressModeV: "repeat",
  });
  function pipeline(v: string, frag?: string) {
    const screen = v === "full",
      post = frag === "printFilm";
    return gpu.createRenderPipeline({
      label: v + " " + frag,
      layout: "auto",
      vertex: {
        module,
        entryPoint: v,
        buffers: screen || v === "seaVert" ? [] : [layout],
      },
      fragment: frag
        ? {
            module,
            entryPoint: frag,
            targets: [{ format: post ? format : "rgba16float" }],
          }
        : undefined,
      depthStencil: post
        ? undefined
        : {
            format: depthFormat,
            depthWriteEnabled: !screen,
            depthCompare: "less-equal",
            depthBias: frag ? 0 : 1,
            depthBiasSlopeScale: frag ? 0 : 1.2,
          },
    });
  }
  const lunar = pipeline("shadow"),
    torch = pipeline("beam"),
    sky = pipeline("full", "sky"),
    island = pipeline("vert", "solid"),
    water = pipeline("seaVert", "sea"),
    reflect = pipeline("mirrored", "reflected"),
    cloud = pipeline("full", "skyMirror"),
    film = pipeline("full", "printFilm");
  let width = 0,
    height = 0,
    scene: GPUTexture,
    depth: GPUTexture,
    mirror: GPUTexture,
    mirrorZ: GPUTexture;
  const groups = new Map<GPURenderPipeline, GPUBindGroup>();
  function resize() {
    const w = Math.min(800, Math.round(canvas.clientWidth * devicePixelRatio)),
      h = Math.min(
        800,
        Math.round((w * canvas.clientHeight) / canvas.clientWidth),
      );
    if (w === width && h === height) return;
    width = canvas.width = Math.max(w, 2);
    height = canvas.height = Math.max(h, 2);
    for (const target of [scene, depth, mirror, mirrorZ]) target?.destroy();
    scene = tex(width, height);
    depth = tex(width, height, depthFormat);
    mirror = tex(width >> 1, height >> 1);
    mirrorZ = tex(width >> 1, height >> 1, depthFormat);
    const resources: GPUBindingResource[] = [
      { buffer: uniform },
      moon.createView(),
      beam.createView(),
      compare,
      field.createView(),
      repeat,
      mirror.createView(),
      linear,
      scene.createView(),
      depth.createView(),
      { buffer: bank },
      lanes.createView(),
    ];
    function bind(pipe: GPURenderPipeline, ...ids: number[]) {
      groups.set(
        pipe,
        gpu.createBindGroup({
          layout: pipe.getBindGroupLayout(0),
          entries: ids.map((binding) => ({
            binding,
            resource: resources[binding],
          })),
        }),
      );
    }
    bind(lunar, 0);
    bind(torch, 0);
    bind(sky, 0, 4, 5);
    bind(cloud, 0, 4, 5);
    bind(island, 0, 1, 2, 3, 4, 5, 6, 7, 10, 11);
    bind(reflect, 0, 1, 2, 3, 4, 5, 10, 11);
    bind(water, 0, 4, 5, 6, 7);
    bind(film, 0, 4, 5, 7, 8, 9);
  }
  const sun: V = [-0.284, 0.311, -0.907];
  const moonVP = projection(scale(sun, 249), scale(sun, -1), 0);
  let baked = false,
    serial = 0;
  return {
    gpu,
    cast,
    setPanels(mesh: Mesh) {
      fittingCount = mesh.size / 7;
      upload(fittings, mesh);
    },
    draw(
      cam: Camera,
      dynamic: Mesh,
      beams: import("./equipment.ts").Beam[] = [],
      foreground = dynamic.size,
    ) {
      resize();
      const { pitch, yaw, eye, time, flash, storm, fear, shock, black } = cam;
      const dir: V = [
        Math.sin(yaw) * Math.cos(pitch),
        Math.sin(pitch),
        -Math.cos(yaw) * Math.cos(pitch),
      ];
      const plane =
        Math.hypot(eye[0] - 67, eye[2] + 49) < 22 && eye[1] > 5.2 ? 5.08 : 0;
      // Only flight reaches these altitudes. Frame the full coast from overhead.
      const aerial = smooth(40, 195, eye[1]);
      const overview =
        2 * Math.atan(Math.max(177, (197 * height) / width) / 230);
      const fov = cam.zoom
        ? 1.12 / cam.zoom
        : 1.12 + 0.047 * fear - 0.19 * shock + aerial * (overview - 1.12);
      const vp = projection(eye, dir, fov, width / height);
      frame.set(vp);
      frame.set(mat4.invert(mat4.create(), vp)!, 16);
      frame.set(moonVP, 32);
      frame.set(projection(eye, dir, 1.33), 48);
      frame.set(
        [
          ...eye,
          time,
          ...dir,
          flash,
          storm,
          fear,
          shock,
          black,
          width,
          height,
          +(cam.underground || sheltered(eye[0], eye[2])),
          plane,
        ],
        64,
      );
      const dist = (l: Lamp) =>
        (l[0] - eye[0]) ** 2 + (l[1] - eye[1]) ** 2 + (l[2] - eye[2]) ** 2;
      const nearby = lamps.slice().sort((a, b) => dist(a) - dist(b));
      nearby.slice(0, 12).forEach((l, i) => frame.set([...l, 0], 80 + i * 8));
      frame.set(cast.matrices, 176);
      frame.fill(0, 1520);
      beams.slice(0, 10).forEach((beam, i) => frame.set(beam, 1520 + i * 8));
      frame.set(
        [
          Number(!!cam.dark),
          cam.depart ?? 0,
          cam.launch ?? 0,
          Number(!!cam.beaconOut),
        ],
        1600,
      );
      gpu.queue.writeBuffer(uniform, 0, frame);
      upload(actors, dynamic);
      const cmd = gpu.createCommandEncoder();
      function pass(color?: GPUTexture, z?: GPUTexture) {
        return cmd.beginRenderPass({
          colorAttachments: color
            ? [{ view: color.createView(), loadOp: "clear", storeOp: "store" }]
            : [],
          depthStencilAttachment: z
            ? {
                view: z.createView(),
                depthLoadOp: "clear",
                depthClearValue: 1,
                depthStoreOp: "store",
              }
            : undefined,
        });
      }
      function set(p: GPURenderPassEncoder, pipe: GPURenderPipeline) {
        p.setPipeline(pipe);
        p.setBindGroup(0, groups.get(pipe)!);
      }
      const angle = Math.atan(
        Math.tan(fov / 2) * Math.hypot(width / height, 1),
      );
      function solids(p: GPURenderPassEncoder, pipe: GPURenderPipeline) {
        set(p, pipe);
        p.setVertexBuffer(0, world);
        const reflectY = pipe === reflect ? -1 : 1,
          theta = pipe === torch ? 0.9 : angle;
        for (const c of chunks) {
          if (c.vessel === 3 && cam.beaconOut) continue;
          const shift =
            c.vessel === 2
              ? (cam.depart ?? 0)
              : c.vessel === 1
                ? (cam.launch ?? 0)
                : 0;
          const x = c.x - eye[0] + (c.vessel === 2 ? shift : -0.63 * shift),
            y = c.y * reflectY + (1 - reflectY) * plane - eye[1],
            z = c.z - eye[2] + (c.vessel === 2 ? -1.6 * shift : shift);
          const d = Math.hypot(x, y, z),
            dot = x * dir[0] + y * dir[1] + z * dir[2];
          if (
            pipe !== lunar &&
            (d - c.r > (c.limit === 236 && eye[1] > 40 ? 400 : c.limit) ||
              (cam.underground && d - c.r > 98) ||
              (!c.vessel && dot < Math.cos(theta) * d - 1.5 * c.r) ||
              (pipe === torch && d > 36 + c.r))
          )
            continue;
          p.draw(c.count, 1, c.first);
        }
        if (pipe !== lunar && cast.ranges.length) {
          p.setVertexBuffer(0, rig.buffer);
          for (const [a, b, arms] of cast.ranges) {
            if (arms && pipe !== island) continue;
            p.draw(rig.offsets[b] - rig.offsets[a], 1, rig.offsets[a], +arms);
          }
        }
        if (pipe !== lunar && fittingCount) {
          p.setVertexBuffer(0, fittings);
          p.draw(fittingCount);
        }
        if (pipe !== lunar && dynamic.size) {
          p.setVertexBuffer(0, actors);
          p.draw(foreground / 7);
          if (pipe === island && dynamic.size > foreground)
            p.draw((dynamic.size - foreground) / 7, 1, foreground / 7, 1);
        }
      }
      if (!baked) {
        const p = pass(undefined, moon);
        solids(p, lunar);
        p.end();
        baked = true;
      }
      if (flash > 0) {
        const p = pass(undefined, beam);
        solids(p, torch);
        p.end();
      }
      if (
        serial++ === 0 ||
        plane ||
        (!cam.underground && Math.hypot(eye[0], eye[2]) > 116)
      ) {
        const p = pass(mirror, mirrorZ);
        set(p, cloud);
        p.draw(3);
        solids(p, reflect);
        p.end();
      }
      const p = pass(scene, depth);
      set(p, sky);
      p.draw(3);
      solids(p, island);
      set(p, water);
      p.draw(6);
      p.end();
      const out = pass(ctx.getCurrentTexture());
      set(out, film);
      out.draw(3);
      out.end();
      gpu.queue.submit([cmd.finish()]);
    },
  };
}
