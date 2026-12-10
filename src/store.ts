import { Procedimento, Step, STEP_KEYS } from './types';
import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEY = 'rup-gestionale-data';

export function loadProcedimenti(): Procedimento[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Error loading data:', e);
  }
  return [];
}

export function saveProcedimenti(procedimenti: Procedimento[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(procedimenti));
  } catch (e) {
    console.error('Error saving data:', e);
  }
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
    cig: '',
    steps: {
      aciRup: createEmptyStep('ACI RUP'),
      allegatoTecnico: createEmptyStep('Allegato Tecnico'),
      relazioneTecnica: createEmptyStep('Relazione Tecnica'),
      determina: createEmptyStep('Determina'),
      pubblicazione: createEmptyStep('Pubblicazione (MEPA/UBAY)'),
      offertaOE: createEmptyStep('Offerta presentata OE'),
      pcpCig: createEmptyStep('PCP pronta → Richiesta CIG'),
      fascicoloFVOE: createEmptyStep('Fascicolo FVOE'),
    },
    createdAt: new Date().toISOString(),
    notes: '',
    ...partial,
  };
}

export function getCompletedStepsCount(proc: Procedimento): number {
  return STEP_KEYS.filter(key => proc.steps[key].completed).length;
}

export function getProgressPercentage(proc: Procedimento): number {
  return Math.round((getCompletedStepsCount(proc) / STEP_KEYS.length) * 100);
}

export function getNextPendingStep(proc: Procedimento): string | null {
  for (const key of STEP_KEYS) {
    if (!proc.steps[key].completed) {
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
    if (!step.completed && step.dueDate) {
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
    if (!step.completed && step.dueDate) {
      const due = new Date(step.dueDate);
      if (due >= today && due <= future) {
        upcoming.push(step.name);
      }
    }
  }
  return upcoming;
}

export function exportToCSV(procedimenti: Procedimento[]): string {
  
  let csv = 'Nome RUP;Nome Acquisto;Operatore Economico;Commessa;Valore;Tipo Gara;Piattaforma;CIG;Progresso %;ACI RUP;Allegato Tecnico;Relazione Tecnica;Determina;Pubblicazione;Offerta OE;PCP/CIG;Fascicolo FVOE\n';
  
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
      getProgressPercentage(p).toString() + '%',
      ...STEP_KEYS.map(k => p.steps[k].completed ? '✓' : '✗'),
    ];
    csv += row.join(';') + '\n';
  });
  
  return csv;
}
