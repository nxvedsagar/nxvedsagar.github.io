import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { documents, links, profile, timeline, training } from './data/profile';
import { byId, categories, Category, Project, projects } from './data/projects';
import { researchMap, toolGraph } from './data/graph';
import { calm, useProgress, useReveal } from './hooks';
import { Fig, figureTitle, Flow } from './components/Figures';
import GraphView from './components/GraphView';

const single = import.meta.env.MODE === 'single';
const photo: string = (window as { __PHOTO__?: string }).__PHOTO__ || './photo.jpg';
const nav = [['about', 'About'], ['journey', 'Journey'], ['research', 'Research'], ['projects', 'Projects'], ['tools', 'Tools'], ['documents', 'Documents'], ['contact', 'Contact']];
const Art = ({ p }: { p: Project }) => <svg className="art" viewBox="0 0 320 180" aria-hidden="true" dangerouslySetInnerHTML={{ __html: p.art }} />;
const List = ({ items }: { items: string[] }) => <ul className="dash">{items.map((i) => <li key={i}>{i}</li>)}</ul>;
const Status = ({ p }: { p: Project }) => <span className="status">{p.evidence}{p.planned && ` · ${p.planned}`}</span>;

function Header() {
  const [now, setNow] = useState(''); const [open, setOpen] = useState(false); const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const f = () => { const d = document.documentElement; bar.current!.style.transform = `scaleX(${scrollY / Math.max(1, d.scrollHeight - innerHeight)})`; let c = ''; nav.forEach(([i]) => { if ((document.getElementById(i)?.getBoundingClientRect().top ?? 1e6) < innerHeight * 0.4) c = i; }); setNow(c); };
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f);
  }, []);
  return <header className="bar"><i ref={bar} className="progress" aria-hidden="true" /><div className="wrap">
    <a className="mark" href="#top" onClick={() => setOpen(false)}>Nivedsagar</a>
    <button className="menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
    <nav id="nav" className={open ? 'open' : ''} aria-label="Sections">{nav.map(([i, n]) => <a key={i} href={'#' + i} aria-current={now === i ? 'true' : undefined} onClick={() => setOpen(false)}>{n}</a>)}</nav>
  </div></header>;
}

const modes = [['Learning', 'Layers of connected units'], ['Compute', 'A lattice of parallel cores'], ['Power', 'Three phases, 120 degrees apart']];
function Hero() {
  const cv = useRef<HTMLCanvasElement>(null); const field = useRef<{ set(i: number): void; destroy(): void } | null>(null); const [m, setM] = useState(0); const [flat, setFlat] = useState(false); const touched = useRef(false);
  useEffect(() => { let dead = false; import('./components/Field').then(({ mountField }) => { if (dead) return; try { field.current = mountField(cv.current!, calm()); } catch { setFlat(true); } }).catch(() => setFlat(true)); return () => { dead = true; field.current?.destroy(); }; }, []);
  useEffect(() => { field.current?.set(2 - m); }, [m]);
  useEffect(() => { if (calm()) return; const t = setInterval(() => { if (!touched.current && scrollY < innerHeight * 0.6) setM((x) => (x + 1) % 3); }, 7000); return () => clearInterval(t); }, []);
  return <section className="hero" id="top">
    {flat ? <svg className="flat" viewBox="0 0 320 180" aria-hidden="true" dangerouslySetInnerHTML={{ __html: byId.novaflow.art }} /> : <canvas ref={cv} aria-hidden="true" />}
    <div className="wrap"><div className="lead">
      <h1 aria-label={profile.name}>{[profile.first, profile.last].map((w, i) => <span key={w} className="line" aria-hidden="true"><span style={{ animationDelay: `${0.1 + i * 0.14}s` }}>{w}</span></span>)}</h1>
      <p className="pos">{profile.position}</p><p className="intro">{profile.intro}</p>
      <div className="btns"><a className="btn hot" href="#projects">Explore my work</a><a className="btn" href="#research">Research</a><a className="btn" href="#contact">Contact</a></div>
    </div>
    <div className="modes" role="group" aria-label="Change the 3D figure">{modes.map(([n, d], i) => <button key={n} aria-pressed={i === m} onClick={() => { touched.current = true; setM(i); }}><b>{n}</b><span>{d}</span></button>)}</div></div>
    <a className="scroll" href="#about" aria-label="Scroll to About"><i /></a>
  </section>;
}

