/** Personal details. Leave a link empty ('') and it stays hidden on the site. */
export const profile = {
  name: 'Nivedsagar Kanakkaparambil',
  first: 'Nivedsagar',
  last: 'Kanakkaparambil',
  email: 'knived08@gmail.com',
  position: 'I build and test systems where electrical power, embedded hardware and machine learning meet.',
  intro: 'Project Associate at the PRISM Lab, IIT Guwahati, and final-year B.Tech student in Electrical and Electronics Engineering.',
};

export const links: { label: string; url: string }[] = [
  { label: 'GitHub', url: 'https://github.com/nxvedsagar' },
  { label: 'Hugging Face', url: 'https://huggingface.co/nxvedsagar' },
  { label: 'LinkedIn', url: '' },
  { label: 'Google Scholar', url: '' },
  { label: 'ORCID', url: '' },
].filter((l) => l.url);

export type Event = { when: string; title: string; place: string; kind: 'Education' | 'Work' | 'Research' | 'Milestone'; body: string; caseId?: string };

export const timeline: Event[] = [
  { when: '2020', title: 'Electrical and electronics engineering', place: 'Nanyang Technological University, Singapore', kind: 'Education', body: 'Studied for a B.Eng with a minor in business and completed 44 modules. The credits were transferred so I could finish the degree in India. In the Engineering Club I handled publicity for the ENITIO event, which helped bring in 20% more new members.' },
  { when: 'Apr 2021', title: 'IoT Intern', place: 'BluGraph Technologies', kind: 'Work', body: 'April to July 2021. Built a Raspberry Pi lighting system that saves energy using time and occupancy. Helped code, test and maintain an IoT device built around a TI C2550 chip.' },
  { when: 'Jan 2023', title: 'DXP Engineer Intern', place: 'Yokogawa Electric', kind: 'Work', body: 'January to July 2023. Built dashboards for industrial sensor data with Node-RED, C# and Excel, and troubleshot data pipelines through repeated testing.' },
  { when: 'Now', title: 'B.Tech, final year', place: 'Karunya Institute of Technology and Sciences, Coimbatore', kind: 'Education', body: 'Electrical and Electronics Engineering, specialising in artificial intelligence and data science. Expected CGPA about 8.0.' },
  { when: 'Oct 2025', title: 'First deep learning project', place: 'Digital signal processing course', kind: 'Milestone', body: 'Classified heartbeats into five classes with a CNN + LSTM network after band-pass filtering.', caseId: 'ecg' },
  { when: 'Apr 2026', title: 'Three builds in one month', place: 'Wind and solar, EV, and embedded courses', kind: 'Milestone', body: 'A three-phase load balancer in hardware, a battery digital twin in Simulink, and a smart horticulture system on an ESP32.', caseId: 'balancer' },
  { when: 'Oct 2026', title: 'NovaFlow at AIORI-3', place: 'Team Nova, with Stibin Steephen', kind: 'Milestone', body: 'Measured what federated learning really costs on public traffic data. The team qualified for Level 2.', caseId: 'novaflow' },
  { when: 'Nov 2026', title: 'AI driver drowsiness detection', place: 'AI specialisation project, 6 credits', kind: 'Milestone', body: 'My largest project so far. A live system that reads a driver through a webcam, scores drowsiness with four trained models, and moves from a warning to a simulated safe stop and an emergency screen.', caseId: 'drowsiness' },
  { when: 'Nov 2026', title: 'JanConnect', place: 'Hackathon, Team Hydro-Power', kind: 'Milestone', body: 'A voice-first assistant for civic complaints in Hindi, Tamil and English, built as a team of three.', caseId: 'janconnect' },
  { when: 'Dec 2026', title: 'Project Associate', place: 'PRISM Lab, IIT Guwahati', kind: 'Research', body: 'Working under Dr. Satyajit Das since December 2026 on defences against code injection attacks on GPUs.', caseId: 'gpu' },
  { when: 'Next', title: 'Final-year research project', place: 'Guide: Dr. A. Immanuel Selvakumar', kind: 'Research', body: 'Approved title: Adversarial Robustness of Machine Learning-Based Electricity Theft Detection in Smart Distribution Networks. The aim is a journal or conference paper.', caseId: 'theft' },
];

export const training = [
  ['L&T Switchgear plant', 'Switchgear assembly and operation, protection schemes and testing'],
  ['Tata Power Skill Development Institute', 'Power systems and transmission'],
  ['Siemens PLC', 'PLC and HMI configuration and programming'],
  ['SARA Automations', 'Delta PLCs, EV modelling and battery-pack analysis'],
  ['Prashan Medical Technologies', 'Sensor interfacing with Arduino, ESP32, Pico W and STM32'],
  ['Nirmaan Microsoft Training Program', 'Python, NumPy and pandas, with data analysis assignments'],
];

export const documents: { title: string; kind: string; note: string; url?: string }[] = [
  { title: 'NovaFlow: results report', kind: 'Technical report', note: 'Every number, per-seed value and figure from 30 runs', url: 'https://github.com/aiori-hackathon/A3-PS003-TC442/blob/main/reports/RESULTS.md' },
  { title: 'NovaFlow: presentation', kind: 'Slides, PDF', note: 'AIORI-3 submission', url: 'https://github.com/aiori-hackathon/A3-PS003-TC442/blob/main/A3-PS003-TC442_final.pdf' },
  { title: 'NovaFlow: video presentation', kind: 'Video', note: 'AIORI-3 submission', url: 'https://youtu.be/SrLrax792cI' },
  { title: 'Electricity theft detection', kind: 'Slides, code and data', note: 'B.Tech capstone. Full report on request', url: 'https://github.com/nxvedsagar/Nirmaan_Microsoft_Training_work/tree/main/Electricity%20Theft%20Detection' },
  { title: 'EV battery digital twin', kind: 'Project report', note: 'April 2026. Available on request' },
  { title: 'Automatic three-phase load balancing', kind: 'Project report', note: 'April 2026. Available on request' },
  { title: 'ECG classification with DSP filtering', kind: 'Project report', note: 'October 2025. Available on request' },
];
