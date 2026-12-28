import { projects } from './projects';
export type GNode = { id: string; label: string; kind: 'hub' | 'project' | 'tool'; note?: string };
export type Graph = { nodes: GNode[]; edges: [from: string, to: string, quiet?: boolean][] };
const S: Record<string, string> = { gpu: 'GPU code injection', theft: 'Theft detection', novaflow: 'NovaFlow', battery: 'Battery twin', drowsiness: 'Drowsiness detection', balancer: 'Load balancer', ecg: 'Heartbeats', janconnect: 'JanConnect', solar: 'Solar controller', uav: 'Drone planning', horticulture: 'Horticulture' };
const proj = (ids: string[]): GNode[] => ids.map((i) => ({ id: i, label: S[i], kind: 'project', note: projects.find((p) => p.id === i)!.short }));
const make = (hubs: [string, string, string[]][], extra: GNode[] = []): Graph => ({
  nodes: [...hubs.map(([id, note]) => ({ id, label: id, kind: 'hub' as const, note })), ...proj([...new Set(hubs.flatMap((h) => h[2]))]), ...extra],
  edges: hubs.flatMap(([id, , ps]) => ps.map((p) => [id, p] as [string, string])),
});

/** Research questions and the projects that touch them. */
export const researchMap: Graph = make([
  ['Trustworthy ML', 'Does a model still work when the data is uneven, rare or hostile?', ['theft', 'novaflow', 'ecg']],
  ['System security', 'What happens when someone tries to misuse the system?', ['gpu', 'theft']],
  ['Smart grid', 'Sensing and control at the edge of the power network.', ['theft', 'balancer', 'solar']],
  ['Energy storage', 'Knowing and managing the state of a battery.', ['battery', 'solar']],
  ['Safety logic', 'Rules that keep a system safe even when a reading is wrong.', ['drowsiness', 'balancer', 'battery']],
  ['Efficient computing', 'What a method costs in bytes, time and hardware.', ['novaflow', 'gpu']],
]);

const areas: [string, string, string[]][] = [
  ['Programming', 'Languages used across the projects. Java and Linux at a basic level.', ['Python', 'C/C++', 'JavaScript', 'C#', 'Java', 'Git', 'Linux', 'Docker']],
  ['Machine learning', 'From classical models to small neural networks.', ['scikit-learn', 'TensorFlow/Keras', 'NumPy', 'pandas', 'MediaPipe', 'OpenCV', 'Streamlit']],
  ['GPU computing', 'Current lab work, so still growing.', ['CUDA']],
  ['Embedded', 'Microcontrollers, sensors and dashboards.', ['ESP32', 'STM32', 'Arduino', 'Raspberry Pi', 'Node-RED', 'Blynk']],
  ['Simulation', 'Circuit, control and power tools. ETAP and AutoCAD Electrical at a basic level.', ['MATLAB', 'Simulink', 'LTSpice', 'PSpice', 'Proteus', 'ETAP', 'AutoCAD Electrical']],
  ['Robotics', 'Simulated drones.', ['ROS 2', 'Gazebo']],
  ['Power hardware', 'Protection, switching and industrial control.', ['Relays and MCBs', 'Siemens PLC', 'Delta PLC', 'Switchgear']],
];
const used: Record<string, string[]> = { Python: ['theft', 'novaflow', 'drowsiness', 'ecg', 'solar', 'uav'], 'C/C++': ['balancer', 'horticulture', 'gpu'], JavaScript: ['janconnect'], Docker: ['janconnect'], Linux: ['gpu'], 'scikit-learn': ['theft', 'drowsiness'], 'TensorFlow/Keras': ['ecg'], NumPy: ['novaflow', 'theft'], pandas: ['theft'], MediaPipe: ['drowsiness'], OpenCV: ['drowsiness'], Streamlit: ['theft'], CUDA: ['gpu'], ESP32: ['balancer', 'horticulture'], 'Raspberry Pi': ['solar'], Blynk: ['balancer', 'horticulture'], MATLAB: ['battery', 'drowsiness'], Simulink: ['battery'], 'ROS 2': ['uav'], Gazebo: ['uav'], 'Relays and MCBs': ['balancer', 'solar'] };
const other: Record<string, string> = { 'C#': 'Dashboards at Yokogawa Electric.', 'Node-RED': 'Industrial sensor dashboards at Yokogawa Electric.', 'Siemens PLC': 'PLC and HMI training.', 'Delta PLC': 'Training at SARA Automations.', Switchgear: 'Training at the L&T Switchgear plant.', STM32: 'Training at Prashan Medical Technologies.', Arduino: 'Training at Prashan Medical Technologies.', Java: 'Basic level.', ETAP: 'Basic level.', 'AutoCAD Electrical': 'Basic level.', Git: 'Used for the hackathon projects.' };

/** Disciplines, tools, and the projects that used them. */
export const toolGraph: Graph = {
  nodes: [...areas.map(([id, note]) => ({ id, label: id, kind: 'hub' as const, note })), ...areas.flatMap((a) => a[2]).map((t) => ({ id: t, label: t, kind: 'tool' as const, note: other[t] })), ...proj(Object.keys(S))],
  edges: [...areas.flatMap(([id, , ts]) => ts.map((t) => [id, t] as [string, string])), ...Object.entries(used).flatMap(([t, ps]) => ps.map((p) => [t, p, true] as [string, string, boolean]))],
};
export const shortName = S;