const thread = 'I like projects that end in something you can switch on, and in a report that says plainly how well it works.';
function About() {
  const ref = useProgress<HTMLParagraphElement>(); const ws = thread.split(' ');
  return <section id="about" className="band"><div className="wrap">
    <p className="big" ref={ref}>{ws.map((w, i) => <span key={i} style={{ '--i': i / ws.length } as React.CSSProperties}>{w} </span>)}</p>
    <div className="about"><img data-reveal src={photo} width={900} height={976} alt="Portrait of Nivedsagar Kanakkaparambil" loading="lazy" />
      <div data-reveal><h2>About me</h2>
        <p>I started with circuits and sensors, and kept ending up in software and AI. My largest project watches a driver through a webcam and decides when to warn them, when to stop a simulated car and when to raise an emergency. Others predict traffic without sharing raw data, look for stolen electricity, or switch a load between phases without ever joining two.</p>
        <p>I studied at Nanyang Technological University in Singapore, worked as an intern at BluGraph Technologies and Yokogawa Electric, and moved to Karunya in Coimbatore to finish my degree. Since December 2026 I have been at the PRISM Lab in IIT Guwahati, working on GPU security.</p>
        <h3>What ties the work together</h3>
        <p>Most of my projects ask the same question in different settings: can you trust the system when conditions are bad? That might mean a sleeping driver, uneven data, a failed phase or an attacker.</p>
        <h3>Where I am heading</h3>
        <p>Next is my final-year study on whether theft-detection models survive adversarial attacks, with a paper as the goal. Alongside it, I want to go deeper into GPU security and computer architecture.</p>
      </div></div>
  </div></section>;
}

