import {
  Procedimento,
  Step,
  StepKey,
  STEP_KEYS,
  STEP_LABELS,
  STEP_STATUS_OPTIONS,
  Documento,
  getStepStatusInfo,
} from './types';
import { v4 as uuidv4 } from 'uuid';
import { requireSupabase } from './lib/supabase';

const PROCEDIMENTI_TABLE = 'procedimenti';
const DOCUMENTI_TABLE = 'documenti';
const DOCUMENTI_BUCKET = 'documenti';

export function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

export function createEmptyStep(name: string): Step {
  return {
    name,
    completed: false,
    completedDate: undefined,
    dueDate: undefined,
  };
}

export function createNewProcedimento(partial?: Partial<Procedimento>): Procedimento {
  return {
    id: uuidv4(),
    nomeRup: '',
    nomeAcquisto: '',
    operatoreEconomico: '',
    commessa: '',
    valore: 0,
    tipoGara: 'affidamento_diretto',
    piattaforma: '',
    dataScadenzaOfferta: '',
    dataPubblicazione: '',
    dataConsegna: '',
    cig: '',
    puntoIstruttore: '',
    responsabileAffidamento: '',
    steps: {
      aciRup: createEmptyStep('ACI RUP'),
      allegatoTecnico: createEmptyStep('Allegato Tecnico'),
      relazioneTecnica: createEmptyStep('Relazione Tecnica'),
      determina: createEmptyStep('Determina'),
      pubblicazione: createEmptyStep('Pubblicazione (MEPA/UBAY)'),
      offertaOE: createEmptyStep('Offerta presentata OE'),
      pcpCig: createEmptyStep('Richiesta CIG'),
      propostaAggiudicazione: createEmptyStep('Proposta di Aggiudicazione'),
      fascicoloFVOE: createEmptyStep('Fascicolo FVOE'),
    },
    createdAt: new Date().toISOString(),
    notes: '',
    ...partial,
  };
}

// Completa i dati salvati in precedenza (senza nuovi campi o fasi) con i valori di default.
export function normalizeProcedimento(raw: Partial<Procedimento>): Procedimento {
  const base = createNewProcedimento();
  const steps = { ...base.steps };
  STEP_KEYS.forEach(key => {
    const saved = raw.steps?.[key];
    if (saved) {
      steps[key] = { ...base.steps[key], ...saved, name: base.steps[key].name };
    }
  });
  return { ...base, ...raw, steps };
}

// Applica lo stato scelto a una fase con stati intermedi e allinea la spunta completato.
export function applyStepStatus(step: Step, stepKey: StepKey, status: string): Step {
  const options = STEP_STATUS_OPTIONS[stepKey] || [];
  const option = options.find(o => o.value === status);
  const done = option ? Boolean(option.done) : status === 'completato';
  return {
    ...step,
    status,
    completed: done,
    completedDate: done ? step.completedDate || todayISO() : undefined,
  };
}

// ---------- Database ----------

