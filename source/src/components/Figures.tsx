import { useEffect, useId, useRef, useState } from 'react';
import data from '../data/datasets.json';
import { calm, useWidth } from '../hooks';
import type { Figure, Step } from '../data/projects';

const T = ({ x, y, children, a = 'start', b, c = 'var(--soft)' }: { x: number; y: number; children: React.ReactNode; a?: 'start' | 'middle' | 'end'; b?: boolean; c?: string }) => (
  <text x={x} y={y} textAnchor={a} fontSize={14} fontWeight={b ? 600 : 400} fill={c}>{children}</text>);
const path = (p: [number, number][]) => p.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('');
const Chips = ({ label, items, value, on }: { label: string; items: [string, string][]; value: string; on: (v: string) => void }) => (
  <div className="chips" role="group" aria-label={label}>{items.map(([k, n]) => <button key={k} aria-pressed={k === value} onClick={() => on(k)}>{n}</button>)}</div>);

/* ---------- NovaFlow: error against bytes ---------- */
const NF: [string, number, number, string][] = [
  ['Central model', 0, 0.022, 'Trains on pooled raw data, so it is the accuracy target. Raw-data traffic is not counted as model updates.'],
  ['Each junction alone', 0, 0.0225, 'No collaboration at all, yet it beat every method that shared a model across different junctions.'],
  ['Federated, similar junctions', 4.29, 0.0219, 'Matches the central model while raw data stays local.'],
  ['Federated, different junctions', 4.29, 0.0258, 'The realistic case. Error is 17% higher than the central model.'],
  ['FedProx', 4.29, 0.0254, 'A small improvement for the same number of bytes.'],
  ['16-bit updates', 3.17, 0.0257, 'Same accuracy as full precision with fewer bytes.'],
  ['8-bit updates', 2.74, 0.0258, 'Our recommendation: 36% less traffic with no loss of accuracy.'],
  ['PulseFed', 2.76, 0.0269, 'Our first idea, which lets junctions skip rounds. It saved bytes but hurt accuracy.'],
  ['PulseFed v2', 2.79, 0.0259, 'Reuses the last update of a sleeping junction. Promising, but not proven with three seeds.'],
];
function NovaFlow() {
  const [ref, W] = useWidth<HTMLDivElement>(); const [k, setK] = useState(6); const H = 340, L = 62, R = 18, B = 48, top = 34;
  const x = (v: number) => L + (v / 4.6) * (W - L - R), y = (v: number) => top + ((0.0275 - v) / 0.0065) * (H - top - B);
  return <div ref={ref}>
    {W > 0 && <svg width={W} height={H} role="img" aria-label="Prediction error against data sent for nine training methods. Details for each are in the list below.">
      <T x={0} y={16} b>Average error (lower is better)</T>
      {[0.022, 0.024, 0.026].map((v) => <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className="grid" /><T x={L - 10} y={y(v) + 5} a="end">{v.toFixed(3)}</T></g>)}
      <line x1={L} x2={W - R} y1={y(0.0266)} y2={y(0.0266)} stroke="var(--soft)" strokeDasharray="4 5" /><T x={L + 10} y={y(0.0266) - 8}>No model</T>
      {[0, 1, 2, 3, 4].map((v) => <T key={v} x={x(v)} y={H - B + 22} a="middle">{v}</T>)}<T x={W - R} y={H - 4} a="end" b>Model updates sent (MB)</T>
      {NF.map((d, i) => <g key={d[0]} onPointerEnter={() => setK(i)} onClick={() => setK(i)} style={{ cursor: 'pointer' }}><circle cx={x(d[1])} cy={y(d[2])} r={20} fill="transparent" /><circle cx={x(d[1])} cy={y(d[2])} r={i === k ? 9 : 6} fill={i === k ? 'var(--hot)' : 'var(--mid)'} stroke="var(--panel)" strokeWidth={2} /></g>)}
    </svg>}
    <Chips label="Choose a method" items={NF.map((d, i) => [String(i), d[0]])} value={String(k)} on={(v) => setK(+v)} />
    <p className="read" role="status"><b>{NF[k][0]}:</b> error {NF[k][2].toFixed(4)}{NF[k][1] ? `, ${NF[k][1]} MB sent` : ''}. {NF[k][3]}</p>
    <p className="src">Measured. Mean of three seeds on the public UCI Traffic Flow dataset. Volumes are scaled from 0 to 1. The dashed line is what you get by repeating the last reading.</p>
  </div>;
}