function Journey({ open }: { open: (id: string) => void }) {
  const [k, setK] = useState(timeline.findIndex((t) => t.caseId === 'gpu')); const e = timeline[k]; const rail = useRef<HTMLDivElement>(null); const first = useRef(true);
  useEffect(() => { const r = rail.current!, b = r.children[k] as HTMLElement; r.scrollTo({ left: b.offsetLeft - r.clientWidth / 2 + b.clientWidth / 2, behavior: first.current || calm() ? 'auto' : 'smooth' }); first.current = false; }, [k]);
  const go = (d: number) => setK((x) => Math.max(0, Math.min(timeline.length - 1, x + d)));
  return <section id="journey" className="band alt"><div className="wrap">
    <div className="head" data-reveal><h2>Journey so far</h2><div className="btns"><button className="btn" disabled={!k} onClick={() => go(-1)}>Earlier</button><button className="btn" disabled={k === timeline.length - 1} onClick={() => go(1)}>Later</button></div></div>
    <div className="rail" ref={rail} role="group" aria-label="Timeline" onKeyDown={(ev) => { const d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0; if (d) { ev.preventDefault(); go(d); } }}>
      {timeline.map((t, i) => <button key={t.title} aria-pressed={i === k} className={t.when === 'Next' ? 'next' : ''} onClick={() => setK(i)}><span>{t.when}</span><i /><b>{t.title}</b></button>)}</div>
    <div className="event" role="status" key={k}><p className="k">{e.kind}{e.when === 'Next' && ' · planned'}</p><h3>{e.title}</h3><p className="soft">{e.place}</p><p>{e.body}</p>{e.caseId && <button className="link" onClick={() => open(e.caseId!)}>Open the {byId[e.caseId].research ? 'study' : 'project'}</button>}</div>
    <div className="train" data-reveal><h3>Industrial training</h3><dl>{training.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></div>
  </div></section>;
}

function Count({ to }: { to: number }) {
  const [v, setV] = useState(to); const ref = useRef<HTMLElement>(null);
  useEffect(() => { if (calm()) return; const io = new IntersectionObserver((e) => { if (!e[0].isIntersecting) return; io.disconnect(); const s = performance.now(); const f = (n: number) => { const p = Math.min(1, (n - s) / 1100); setV(Math.round(to * (1 - (1 - p) ** 3))); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }); io.observe(ref.current!); return () => io.disconnect(); }, [to]);
  return <b ref={ref} aria-label={String(to)}>{v.toLocaleString('en-US')}</b>;
}

function Lab({ open }: { open: (id: string) => void }) {
  const rs = projects.filter((p) => p.research); const [k, setK] = useState('novaflow');
  return <section id="research" className="band"><div className="wrap">
    <div className="head" data-reveal><h2>Research laboratory</h2><p>Four studies, from finished to barely started. Each one is labelled with how far the evidence goes. I have no published papers yet.</p></div>
    <div className="lab">{rs.map((p) => { const on = p.id === k; return <article key={p.id} className={on ? 'on' : ''}>
      <h3><button aria-expanded={on} aria-controls={'lab-' + p.id} onClick={() => setK(on ? '' : p.id)}><span>{p.title}</span><Status p={p} /></button></h3>
      {on && <div className="body" id={'lab-' + p.id}><div><h4>The problem</h4><p>{p.problem}</p>{p.motivation && <><h4>Why it matters</h4><p>{p.motivation}</p></>}<h4>Where it stands</h4><p>{p.results[0]}</p><button className="btn hot" onClick={() => open(p.id)}>Read the full study</button></div>
        <div className="panel">{p.figure ? <><h4>{figureTitle[p.figure]}</h4><Fig name={p.figure} /></> : <><h4>Objectives</h4><List items={p.objectives!} /><Art p={p} /></>}</div></div>}
    </article>; })}</div>
    <dl className="nums" data-reveal><div><dt>Training runs behind NovaFlow</dt><dd><Count to={30} /></dd></div><div><dt>Automated tests on that code</dt><dd><Count to={34} /></dd></div><div><dt>Synthetic meter readings generated</dt><dd><Count to={540000} /></dd></div></dl>
    <div className="sub" data-reveal><h3>How the questions connect</h3><p>Pick a question to see which projects touch it.</p></div>
    <GraphView graph={researchMap} start="Trustworthy ML" label="Research map" open={open} />
  </div></section>;
}

function Projects({ open }: { open: (id: string) => void }) {
  const [c, setC] = useState<Category | ''>(''); const main = byId.drowsiness; const list = projects.filter((p) => (c ? p.cats.includes(c) : p !== main)); const [h, setH] = useState('novaflow'); const cur = list.find((p) => p.id === h) || list[0];
  return <section id="projects" className="band alt"><div className="wrap">
    <div className="head" data-reveal><h2>Engineering projects</h2></div>
    <article className="feature"><div><p className="k">Main project</p><h3>{main.title}</h3><p className="pos">{main.short}</p>
      <List items={['Reads eyes, mouth and head pose live, at about 15 frames a second', 'Four trained models give one risk score from 0 to 100', 'Four stages: normal, warning, safe stop and emergency', 'Sends its decisions to a MATLAB vehicle simulation']} />
      <p className="soft">{main.tools.join(', ')}</p><button className="btn hot" onClick={() => open(main.id)}>Read the case study</button></div>
      <div className="panel"><h4>A recorded session</h4><Fig name="drowsiness" /></div></article>
    <h3 className="more">More projects</h3>
    <div className="chips" role="group" aria-label="Filter projects"><button aria-pressed={!c} onClick={() => setC('')}>All</button>{categories.map((x) => <button key={x} aria-pressed={c === x} onClick={() => setC(x)}>{x}</button>)}</div>
    <div className="index"><div className="peek" aria-hidden="true"><div key={cur.id}><Art p={cur} /><p>{cur.tools.join(', ')}</p></div></div>
      <ul>{list.map((p) => <li key={p.id}><a href={'#case-' + p.id} className={cur.id === p.id ? 'cur' : ''} onPointerEnter={() => setH(p.id)} onFocus={() => setH(p.id)} onClick={(e) => { e.preventDefault(); open(p.id); }}><Art p={p} /><span><b>{p.title}</b><span>{p.short}</span><small>{p.evidence} · {p.when}</small></span></a></li>)}</ul></div>
  </div></section>;
}

function Case({ p, close, open }: { p: Project; close: () => void; open: (id: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null); const next = projects[(projects.indexOf(p) + 1) % projects.length];
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); d.scrollTop = 0; d.querySelector<HTMLElement>('h2')!.focus(); document.documentElement.style.overflow = 'hidden'; return () => { document.documentElement.style.overflow = ''; }; }, [p]);
  return <dialog ref={ref} className="case" aria-labelledby="case-t" onCancel={(e) => { e.preventDefault(); close(); }}>
    <div className="cbar"><button className="btn" onClick={close}>Back to site</button><Status p={p} /></div>
    <div className="wrap" key={p.id}><div className="top"><div><h2 id="case-t" tabIndex={-1}>{p.title}</h2><p className="pos">{p.short}</p>{p.links && <div className="btns">{p.links.map((l) => <a key={l.url} className="btn" href={l.url}>{l.label}</a>)}</div>}</div><Art p={p} /></div>
      <dl className="meta"><div><dt>When</dt><dd>{p.when}</dd></div><div><dt>My part</dt><dd>{p.role}</dd></div><div><dt>Built with</dt><dd>{p.tools.join(', ')}</dd></div></dl>
      <div className="cols"><section><h3>The problem</h3><p>{p.problem}</p>{p.motivation && <p>{p.motivation}</p>}</section>
        {p.background && <section><h3>Background</h3><p>{p.background}</p></section>}{p.objectives && <section><h3>Objectives</h3><List items={p.objectives} /></section>}
        <section><h3>{p.research ? 'Method' : 'How I built it'}</h3><List items={p.method} /></section></div>
      {p.flow && <section><h3>How it fits together</h3><p className="soft">Select a step for details.</p><Flow steps={p.flow} /></section>}
      {p.figure && <section><h3>{figureTitle[p.figure]}</h3><div className="panel"><Fig name={p.figure} /></div></section>}
      <div className="cols">{p.setup && <section><h3>Setup</h3><p>{p.setup}</p></section>}<section><h3>Results</h3><List items={p.results} /></section><section><h3>Limits</h3><List items={p.limits} /></section>{p.next && <section><h3>What comes next</h3><p>{p.next}</p></section>}</div>
      <button className="nextcase" onClick={() => open(next.id)}><span>Next project</span><b>{next.title}</b></button>
    </div></dialog>;
}

