export const regions = [
  'Arica y Parinacota',
  'Tarapacá',
  'Antofagasta',
  'Atacama',
  'Coquimbo',
  'Valparaíso',
  'Metropolitana',
  'O’Higgins',
  'Maule',
  'Ñuble',
  'Biobío',
  'La Araucanía',
  'Los Ríos',
  'Los Lagos',
  'Aysén',
  'Magallanes',
];
export const periods = [
  'Jun–Aug 2026|Jun–Ago 2026',
  'Aug–Oct 2026|Ago–Oct 2026',
];
export const rates = [
  [
    null,
    null,
    null,
    9.5,
    null,
    10.2,
    9.8,
    10.8,
    9.5,
    11.2,
    10.7,
    10.1,
    10.2,
    null,
    4,
    null,
  ],
  [
    null,
    null,
    null,
    9.1,
    null,
    null,
    10.5,
    null,
    null,
    null,
    null,
    9.4,
    null,
    null,
    null,
    null,
  ],
];
export const education = [
  'Primary or incomplete secondary|Básica o media incompleta',
  'Secondary (general)|Media científico-humanista',
  'Secondary (technical)|Media técnico-profesional',
  'Technical degree (CFT/IP)|Técnica superior (CFT/IP)',
  'University degree|Universitaria',
];
export const skills = [
  'Spreadsheets|Hojas de cálculo',
  'Office software|Ofimática',
  'Written communication|Comunicación escrita',
  'Customer service|Atención al cliente',
  'English|Inglés',
  'AI tools|Herramientas de IA',
  'Inventory systems|Sistemas de inventario',
  'Warehouse safety|Seguridad en bodega',
  'Electrical basics|Electricidad básica',
  'Mechanical repair|Reparación mecánica',
  'Sensors and instruments|Sensores e instrumentos',
  'Programming basics|Programación básica',
  'SQL and data|SQL y datos',
  'Data visualisation|Visualización de datos',
  'Networks and hardware|Redes y hardware',
  'Cybersecurity basics|Ciberseguridad básica',
  'Digital marketing|Marketing digital',
  'Agronomy basics|Agronomía básica',
  'Biology basics|Biología básica',
  'Health admin systems|Sistemas de salud',
  'Safety procedures|Protocolos de seguridad',
  'Driving licence B|Licencia de conducir B',
];
export const weeks = [
  1, 1, 1, 1, 6, 2, 2, 2, 3, 3, 4, 4, 3, 2, 4, 2, 2, 4, 3, 3, 3, 5,
];
export const preferences = [
  'I have caring responsibilities|Tengo responsabilidades de cuidado',
  'I need remote or part-time work|Necesito teletrabajo o jornada parcial',
  'I have a device and internet at home|Tengo equipo e internet en casa',
  'My last job had a formal contract|Tuve contrato formal en mi último empleo',
];
export type Profile = {
  age: string;
  region: number;
  edu: number;
  months: string;
  skills: number[];
  options: number[];
};
export const samples: Profile[] = [
  {
    age: '22',
    region: 5,
    edu: 1,
    months: '5',
    skills: [0, 1, 3],
    options: [2],
  },
  {
    age: '24',
    region: 9,
    edu: 2,
    months: '8',
    skills: [1, 8, 20],
    options: [0, 2],
  },
  {
    age: '52',
    region: 10,
    edu: 2,
    months: '14',
    skills: [6, 9, 20, 21],
    options: [3],
  },
];
export const blank: Profile = {
  age: '',
  region: -1,
  edu: -1,
  months: '',
  skills: [],
  options: [],
};
function role(
  title: string,
  required: number[],
  areas: number[],
  edu: number,
  remote: boolean,
  task: string,
) {
  return { title, required, areas, edu, remote, task };
}
export const roles = [
  role(
    'E-commerce operations associate|Asistente de comercio electrónico',
    [3, 1, 16, 6],
    [5, 6, 13],
    1,
    true,
    'Resolve an incorrect online order and reconcile stock.|Resuelve un pedido incorrecto y ajusta el inventario.',
  ),
  role(
    'Industrial maintenance technician|Técnico de mantenimiento industrial',
    [8, 20, 9, 10],
    [1, 2, 3, 5, 7, 10, 15],
    2,
    false,
    'Explain how you would report unusual sensor readings.|Explica cómo informarías lecturas inusuales de un sensor.',
  ),
  role(
    'IT support and security trainee|Aprendiz de soporte TI y seguridad',
    [1, 3, 14, 15],
    [5, 6, 10],
    1,
    true,
    'Help a customer document a connection problem.|Ayuda a un cliente a documentar un problema de conexión.',
  ),
  role(
    'AI-enabled administrative assistant|Asistente administrativo con IA',
    [1, 0, 2, 5],
    [6, 12],
    1,
    true,
    'Draft meeting notes and check each action against the transcript.|Redacta un acta y verifica los acuerdos con la transcripción.',
  ),
  role(
    'Health administration assistant|Asistente administrativo de salud',
    [1, 3, 2, 19],
    [6, 11, 12],
    1,
    false,
    'Reschedule appointments using fictitious records.|Reprograma citas con registros ficticios.',
  ),
  role(
    'Logistics operations assistant|Asistente de logística',
    [0, 6, 7, 2],
    [0, 1, 5, 6, 10, 15],
    1,
    false,
    'Prepare a stock discrepancy report for a warehouse.|Prepara un informe de diferencias de inventario.',
  ),
  role(
    'Manufacturing quality operator|Operador de control de calidad',
    [6, 20, 0, 10],
    [7, 10, 13],
    2,
    false,
    'Log a failed quality check and explain your follow-up.|Registra un control fallido y explica el seguimiento.',
  ),
  role(
    'Solar and energy systems technician|Técnico de energía solar',
    [8, 20, 10, 6],
    [0, 1, 2, 3, 4, 15],
    2,
    false,
    'Compare expected and measured energy production.|Compara la producción prevista con la real.',
  ),
  role(
    'Data centre technician|Técnico de centro de datos',
    [8, 20, 14, 21],
    [6],
    2,
    false,
    'Plan a shift handover for a maintenance team.|Planifica el cambio de turno de un equipo técnico.',
  ),
  role(
    'Precision agriculture technician|Técnico de agricultura de precisión',
    [17, 10, 0, 21],
    [4, 7, 8, 9, 10, 11, 12],
    3,
    false,
    'Map crop moisture readings to a field report.|Resume datos de humedad de cultivos en un informe.',
  ),
  role(
    'Food production assistant|Asistente de producción alimentaria',
    [18, 7, 17, 6],
    [7, 8, 9, 10, 11, 12, 13, 14],
    2,
    false,
    'Trace a batch from supplier to warehouse.|Rastrea un lote del proveedor a la bodega.',
  ),
  role(
    'Junior data analyst|Analista de datos junior',
    [0, 11, 12, 13],
    [6, 2],
    3,
    true,
    'Chart monthly sales and explain an outlier.|Grafica ventas mensuales y explica un valor atípico.',
  ),
  role(
    'Bilingual customer adviser|Asesor bilingüe de clientes',
    [4, 2, 3, 5],
    [0, 4, 6, 11, 14, 15],
    1,
    true,
    'Write a bilingual response to a delivery delay.|Redacta una respuesta bilingüe ante un atraso.',
  ),
];
export function matches(p: Profile) {
  return roles
    .map((r, id) => {
      const missing = r.required.filter((k) => !p.skills.includes(k));
      const have = r.required.filter((k) => p.skills.includes(k));
      const flexible = p.options.includes(0) || p.options.includes(1);
      const fit = r.remote
        ? p.options.includes(2)
          ? 100
          : 30
        : flexible
          ? 40
          : 100;
      const parts = [
        have.length * 25,
        r.areas.includes(p.region) ? 100 : 25,
        p.edu >= r.edu ? 100 : 40,
        fit,
      ];
      const score = parts.reduce(
        (sum, n, i) => sum + n * [0.55, 0.2, 0.15, 0.1][i],
        0,
      );
      return {
        ...r,
        id,
        missing,
        have,
        parts,
        score: Math.round(score * 100) / 100,
        weeks: missing.reduce((n, k) => n + weeks[k], 0),
      };
    })
    .sort((a, b) => b.score - a.score);
}
export function impact([
  gross,
  displacement,
  deadweight,
  value,
  share,
  gain,
]: number[]) {
  const jobs = Math.round(
    gross * (1 - displacement / 100) * (1 - deadweight / 100),
  );
  const annual = jobs * value,
    productivity = (357370000000 * share * gain) / 10000;
  return {
    jobs,
    annual,
    perPerson: annual / 19859921,
    rate: ((1036291 - jobs) * 100) / 10387288,
    productivity,
    perCapita: productivity / 19859921,
  };
}
export function toggle(list: number[], k: number) {
  return list.includes(k) ? list.filter((n) => n !== k) : [...list, k];
}