/* ---------- Theft: patterns and model comparison ---------- */
const PT: [keyof typeof data.patterns, string, string][] = [
  ['none', 'Normal', 'Noisy, but steady over the whole period.'], ['sudden_drop', 'Sudden drop', 'Usage falls at one moment and stays low.'], ['zero_stretches', 'Zero stretches', 'The meter reads nothing for days at a time.'],
  ['flattened_cap', 'Flattened cap', 'Readings never go above an artificial ceiling.'], ['gradual_underreport', 'Gradual under-reporting', 'Readings drift down slowly, which is easy to miss.'], ['periodic_bypass', 'Periodic bypass', 'The meter is bypassed on a regular schedule.']];
const MD: [string, number, number, number][] = [['Gradient boosting', 0.972, 0.894, 0.991], ['Random forest', 0.97, 0.886, 0.99], ['SVM', 0.935, 0.8, 0.984], ['Logistic regression', 0.913, 0.732, 0.966]];
function Theft() {
  const [ref, W] = useWidth<HTMLDivElement>(); const [k, setK] = useState('sudden_drop'); const [m, setM] = useState('2'); const [h, setH] = useState<number | null>(null);
  const L = 44, H = 270, row = PT.find((p) => p[0] === k)!, d = data.patterns[row[0]], x = (i: number) => L + (i / 179) * (W - L - 8), y = (v: number) => H - 34 - (v / 20) * (H - 68);
  return <div ref={ref}>
    <h4>What theft looks like to a meter</h4>
    <Chips label="Choose a pattern" items={PT.map((p) => [p[0], p[1]])} value={k} on={setK} />
    {W > 0 && <svg width={W} height={H} role="img" aria-label={`Daily energy use over 180 days for one ${row[1].toLowerCase()} consumer. ${row[2]}`} style={{ touchAction: 'pan-y' }}
      onPointerMove={(e) => { const i = Math.round(((e.clientX - e.currentTarget.getBoundingClientRect().left - L) / (W - L - 8)) * 179); setH(i >= 0 && i < 180 ? i : null); }} onPointerLeave={() => setH(null)}>
      <T x={0} y={16} b>Energy per day (kWh)</T>{[0, 10, 20].map((v) => <g key={v}><line x1={L} x2={W - 8} y1={y(v)} y2={y(v)} className="grid" /><T x={L - 10} y={y(v) + 5} a="end">{v}</T></g>)}
      <path d={path(d.map((v, i) => [x(i), y(v)]))} fill="none" stroke={k === 'none' ? 'var(--ink)' : 'var(--hot)'} strokeWidth={2} strokeLinejoin="round" />
      {[1, 60, 120, 180].map((v) => <T key={v} x={x(v - 1)} y={H - 10} a={v === 1 ? 'start' : v === 180 ? 'end' : 'middle'}>Day {v}</T>)}
      {h !== null && <><line x1={x(h)} x2={x(h)} y1={28} y2={H - 34} stroke="var(--soft)" strokeDasharray="3 4" /><circle cx={x(h)} cy={y(d[h])} r={5} fill="var(--ink)" /></>}
    </svg>}
    <p className="read" role="status"><b>{row[1]}:</b> {row[2]}{h !== null && ` Day ${h + 1}: ${d[h]} kWh.`}</p>
    <h4>How four classifiers compared</h4>
    <Chips label="Choose a measure" items={[['2', 'F1 on theft'], ['1', 'Accuracy'], ['3', 'ROC-AUC']]} value={m} on={setM} />
    <dl className="bars">{MD.map((r, i) => <div key={r[0]}><dt>{r[0]}</dt><dd><i style={{ width: `${(r[+m] as number) * 100}%`, background: i ? 'var(--mid)' : 'var(--hot)' }} /></dd><b>{(r[+m] as number).toFixed(3)}</b></div>)}</dl>
    <p className="src">Measured on 600 held-out consumers. All data is synthetic. Each curve is one consumer from the dataset, and every pattern uses a different consumer.</p>
  </div>;
}