function Docs() {
  return <section id="documents" className="band alt"><div className="wrap"><div className="head" data-reveal><h2>Reports and documents</h2><p>No publications yet. The first paper is planned from my final-year project. These are the documents behind the work so far.</p></div>
    <ul className="docs">{documents.map((d) => <li key={d.title + d.kind} data-reveal><span><b>{d.title}</b><small>{d.note}</small></span><span className="soft">{d.kind}</span>{d.url ? <a className="link" href={d.url}>Open</a> : <a className="link" href="#contact">Ask for it</a>}</li>)}</ul></div></section>;
}

function Contact() {
  const [v, setV] = useState({ name: '', email: '', message: '' }); const [err, setErr] = useState<Partial<typeof v>>({}); const [done, setDone] = useState('');
  const check = () => { const e: Partial<typeof v> = {}; if (!v.name.trim()) e.name = 'Enter your name.'; if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) e.email = 'Enter an email address, like name@example.com.'; if (v.message.trim().length < 10) e.message = 'Write a message of at least 10 characters.'; setErr(e); const k = Object.keys(e)[0]; if (k) document.getElementById('f-' + k)?.focus(); return !k; };
  const text = () => `${v.message.trim()}\n\n${v.name.trim()}\n${v.email.trim()}`;
  const send = (e: FormEvent) => { e.preventDefault(); if (!check()) { setDone(''); return; } location.href = `mailto:${profile.email}?subject=${encodeURIComponent('Portfolio: message from ' + v.name.trim())}&body=${encodeURIComponent(text())}`; setDone(`Your email app should open with the message ready to send. If it does not, copy the message and send it to ${profile.email}.`); };
  const copy = async () => { if (!check()) return; try { await navigator.clipboard.writeText(text()); setDone(`Message copied. Paste it into an email to ${profile.email}.`); } catch { setDone('Copying was blocked. Select the text in the box and copy it instead.'); } };
  const F = (k: keyof typeof v, l: string, o: object) => { const P = { id: 'f-' + k, value: v[k], onChange: (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value }), 'aria-invalid': !!err[k], 'aria-describedby': err[k] ? 'e-' + k : undefined, ...o }; return <div className="field"><label htmlFor={'f-' + k}>{l}</label>{k === 'message' ? <textarea rows={5} {...P} /> : <input {...P} />}{err[k] && <p className="err" id={'e-' + k}>{err[k]}</p>}</div>; };
  return <section id="contact" className="band"><div className="wrap contact"><div data-reveal><h2>Get in touch</h2><p>For research, roles or questions about a project.</p><a className="mail" href={`mailto:${profile.email}`}>{profile.email}</a>
    <div className="btns">{links.map((l) => <a key={l.label} className="btn" href={l.url}>{l.label}</a>)}{!single && <a className="btn hot" href="./Nivedsagar_CV.pdf" download>Download CV</a>}</div></div>
    <form noValidate onSubmit={send} data-reveal>{F('name', 'Your name', { autoComplete: 'name' })}{F('email', 'Your email', { type: 'email', autoComplete: 'email' })}{F('message', 'Message', {})}<div className="btns"><button className="btn hot">Open in my email app</button><button type="button" className="btn" onClick={copy}>Copy message</button></div><p role="status" className="soft">{done}</p></form></div></section>;
}

