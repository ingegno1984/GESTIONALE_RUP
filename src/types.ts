export interface Step {
  name: string;
  completed: boolean;
  completedDate?: string;
  dueDate?: string;
  status?: string;
  link?: string;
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
  dataConsegna?: string;
  cig?: string;
  puntoIstruttore?: string;
  responsabileAffidamento?: string;
  steps: {
    aciRup: Step;
    allegatoTecnico: Step;
    relazioneTecnica: Step;
    determina: Step;
    pubblicazione: Step;
    offertaOE: Step;
    pcpCig: Step;
    propostaAggiudicazione: Step;
    fascicoloFVOE: Step;
  };
  createdAt: string;
  notes?: string;
}

export interface Documento {
  id: string;
  procedimentoId: string;
  stepKey: StepKey;
  nome: string;
  path: string;
  dimensione: number;
  caricatoDa?: string | null;
  createdAt: string;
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
  'propostaAggiudicazione',
  'fascicoloFVOE',
];

export const STEP_LABELS: Record<StepKey, string> = {
  aciRup: 'ACI RUP',
  allegatoTecnico: 'Allegato Tecnico',
  relazioneTecnica: 'Relazione Tecnica',
  determina: 'Determina',
  pubblicazione: 'Pubblicazione (MEPA/UBAY)',
  offertaOE: 'Offerta presentata OE',
  pcpCig: 'Richiesta CIG',
  propostaAggiudicazione: 'Proposta di Aggiudicazione',
  fascicoloFVOE: 'Fascicolo FVOE',
};

export type Tone = 'gray' | 'yellow' | 'blue' | 'green' | 'red';

export interface StatusOption {
  value: string;
  label: string;
  tone: Tone;
  done?: boolean;
  // La fase non e finita ma non blocca piu la chiusura del procedimento.
  closes?: boolean;
}

export interface StepStatusInfo {
  value: string;
  label: string;
  tone: Tone;
  done: boolean;
  closes: boolean;
}

// Solo le fasi con stati intermedi hanno piu opzioni.
// Le altre fasi restano con la semplice spunta completato / da fare.
export const STEP_STATUS_OPTIONS: Partial<Record<StepKey, StatusOption[]>> = {
  allegatoTecnico: [
    { value: 'da_fare', label: 'Da fare', tone: 'gray' },
    { value: 'in_accettazione', label: 'In accettazione', tone: 'yellow' },
    { value: 'accettato', label: 'Accettato', tone: 'blue' },
    { value: 'inviato', label: 'Inviato', tone: 'green', done: true },
  ],
  relazioneTecnica: [
    { value: 'da_fare', label: 'Da fare', tone: 'gray' },
    { value: 'in_accettazione', label: 'In accettazione', tone: 'yellow' },
    { value: 'accettato', label: 'Accettato', tone: 'blue' },
    { value: 'inviato', label: 'Inviato', tone: 'green', done: true },
  ],
  pcpCig: [
    { value: 'da_fare', label: 'Da fare', tone: 'gray' },
    { value: 'in_trasmissione', label: 'In trasmissione', tone: 'yellow' },
    { value: 'trasmesso', label: 'Trasmesso', tone: 'green', done: true },
  ],
  fascicoloFVOE: [
    { value: 'da_fare', label: 'Da fare', tone: 'gray' },
    { value: 'in_trasmissione_parziale', label: 'Trasmissione parziale', tone: 'yellow', closes: true },
    { value: 'trasmissione_totale', label: 'Trasmissione totale', tone: 'green', done: true },
  ],
};

// Valori di stato usati in precedenza, convertiti nei nuovi stati.
const LEGACY_STATUS_VALUES: Partial<Record<StepKey, Record<string, string>>> = {
  fascicoloFVOE: {
    in_attesa: 'in_trasmissione_parziale',
    trasmesso: 'trasmissione_totale',
  },
};

export function getStepStatusInfo(stepKey: StepKey, step: Step): StepStatusInfo {
  const options = STEP_STATUS_OPTIONS[stepKey];
  if (options) {
    const last = options[options.length - 1];
    const savedStatus = step.status
      ? (LEGACY_STATUS_VALUES[stepKey]?.[step.status] ?? step.status)
      : undefined;
    const value = savedStatus && options.some(o => o.value === savedStatus)
      ? savedStatus
      : step.completed ? last.value : options[0].value;
    const option = options.find(o => o.value === value) ?? options[0];
    return {
      value: option.value,
      label: option.label,
      tone: option.tone,
      done: Boolean(option.done),
      closes: Boolean(option.done || option.closes),
    };
  }
  return step.completed
    ? { value: 'completato', label: 'Completato', tone: 'green', done: true, closes: true }
    : { value: 'da_fare', label: 'Da fare', tone: 'gray', done: false, closes: false };
}

export const TONE_BADGE: Record<Tone, string> = {
  gray: 'bg-gray-100 text-gray-600 border-gray-200',
  yellow: 'bg-amber-100 text-amber-800 border-amber-300',
  blue: 'bg-blue-100 text-blue-700 border-blue-200',
  green: 'bg-green-100 text-green-800 border-green-300',
  red: 'bg-red-100 text-red-700 border-red-200',
};

export const TONE_DOT: Record<Tone, string> = {
  gray: 'bg-gray-400',
  yellow: 'bg-amber-500',
  blue: 'bg-blue-500',
  green: 'bg-green-500',
  red: 'bg-red-500',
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


