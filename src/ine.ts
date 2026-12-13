// INE National Employment Survey (ENE), bulletin 337, pp. 1–2.
// Rates are percentages. Annual percentage-point changes use the published values.
export const eneRelease = {
  bulletinNumber: 337,
  published: '2026-11-27',
  period: 'Aug–Oct 2026|Ago–Oct 2026',
  bulletinUrl:
    'https://www.ine.gob.cl/docs/default-source/ocupacion-y-desocupacion/boletines/2026/nacional/ene-nacional-337.pdf',
  national: {
    unemploymentRate: 10,
    unemploymentChangePp: 1.6,
    unemployed: 1_036_291,
    unemployedChangePercent: 19.7,
    informalEmploymentRate: 27,
    informalEmploymentChangePp: 0.8,
    participationRate: 62.2,
    participationChangePp: 0.3,
    employmentRate: 56,
    employmentChangePp: -0.7,
    seasonallyAdjustedUnemploymentRate: 9.9,
  },
} as const;

export const eneRegional = {
  noteNumber: 55,
  noteUrl:
    'https://www.ine.gob.cl/docs/default-source/ocupacion-y-desocupacion/cuadros-estadisticos/notas-estadisticas/2026/nota-estadistica-55.pdf',
  periods: ['Aug–Oct 2025|Ago–Oct 2025', eneRelease.period],
  // Note 55 regional tables, both sexes, unemployment estimate (est.).
  // Both arrays use the north-to-south region order from model.ts.
  rates: [
    [
      6.9, 8.2, 7.4, 9, 7.9, 8.2, 8.6, 8.9, 7.6, 9.9, 10, 9.2, 8.4, 6.6, 3.9,
      6.1,
    ],
    [
      6.7, 8.2, 7, 9.1, 9, 9.8, 10.5, 11.3, 10.9, 11.6, 10.6, 9.4, 9.9, 7.8,
      4.5, 6.8,
    ],
  ],
} as const;

// From Aug–Oct 2025 through Aug–Oct 2026, by the ending month of each rolling period.
export const eneTrend = {
  firstEndMonth: '2025-10',
  women: [8.8, 8.8, 8.5, 8.7, 9, 10, 10.5, 10.5, 10.4, 10.3, 10.3, 10.5, 10.7],
  national: [8.4, 8.4, 8, 8.3, 8.3, 8.9, 9.1, 9.4, 9.4, 9.5, 9.6, 9.8, 10],
  men: [8.2, 8.1, 7.7, 8, 7.8, 8.1, 8, 8.6, 8.7, 8.9, 9.1, 9.3, 9.4],
} as const;

// The bulletin identifies these sectors as the main contributors to the annual employment decline.
export const eneSectorDeclines = [
  ['Information and communications|Información y comunicaciones', -18.9],
  ['Other service activities|Otras actividades de servicios', -11.5],
  ['Manufacturing|Industria manufacturera', -4.7],
] as const;