/* ---------- Drowsiness: a real session ---------- */
const S = data.session as number[][], SN = ['Normal', 'Warning', 'Safe stop', 'Emergency'];
function Drowsiness() {
  const [ref, W] = useWidth<HTMLDivElement>(); const [k, setK] = useState(S.findIndex((d) => d[2] === 3) + 8); const id = useId();
  const L = 88, x = (t: number) => L + (t / 55.5) * (W - L - 8), y = (v: number) => 190 - v * 1.6, c = S[k];
  const runs: [number, number, number][] = []; S.forEach((d) => { const l = runs[runs.length - 1]; if (l && l[2] === d[2]) l[1] = d[0]; else { if (l) l[1] = d[0]; runs.push([d[0], d[0], d[2]]); } });
  const at = (e: React.PointerEvent<SVGSVGElement>) => { const t = ((e.clientX - e.currentTarget.getBoundingClientRect().left - L) / (W - L - 8)) * 55.5; let b = 0; S.forEach((d, i) => { if (Math.abs(d[0] - t) < Math.abs(S[b][0] - t)) b = i; }); setK(b); };
  return <div ref={ref}>
    <p>The driver shuts their eyes twice. The first time they take over during the safe stop. The second time they do not respond.</p>
    {W > 0 && <svg width={W} height={386} style={{ touchAction: 'pan-y', cursor: 'crosshair' }} onPointerMove={at} onPointerDown={at} role="img" aria-label="Drowsiness risk and system stage over 55 seconds of a recorded session. Use the time slider for values.">
      <T x={0} y={16} b>Drowsiness risk (0 to 100)</T>{[0, 50, 100].map((v) => <g key={v}><line x1={L} x2={W - 8} y1={y(v)} y2={y(v)} className="grid" /><T x={L - 10} y={y(v) + 5} a="end">{v}</T></g>)}
      {SN.map((n, i) => <g key={n}><T x={0} y={239 + i * 32} b>{n}</T><line x1={L} x2={W - 8} y1={234 + i * 32} y2={234 + i * 32} className="grid" /></g>)}
      {runs.map((r, i) => <rect key={i} x={x(r[0])} y={224 + r[2] * 32} width={Math.max(2, x(r[1]) - x(r[0]) - 2)} height={20} rx={3} fill={r[2] === c[2] && c[0] >= r[0] && c[0] <= r[1] ? 'var(--hot)' : 'var(--mid)'} />)}
      <path d={path(S.map((d) => [x(d[0]), y(d[1])]))} fill="none" stroke="var(--ink)" strokeWidth={2} strokeLinejoin="round" />
      {[0, 10, 20, 30, 40, 50].map((t) => <T key={t} x={x(t)} y={378} a={t ? 'middle' : 'start'}>{t} s</T>)}
      <line x1={x(c[0])} x2={x(c[0])} y1={24} y2={354} stroke="var(--hot)" strokeDasharray="4 4" /><circle cx={x(c[0])} cy={y(c[1])} r={6} fill="var(--hot)" stroke="var(--panel)" strokeWidth={2} />
    </svg>}
    <label className="slide" htmlFor={id}>Time<input id={id} type="range" min={0} max={S.length - 1} value={k} onChange={(e) => setK(+e.target.value)} aria-valuetext={`${Math.round(c[0])} seconds`} /></label>
    <p className="read" role="status"><b>At {Math.round(c[0])} s:</b> {SN[c[2]].toLowerCase()}, risk {c[1]}, eyes {c[3] ? `closed for ${c[3].toFixed(1)} s` : 'open'}.</p>
    <p className="src">Recorded from one run of the live webcam demo. One session, not an accuracy test.</p>
  </div>;
}

