import { useMemo, useState } from 'react';
import type { Graph } from '../data/graph';
import { shortName } from '../data/graph';
import { useWidth } from '../hooks';

type P = { x: number; y: number; w: number };
/** Small force layout, solved once per size, then stretched to fill the box. Labels push each other apart so text never overlaps. */
function layout(g: Graph, W: number, H: number, fs: number) {
  const hubs = g.nodes.filter((n) => n.kind === 'hub'), p: Record<string, P> = {}, ids = g.nodes.map((n) => n.id), bh = fs + 24;
  const tools = g.nodes.some((n) => n.kind === 'tool'), box = (n: { label: string; kind: string }) => n.label.length * fs * (n.kind === 'hub' ? 0.6 : 0.54) + 26;
  g.nodes.forEach((n, i) => {
    const h = hubs.indexOf(n), par = g.edges.filter((e) => e[1] === n.id).map((e) => hubs.findIndex((q) => q.id === e[0])).filter((x) => x >= 0);
    let x = 0, y = 0; (h >= 0 ? [h] : par).forEach((k) => { const t = (k / hubs.length) * Math.PI * 2 - Math.PI / 2; x += Math.cos(t); y += Math.sin(t); });
    const c = h >= 0 ? 1 : par.length || 1, r = h >= 0 ? 0.6 : n.kind === 'tool' ? 1 : 0.35;
    p[n.id] = { x: (x / c) * r + Math.sin(i * 12.9) * 0.12, y: (y / c) * r + Math.cos(i * 7.7) * 0.12, w: box(n) };
  });
  const near = g.edges.filter((e) => !e[2]);
  for (let k = 0; k < 300; k++) {
    const f = 0.06 * (1 - k / 320);
    near.forEach(([a, b]) => { const A = p[a], B = p[b], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 0.01, s = ((d - 0.42) / d) * f * 1.6; A.x += dx * s; A.y += dy * s; B.x -= dx * s; B.y -= dy * s; });
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const A = p[ids[i]], B = p[ids[j]], dx = B.x - A.x, dy = B.y - A.y, q = (Math.min(6, 0.09 / (dx * dx + dy * dy + 0.004)) * f) / (tools ? 1.6 : 1); A.x -= dx * q; A.y -= dy * q; B.x += dx * q; B.y += dy * q; }
  }
  const xs = ids.map((i) => p[i].x), ys = ids.map((i) => p[i].y), x0 = Math.min(...xs), y0 = Math.min(...ys), sx = (W - 130) / (Math.max(...xs) - x0), sy = (H - bh - 6) / (Math.max(...ys) - y0);
  ids.forEach((i) => { p[i].x = 65 + (p[i].x - x0) * sx; p[i].y = bh / 2 + 3 + (p[i].y - y0) * sy; });
  for (let k = 0; k < 260; k++) {
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
      const A = p[ids[i]], B = p[ids[j]], dx = B.x - A.x || 0.1, dy = B.y - A.y || 0.1, ox = (A.w + B.w) / 2 + 8 - Math.abs(dx), oy = bh - Math.abs(dy);
      if (ox > 0 && oy > 0) { if (oy < ox) { const s = Math.sign(dy) * oy * 0.3; A.y -= s; B.y += s; } else { const s = Math.sign(dx) * ox * 0.3; A.x -= s; B.x += s; } }
    }
    ids.forEach((i) => { const q = p[i]; q.x = Math.max(q.w / 2 + 1, Math.min(W - q.w / 2 - 1, q.x)); q.y = Math.max(bh / 2, Math.min(H - bh / 2, q.y)); });
  }
  return p;
}

const edgeFar = (g: Graph, a: string, b: string) => g.edges.some((e) => e[0] === a && e[1] === b && e[2]);

export default function GraphView({ graph, start, label, open }: { graph: Graph; start: string; label: string; open: (id: string) => void }) {
  const [ref, W] = useWidth<HTMLDivElement>(); const [sel, setSel] = useState(start); const phone = W < 620, fs = 14;
  const H = phone ? Math.max(620, graph.nodes.length * 25) : graph.nodes.length > 30 ? 760 : 560;
  const pos = useMemo(() => (W ? layout(graph, W, H, fs) : {}), [graph, W, H]);
  const near = new Set([sel, ...graph.edges.flatMap(([a, b]) => (a === sel ? [b] : b === sel ? [a] : []))]);
  const n = graph.nodes.find((q) => q.id === sel)!, ps = n.kind === 'project' ? [n.id] : graph.nodes.filter((q) => near.has(q.id) && q.kind === 'project').map((q) => q.id);
  const tools = graph.nodes.filter((q) => near.has(q.id) && q.id !== sel && q.kind !== 'project');
  return <div className="graph">
    <div ref={ref} className="net" role="group" aria-label={label} style={{ height: H }}>
      {W > 0 && <><svg width={W} height={H} aria-hidden="true">{graph.edges.map(([a, b]) => <line key={a + b} x1={pos[a].x} y1={pos[a].y} x2={pos[b].x} y2={pos[b].y} className={`e${a === sel || b === sel ? ' on' : ''}${edgeFar(graph, a, b) ? ' far' : ''}`} />)}</svg>
        {graph.nodes.map((q) => <button key={q.id} className={`${q.kind}${near.has(q.id) ? ' near' : ''}`} aria-pressed={q.id === sel} onClick={() => setSel(q.id)} style={{ left: pos[q.id].x, top: pos[q.id].y }}>{q.label}</button>)}</>}
    </div>
    <div className="side" role="status"><h3>{n.label}</h3>
      {n.note && <p>{n.note}</p>}
      {tools.length > 0 && <><p className="k">{n.kind === 'hub' ? 'Includes' : n.kind === 'project' ? 'Connected to' : 'Part of'}</p><div className="chips">{tools.map((q) => <button key={q.id} onClick={() => setSel(q.id)}>{q.label}</button>)}</div></>}
      {ps.length > 0 && <><p className="k">{n.kind === 'project' ? 'Read more' : 'Projects'}</p><div className="chips">{ps.map((i) => <button key={i} className="go" onClick={() => open(i)}>{n.kind === 'project' ? 'Open the case study' : shortName[i]}</button>)}</div></>}
    </div></div>;
}
