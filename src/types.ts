export interface Step {
  name: string;
  completed: boolean;
  completedDate?: string;
  dueDate?: string;
}

export interface Procedimento {
  id: string;
  nomeRup: string;
  nomeAcquisto: string;
  operatoreEconomico: string;
  commessa: string;
  valore: number;
  tipoGara: 'affidamento_diretto' | 'gara_europea' | 'gara_nazionale' | 'cottimo_fiduciario' | 'trattativa_diretta';
  piattaforma: 'mepa' | 'ubay' | 'nessuna' | '';
  dataScadenzaOfferta?: string;
  dataPubblicazione?: string;
  cig?: string;
  steps: {
    aciRup: Step;
    allegatoTecnico: Step;
    relazioneTecnica: Step;
    determina: Step;
    pubblicazione: Step;
    offertaOE: Step;
    pcpCig: Step;
    fascicoloFVOE: Step;
  };
  createdAt: string;
  notes?: string;
}

export type StepKey = keyof Procedimento['steps'];

export const STEP_KEYS: StepKey[] = [
  'aciRup',
  'allegatoTecnico',
  'relazioneTecnica',
  'determina',
  'pubblicazione',
  'offertaOE',
  'pcpCig',
  'fascicoloFVOE',
];

export const STEP_LABELS: Record<StepKey, string> = {
  aciRup: 'ACI RUP',
  allegatoTecnico: 'Allegato Tecnico',
  relazioneTecnica: 'Relazione Tecnica',
  determina: 'Determina',
  pubblicazione: 'Pubblicazione (MEPA/UBAY)',
  offertaOE: 'Offerta presentata OE',
  pcpCig: 'PCP pronta → Richiesta CIG',
  fascicoloFVOE: 'Fascicolo FVOE',
};

export const TIPO_GARA_LABELS: Record<string, string> = {
  affidamento_diretto: 'Affidamento Diretto',
  gara_europea: 'Gara Europea',
  gara_nazionale: 'Gara Nazionale',
  cottimo_fiduciario: 'Cottimo Fiduciario',
  trattativa_diretta: 'Trattativa Diretta',
};

export const PIATTAFORMA_LABELS: Record<string, string> = {
  mepa: 'MEPA',
  ubay: 'UBAY',
  nessuna: 'Nessuna',
};