/* ---------- Load balancer: live simulation of the firmware rules ---------- */
const PH = ['R', 'Y', 'B'], DASH = ['', '10 7', '2 7'], ok = (v: number) => v >= 185 && v <= 245;
function choose(v: number[], act: number) { if (act >= 0 && ok(v[act])) return act; let b = -1; v.forEach((x, i) => { if (ok(x) && (b < 0 || Math.abs(x - 230) < Math.abs(v[b] - 230))) b = i; }); return b; }
export function Balancer() {
  const [ref, W] = useWidth<HTMLDivElement>(); const [v, setV] = useState([228, 221, 236]); const [act, setAct] = useState(0); const [open, setOpen] = useState(false); const [ph, setPh] = useState(0);
  const vr = useRef(v); vr.current = v; const ar = useRef(act); ar.current = act; const id = useId(); const H = 250, m = H / 2;
  useEffect(() => { if (open || choose(v, act) === act) return; setOpen(true); setAct(-1); }, [v, act, open]);
  useEffect(() => { if (!open) return; const t = setTimeout(() => { setAct(choose(vr.current, -1)); setOpen(false); }, 300); return () => clearTimeout(t); }, [open]);
  useEffect(() => { if (calm()) return; let r = 0, seen = true; const io = new IntersectionObserver((e) => { seen = e[0].isIntersecting; }); io.observe(ref.current!); const f = () => { if (seen) setPh((p) => p - 0.02); r = requestAnimationFrame(f); }; r = requestAnimationFrame(f); return () => { cancelAnimationFrame(r); io.disconnect(); }; }, [ref]);
  const wave = (i: number) => { const p: [number, number][] = []; for (let x = 0; x <= W - 26; x += 5) p.push([x, m - Math.sin((x / W) * Math.PI * 4 - (i * Math.PI * 2) / 3 + ph) * (v[i] / 270) * (m - 12)]); return p; };
  return <div ref={ref}>
    <p>Move a phase outside 185 to 245 V, or fail it, and watch the load transfer.</p>
    {W > 0 && <svg width={W} height={H} role="img" aria-label="Three phase voltages. The phase feeding the load is the thick line.">{[0, 1, 2].sort((a, b) => +(a === act) - +(b === act)).map((i) => { const p = wave(i), e = p[p.length - 1]; return <g key={i}><path d={path(p)} fill="none" stroke={i === act ? 'var(--hot)' : 'var(--soft)'} strokeWidth={i === act ? 7 : 2} strokeDasharray={i === act ? '' : DASH[i]} /><T x={W - 16} y={e[1] + 5} b c={i === act ? 'var(--ink)' : 'var(--soft)'}>{PH[i]}</T></g>; })}</svg>}
    {PH.map((n, i) => <label className="slide" key={n} htmlFor={id + i}>{n} phase<input id={id + i} type="range" min={0} max={270} value={v[i]} onChange={(e) => setV(v.map((q, j) => (j === i ? +e.target.value : q)))} /><output>{v[i]} V</output></label>)}
    <p className="read" role="status">{open ? 'All relays open. Waiting 300 ms.' : act < 0 ? 'Fault: no healthy phase. The load is disconnected.' : `Load is on phase ${PH[act]} at ${v[act]} V.`}</p>
    <div className="btns"><button className="btn" disabled={act < 0} onClick={() => setV(v.map((q, j) => (j === ar.current ? 0 : q)))}>Fail the active phase</button><button className="btn" onClick={() => setV([228, 221, 236])}>Reset voltages</button></div>
    <p className="src">Simulation in your browser, using the same rules as the firmware. The 3-second wait between switches is left out.</p>
  </div>;
}

