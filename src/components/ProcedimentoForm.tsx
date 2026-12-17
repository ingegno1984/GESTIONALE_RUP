import { useMemo, useState, useEffect } from 'react';
import {
  Procedimento,
  StepKey,
  STEP_KEYS,
  STEP_LABELS,
  STEP_STATUS_OPTIONS,
  TIPO_GARA_LABELS,
  PIATTAFORMA_LABELS,
  TONE_BADGE,
  getStepStatusInfo,
} from '../types';
import { createNewProcedimento, applyStepStatus } from '../store';
import { format, parseISO } from 'date-fns';
import { X, Save, Calendar, Link2, ExternalLink } from 'lucide-react';

interface Props {
  procedimento?: Procedimento | null;
  procedimenti?: Procedimento[];
  onSave: (proc: Procedimento) => Promise<void>;
  onCancel: () => void;
}

const formatDate = (value?: string) => (value ? format(parseISO(value), 'dd/MM/yyyy') : '');

// Valori gia usati nei procedimenti, senza duplicati, ordinati in italiano.
const uniqueValues = (values: (string | undefined)[]) => {
  const map = new Map<string, string>();
  values.forEach(v => {
    const trimmed = (v || '').trim();
    if (trimmed && !map.has(trimmed.toLowerCase())) map.set(trimmed.toLowerCase(), trimmed);
  });
  return Array.from(map.values()).sort((a, b) => a.localeCompare(b, 'it'));
};