function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (calm() || !matchMedia('(hover:hover) and (pointer:fine)').matches) return; const el = ref.current!; let x = 0, y = 0, cx = 0, cy = 0, r = 0; const f = () => { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; el.style.translate = `${cx}px ${cy}px`; r = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(f) : 0; };
    const m = (e: PointerEvent) => { x = e.clientX; y = e.clientY; el.className = 'cursor show' + ((e.target as Element).closest?.('a,button,input') ? ' over' : ''); if (!r) r = requestAnimationFrame(f); }; addEventListener('pointermove', m, { passive: true }); return () => { removeEventListener('pointermove', m); cancelAnimationFrame(r); }; }, []);
  return <div ref={ref} className="cursor" aria-hidden="true" />;
}

export default function App() {
  const read = () => { const m = /^#case-(\w+)$/.exec(location.hash); return m && byId[m[1]] ? m[1] : ''; };
  const [id, setId] = useState(read); const from = useRef<HTMLElement | null>(null); const was = useRef(id);
  useReveal(id);
  useEffect(() => { const f = () => setId(read()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => { if (was.current && !id) { if (from.current) from.current.focus({ preventScroll: true }); else document.getElementById('projects')?.scrollIntoView(); } was.current = id; }, [id]);
  const url = (h: string) => { try { history.replaceState(null, '', h || location.pathname + location.search); } catch { /* sandboxed preview */ } };
  const open = useCallback((n: string) => { if (!was.current) { from.current = document.activeElement as HTMLElement; location.hash = 'case-' + n; } else url('#case-' + n); setId(n); }, []);
  const close = useCallback(() => { url(''); setId(''); }, []);
  return <><a className="skip" href="#about">Skip to content</a><Header /><main><Hero /><About /><Journey open={open} /><Lab open={open} /><Projects open={open} />
    <section id="tools" className="band"><div className="wrap"><div className="head" data-reveal><h2>Technical toolkit</h2><p>Pick a field or a tool to see what I used it for.</p></div><GraphView graph={toolGraph} start="Python" label="Knowledge graph of fields and tools" open={open} /></div></section>
    <Docs />
    <section id="beyond" className="band"><div className="wrap beyond"><h2 data-reveal>Beyond engineering</h2><div data-reveal><p>I was named Most Valuable Player of my university cricket team in 2023. I also play football, dance, travel when I can, and tinker with IoT hardware.</p><p>I speak English, Malayalam and Hindi, and hold a conversation in Tamil. People who mix languages in one sentence are exactly who JanConnect was built for.</p></div></div></section>
    <Contact /></main>
    <footer className="wrap"><span>© 2026 {profile.name}</span><a href="#top">Back to top</a></footer>
    {id && <Case p={byId[id]} close={close} open={open} />}<Cursor /></>;
}