/* ---------- Battery: the report's circuit model, solved live ---------- */
const R0 = 0.05, R1 = 0.005, C1 = 2000, R2 = 0.003, C2 = 5000;
function Battery() {
  const [ref, W] = useWidth<HTMLDivElement>(); const [I, setI] = useState(4); const [d, setD] = useState(40); const id = useId();
  const H = 280, L = 52, x = (t: number) => L + (t / 120) * (W - L - 8), y = (mv: number) => 34 + (mv / 600) * (H - 68); let a = 0, b = 0; const p: [number, number][] = [], q: [number, number][] = [];
  for (let t = 0; t <= 120; t += 0.5) { const i = t >= 10 && t < 10 + d ? I : 0; a += 0.5 * (-a / (R1 * C1) + i / C1); b += 0.5 * (-b / (R2 * C2) + i / C2); p.push([t, (i * R0 + a + b) * 1000]); q.push([t, (a + b) * 1000]); }
  const peak = Math.max(...p.map((z) => z[1]));
  return <div ref={ref}>
    <p>Draw a pulse of current from the cell. The voltage drops at once, sags a little further, then recovers slowly after the load is gone.</p>
    {W > 0 && <svg width={W} height={H} role="img" aria-label={`Voltage drop during a ${I} amp pulse of ${d} seconds. The largest drop is ${peak.toFixed(0)} millivolts.`}>
      <T x={0} y={16} b>Drop below resting voltage (mV)</T>{[0, 200, 400, 600].map((v) => <g key={v}><line x1={L} x2={W - 8} y1={y(v)} y2={y(v)} className="grid" /><T x={L - 10} y={y(v) + 5} a="end">{v}</T></g>)}
      <rect x={x(10)} y={34} width={x(10 + d) - x(10)} height={H - 68} fill="var(--hot)" opacity={0.09} />
      <path d={path(q.map((z) => [x(z[0]), y(z[1])]))} fill="none" stroke="var(--soft)" strokeWidth={2} strokeDasharray="5 5" /><path d={path(p.map((z) => [x(z[0]), y(z[1])]))} fill="none" stroke="var(--hot)" strokeWidth={2.5} strokeLinejoin="round" />
      {[0, 30, 60, 90, 120].map((t) => <T key={t} x={x(t)} y={H - 8} a={t === 0 ? 'start' : t === 120 ? 'end' : 'middle'}>{t} s</T>)}
    </svg>}
    <label className="slide" htmlFor={id + 'i'}>Current<input id={id + 'i'} type="range" min={1} max={10} value={I} onChange={(e) => setI(+e.target.value)} /><output>{I} A</output></label>
    <label className="slide" htmlFor={id + 'd'}>Length<input id={id + 'd'} type="range" min={5} max={80} step={5} value={d} onChange={(e) => setD(+e.target.value)} /><output>{d} s</output></label>
    <p className="read" role="status">Largest drop: {peak.toFixed(0)} mV. The dashed line is the slow part, from the two RC pairs.</p>
    <p className="src">Calculated live from the project’s circuit equations and component values. An illustration of the model, not a measurement of a real cell.</p>
  </div>;
}

/* ---------- ECG ---------- */
const EC: [string, number, number, number][] = [['Normal', 1, 0.98, 18073], ['Unknown', 0.96, 0.97, 2280], ['Ventricular', 0.91, 0.97, 1447], ['Supraventricular', 0.67, 0.93, 556], ['Fusion', 0.67, 0.96, 160]];
function Ecg() {
  const [m, setM] = useState('1');
  return <div>
    <Chips label="Choose a measure" items={[['1', 'Recall: beats found'], ['2', 'Precision: alarms that were right']]} value={m} on={setM} />
    <dl className="bars">{EC.map((r) => <div key={r[0]}><dt>{r[0]}<small>{r[3].toLocaleString('en-US')} beats</small></dt><dd><i style={{ width: `${(r[+m] as number) * 100}%`, background: (r[+m] as number) < 0.8 ? 'var(--hot)' : 'var(--mid)' }} /></dd><b>{Math.round((r[+m] as number) * 100)}%</b></div>)}</dl>
    <p className="src">From the classification report of the CNN version in the course report, rounded. 22,516 test beats, split at random and not by patient.</p>
  </div>;
}

export const figureTitle: Record<Figure, string> = { novaflow: 'Accuracy against data sent', theft: 'Patterns and classifiers', drowsiness: 'A recorded session', balancer: 'Try the switching logic', battery: 'Try the circuit model', ecg: 'How well each beat type was found' };
const map: Record<Figure, () => JSX.Element> = { novaflow: NovaFlow, theft: Theft, drowsiness: Drowsiness, balancer: Balancer, battery: Battery, ecg: Ecg };
export const Fig = ({ name }: { name: Figure }) => { const C = map[name]; return <C />; };

/* ---------- Architecture diagram ---------- */
export function Flow({ steps }: { steps: Step[] }) {
  const [k, setK] = useState(0);
  return <div className="flow"><ol>{steps.map((s, i) => <li key={s[0]}><button aria-pressed={i === k} onClick={() => setK(i)}>{s[0]}</button></li>)}</ol><p className="read" role="status"><b>{steps[k][0]}:</b> {steps[k][1]}</p></div>;
}