export async function fetchProcedimenti(): Promise<Procedimento[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from(PROCEDIMENTI_TABLE)
    .select('id, data')
    .order('updated_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data || []).map(row => normalizeProcedimento(row.data as Partial<Procedimento>));
}

export async function upsertProcedimento(proc: Procedimento): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from(PROCEDIMENTI_TABLE)
    .upsert({ id: proc.id, data: proc, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}

export async function deleteProcedimento(id: string): Promise<void> {
  const client = requireSupabase();
  const { data: docs } = await client.from(DOCUMENTI_TABLE).select('path').eq('procedimento_id', id);
  if (docs && docs.length > 0) {
    await client.storage.from(DOCUMENTI_BUCKET).remove(docs.map(d => d.path as string));
  }
  const { error } = await client.from(PROCEDIMENTI_TABLE).delete().eq('id', id);
  if (error) throw new Error(error.message);
}

interface DocumentoRow {
  id: string;
  procedimento_id: string;
  step_key: string;
  nome: string;
  path: string;
  dimensione: number | null;
  caricato_da: string | null;
  created_at: string;
}

function mapDocumento(row: DocumentoRow): Documento {
  return {
    id: row.id,
    procedimentoId: row.procedimento_id,
    stepKey: row.step_key as StepKey,
    nome: row.nome,
    path: row.path,
    dimensione: row.dimensione ?? 0,
    caricatoDa: row.caricato_da,
    createdAt: row.created_at,
  };
}

export async function fetchDocumenti(procedimentoId: string): Promise<Documento[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from(DOCUMENTI_TABLE)
    .select('*')
    .eq('procedimento_id', procedimentoId)
    .order('created_at', { ascending: true });
  if (error) throw new Error(error.message);
  return ((data || []) as DocumentoRow[]).map(mapDocumento);
}

export async function uploadDocumento(procedimentoId: string, stepKey: StepKey, file: File): Promise<void> {
  const client = requireSupabase();
  const safeName = file.name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '_');
  const path = `${procedimentoId}/${stepKey}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await client.storage
    .from(DOCUMENTI_BUCKET)
    .upload(path, file, { contentType: file.type || undefined, upsert: false });
  if (uploadError) throw new Error(uploadError.message);

  const { data: userData } = await client.auth.getUser();
  const { error } = await client.from(DOCUMENTI_TABLE).insert({
    procedimento_id: procedimentoId,
    step_key: stepKey,
    nome: file.name,
    path,
    dimensione: file.size,
    caricato_da: userData.user?.email ?? null,
  });
  if (error) {
    await client.storage.from(DOCUMENTI_BUCKET).remove([path]);
    throw new Error(error.message);
  }
}

export async function deleteDocumento(doc: Documento): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from(DOCUMENTI_TABLE).delete().eq('id', doc.id);
  if (error) throw new Error(error.message);
  await client.storage.from(DOCUMENTI_BUCKET).remove([doc.path]);
}

export async function getDocumentoUrl(path: string): Promise<string> {
  const client = requireSupabase();
  const { data, error } = await client.storage.from(DOCUMENTI_BUCKET).createSignedUrl(path, 120);
  if (error || !data) throw new Error(error?.message || 'Impossibile aprire il documento');
  return data.signedUrl;
}

// ---------- Calcoli ----------

export function getCompletedStepsCount(proc: Procedimento): number {
  return STEP_KEYS.filter(key => getStepStatusInfo(key, proc.steps[key]).closes).length;
}

// Vero se il Fascicolo FVOE e in trasmissione parziale.
export function hasPartialFVOE(proc: Procedimento): boolean {
  const info = getStepStatusInfo('fascicoloFVOE', proc.steps.fascicoloFVOE);
  return info.value === 'in_trasmissione_parziale';
}

export function getProgressPercentage(proc: Procedimento): number {
  return Math.round((getCompletedStepsCount(proc) / STEP_KEYS.length) * 100);
}

export function getNextPendingStep(proc: Procedimento): string | null {
  for (const key of STEP_KEYS) {
    if (!getStepStatusInfo(key, proc.steps[key]).closes) {
      return proc.steps[key].name;
    }
  }
  return null;
}

export function getOverdueSteps(proc: Procedimento): string[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const overdue: string[] = [];

  for (const key of STEP_KEYS) {
    const step = proc.steps[key];
    if (!getStepStatusInfo(key, step).done && step.dueDate) {
      const due = new Date(step.dueDate);
      if (due < today) {
        overdue.push(step.name);
      }
    }
  }
  return overdue;
}

export function getUpcomingDeadlines(proc: Procedimento, days: number = 7): string[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const future = new Date(today);
  future.setDate(future.getDate() + days);
  const upcoming: string[] = [];

  for (const key of STEP_KEYS) {
    const step = proc.steps[key];
    if (!getStepStatusInfo(key, step).done && step.dueDate) {
      const due = new Date(step.dueDate);
      if (due >= today && due <= future) {
        upcoming.push(step.name);
      }
    }
  }
  return upcoming;
}

export function exportToCSV(procedimenti: Procedimento[]): string {
  let csv =
    'Nome RUP;Nome Acquisto;Operatore Economico;Commessa;Valore;Tipo Gara;Piattaforma;CIG;Punto Istruttore;Responsabile Affidamento;Data Pubblicazione;Data Scadenza Offerta;Data Consegna;Progresso %;ACI RUP;Allegato Tecnico;Relazione Tecnica;Determina;Pubblicazione;Offerta OE;Richiesta CIG;Proposta di Aggiudicazione;Fascicolo FVOE\n';

  procedimenti.forEach(p => {
    const row = [
      p.nomeRup,
      p.nomeAcquisto,
      p.operatoreEconomico,
      p.commessa,
      p.valore.toString(),
      p.tipoGara,
      p.piattaforma,
      p.cig || '',
      p.puntoIstruttore || '',
      p.responsabileAffidamento || '',
      p.dataPubblicazione || '',
      p.dataScadenzaOfferta || '',
      p.dataConsegna || '',
      getProgressPercentage(p).toString() + '%',
      ...STEP_KEYS.map(k => getStepStatusInfo(k, p.steps[k]).label),
    ];
    csv += row.join(';') + '\n';
  });

  return csv;
}