export default function ProcedimentoForm({ procedimento, procedimenti = [], onSave, onCancel }: Props) {
  const [form, setForm] = useState<Procedimento>(procedimento || createNewProcedimento());
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const suggestions = useMemo(() => ({
    nomeRup: uniqueValues(procedimenti.map(p => p.nomeRup)),
    puntoIstruttore: uniqueValues(procedimenti.map(p => p.puntoIstruttore)),
    responsabileAffidamento: uniqueValues(procedimenti.map(p => p.responsabileAffidamento)),
    commessa: uniqueValues(procedimenti.map(p => p.commessa)),
  }), [procedimenti]);

  useEffect(() => {
    if (procedimento) {
      setForm(procedimento);
    }
  }, [procedimento]);

  const updateField = (field: keyof Procedimento, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const updateStep = (stepKey: StepKey, field: string, value: any) => {
    setForm(prev => ({
      ...prev,
      steps: {
        ...prev.steps,
        [stepKey]: {
          ...prev.steps[stepKey],
          [field]: value,
        },
      },
    }));
  };

  const toggleStepComplete = (stepKey: StepKey) => {
    setForm(prev => ({
      ...prev,
      steps: {
        ...prev.steps,
        [stepKey]: {
          ...prev.steps[stepKey],
          completed: !prev.steps[stepKey].completed,
          completedDate: !prev.steps[stepKey].completed ? new Date().toISOString().split('T')[0] : undefined,
          status: undefined,
        },
      },
    }));
  };

  const updateStepStatus = (stepKey: StepKey, status: string) => {
    setForm(prev => ({
      ...prev,
      steps: {
        ...prev.steps,
        [stepKey]: applyStepStatus(prev.steps[stepKey], stepKey, status),
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    try {
      await onSave(form);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Errore nel salvataggio del procedimento.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-start justify-center p-4 overflow-y-auto z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl my-8">
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-blue-600 to-blue-700 rounded-t-xl">
          <h2 className="text-xl font-bold text-white">
            {procedimento ? '✏️ Modifica Procedimento' : '➕ Nuovo Procedimento'}
          </h2>
          <button onClick={onCancel} className="text-white/80 hover:text-white transition">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Info generali */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">📋 Informazioni Generali</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome RUP *</label>
                <input
                  type="text"
                  list="suggerimenti-nome-rup"
                  value={form.nomeRup}
                  onChange={e => updateField('nomeRup', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Es. Ing. Mario Rossi"
                  required
                />
                <datalist id="suggerimenti-nome-rup">
                  {suggestions.nomeRup.map(v => <option key={v} value={v} />)}
                </datalist>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome Acquisto *</label>
                <input
                  type="text"
                  value={form.nomeAcquisto}
                  onChange={e => updateField('nomeAcquisto', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Es. Acquisto server per datacenter"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Punto Istruttore</label>
                <input
                  type="text"
                  list="suggerimenti-punto-istruttore"
                  value={form.puntoIstruttore || ''}
                  onChange={e => updateField('puntoIstruttore', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Es. Dott.ssa Anna Bianchi"
                />
                <datalist id="suggerimenti-punto-istruttore">
                  {suggestions.puntoIstruttore.map(v => <option key={v} value={v} />)}
                </datalist>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Responsabile Affidamento</label>
                <input
                  type="text"
                  list="suggerimenti-responsabile-affidamento"
                  value={form.responsabileAffidamento || ''}
                  onChange={e => updateField('responsabileAffidamento', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Es. Ing. Luca Verdi"
                />
                <datalist id="suggerimenti-responsabile-affidamento">
                  {suggestions.responsabileAffidamento.map(v => <option key={v} value={v} />)}
                </datalist>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Operatore Economico</label>
                <input
                  type="text"
                  value={form.operatoreEconomico}
                  onChange={e => updateField('operatoreEconomico', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Es. Azienda S.r.l."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Commessa</label>
                <input
                  type="text"
                  list="suggerimenti-commessa"
                  value={form.commessa}
                  onChange={e => updateField('commessa', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Es. Commessa 2024-001"
                />
                <datalist id="suggerimenti-commessa">
                  {suggestions.commessa.map(v => <option key={v} value={v} />)}
                </datalist>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Valore (€)</label>
                <input
                  type="number"
                  value={form.valore || ''}
                  onChange={e => updateField('valore', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Es. 50000"
                  min="0"
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo Gara</label>
                <select
                  value={form.tipoGara}
                  onChange={e => updateField('tipoGara', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {Object.entries(TIPO_GARA_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Piattaforma</label>
                <select
                  value={form.piattaforma}
                  onChange={e => updateField('piattaforma', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">-- Seleziona --</option>
                  {Object.entries(PIATTAFORMA_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">CIG</label>
                <input
                  type="text"
                  value={form.cig || ''}
                  onChange={e => updateField('cig', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Es. B8F3A2..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data Pubblicazione</label>
                <input
                  type="date"
                  value={form.dataPubblicazione || ''}
                  onChange={e => updateField('dataPubblicazione', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data Scadenza Offerta</label>
                <input
                  type="date"
                  value={form.dataScadenzaOfferta || ''}
                  onChange={e => updateField('dataScadenzaOfferta', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data Consegna</label>
                <input
                  type="date"
                  value={form.dataConsegna || ''}
                  onChange={e => updateField('dataConsegna', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Steps / Fasi */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">📊 Fasi del Procedimento</h3>

            <div className="space-y-3">
              {STEP_KEYS.map((key, index) => {
                const step = form.steps[key];
                const statusOptions = STEP_STATUS_OPTIONS[key];
                const statusInfo = getStepStatusInfo(key, step);

                return (
                  <div key={key} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs font-bold text-gray-400 w-5">{index + 1}.</span>

                      {statusOptions ? (
                        <>
                          <div className="flex-1 min-w-[180px]">
                            <span className="text-sm font-medium text-gray-700">{STEP_LABELS[key]}</span>
                            {step.completedDate && (
                              <span className="ml-2 text-xs text-gray-500">
                                ({formatDate(step.completedDate)})
                              </span>
                            )}
                          </div>
                          <select
                            value={statusInfo.value}
                            onChange={e => updateStepStatus(key, e.target.value)}
                            className={`px-2 py-1 text-sm border rounded-lg font-medium focus:ring-2 focus:ring-blue-500 ${TONE_BADGE[statusInfo.tone]}`}
                            title="Stato della fase"
                          >
                            {statusOptions.map(option => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => toggleStepComplete(key)}
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition shrink-0 ${
                              step.completed
                                ? 'bg-green-500 border-green-500 text-white'
                                : 'border-gray-300 hover:border-green-400'
                            }`}
                            title={step.completed ? 'Segna come da fare' : 'Segna come completato'}
                          >
                            {step.completed && '✓'}
                          </button>
                          <div className="flex-1 min-w-[180px]">
                            <span className={`text-sm font-medium ${step.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                              {STEP_LABELS[key]}
                            </span>
                            {step.completed && step.completedDate && (
                              <div className="text-xs text-gray-500">Completato il {formatDate(step.completedDate)}</div>
                            )}
                          </div>
                        </>
                      )}

                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <input
                          type="date"
                          value={step.dueDate || ''}
                          onChange={e => updateStep(key, 'dueDate', e.target.value)}
                          className="px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          title="Data scadenza"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2 pl-0 sm:pl-8">
                      <Link2 className="w-4 h-4 text-gray-400 shrink-0" />
                      <input
                        type="url"
                        value={step.link || ''}
                        onChange={e => updateStep(key, 'link', e.target.value)}
                        className="flex-1 min-w-0 px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Link OneDrive (incolla qui il link di condivisione del file)"
                        title="Link OneDrive per i documenti di questa fase"
                      />
                      {/^https?:\/\//i.test((step.link || '').trim()) && (
                        <a
                          href={step.link?.trim()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1 text-blue-600 hover:bg-blue-50 rounded shrink-0"
                          title="Apri il link"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-gray-500">
              I documenti si caricano dalla scheda di dettaglio del procedimento, sotto ogni singola fase.
              In alternativa puoi incollare qui il link di condivisione di OneDrive per ogni fase.
            </p>
          </div>

          {/* Note */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">📝 Note</label>
            <textarea
              value={form.notes || ''}
              onChange={e => updateField('notes', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows={3}
              placeholder="Note aggiuntive..."
            />
          </div>

          {saveError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {saveError}
            </div>
          )}

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2.5 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition"
            >
              Annulla
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-medium transition flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Salvataggio...' : 'Salva'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
