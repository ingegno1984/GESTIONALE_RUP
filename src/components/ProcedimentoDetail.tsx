import { useState, useEffect, useCallback } from 'react';
import {
  Procedimento,
  StepKey,
  STEP_KEYS,
  STEP_LABELS,
  TIPO_GARA_LABELS,
  TONE_BADGE,
  getStepStatusInfo,
  Documento,
} from '../types';
import {
  getProgressPercentage,
  fetchDocumenti,
  uploadDocumento,
  deleteDocumento,
  getDocumentoUrl,
} from '../store';
import { format, parseISO } from 'date-fns';
import { it } from 'date-fns/locale';
import {
  X,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Edit3,
  Paperclip,
  Download,
  Trash2,
  FileText,
  Link2,
  ExternalLink,
} from 'lucide-react';

interface Props {
  procedimento: Procedimento;
  onClose: () => void;
  onEdit: (id: string) => void;
}

function formatBytes(bytes: number): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ProcedimentoDetail({ procedimento: proc, onClose, onEdit }: Props) {
  const progress = getProgressPercentage(proc);

  const [documenti, setDocumenti] = useState<Documento[]>([]);
  const [docsLoading, setDocsLoading] = useState(true);
  const [docsError, setDocsError] = useState<string | null>(null);
  const [busyStep, setBusyStep] = useState<StepKey | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const loadDocs = useCallback(async () => {
    try {
      const list = await fetchDocumenti(proc.id);
      setDocumenti(list);
      setDocsError(null);
    } catch (err) {
      setDocsError(err instanceof Error ? err.message : 'Errore nel caricamento dei documenti.');
    } finally {
      setDocsLoading(false);
    }
  }, [proc.id]);

  useEffect(() => {
    loadDocs();
  }, [loadDocs]);

  const handleUpload = async (stepKey: StepKey, file: File) => {
    setBusyStep(stepKey);
    setDocsError(null);
    try {
      await uploadDocumento(proc.id, stepKey, file);
      await loadDocs();
    } catch (err) {
      setDocsError(err instanceof Error ? err.message : 'Errore nel caricamento del documento.');
    } finally {
      setBusyStep(null);
    }
  };

  const handleDownload = async (doc: Documento) => {
    setDownloadingId(doc.id);
    setDocsError(null);
    try {
      const url = await getDocumentoUrl(doc.path);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setDocsError(err instanceof Error ? err.message : 'Errore nell\'apertura del documento.');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDeleteDoc = async (doc: Documento) => {
    if (!confirm(`Eliminare il documento "${doc.nome}"?`)) return;
    setDocsError(null);
    try {
      await deleteDocumento(doc);
      await loadDocs();
    } catch (err) {
      setDocsError(err instanceof Error ? err.message : 'Errore nell\'eliminazione del documento.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-start justify-center p-4 overflow-y-auto z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl my-8">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-t-xl text-white">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold">{proc.nomeAcquisto || 'Senza nome'}</h2>
              <p className="text-white/80 mt-1">
                Creato il {format(parseISO(proc.createdAt), 'dd MMMM yyyy', { locale: it })}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onEdit(proc.id)}
                className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition"
                title="Modifica"
              >
                <Edit3 className="w-5 h-5" />
              </button>
              <button
                onClick={onClose}
                className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition"
                title="Chiudi"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Progress */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-white/90">Progresso complessivo</span>
              <span className="text-lg font-bold">{progress}%</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-3">
              <div
                className={`h-3 rounded-full transition-all duration-500 ${progress === 100 ? 'bg-green-400' : 'bg-white'}`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Info cards */}
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <InfoCard label="RUP" value={proc.nomeRup} icon="👤" />
            <InfoCard label="Punto Istruttore" value={proc.puntoIstruttore || ''} icon="🧑‍💼" />
            <InfoCard label="Responsabile Affidamento" value={proc.responsabileAffidamento || ''} icon="🧑‍💼" />
            <InfoCard label="Operatore Economico" value={proc.operatoreEconomico} icon="🏢" />
            <InfoCard label="Commessa" value={proc.commessa} icon="📁" />
            <InfoCard label="Valore" value={`€${proc.valore?.toLocaleString('it-IT')}`} icon="💰" />
            <InfoCard label="Tipo Gara" value={TIPO_GARA_LABELS[proc.tipoGara]} icon="📋" />
            <InfoCard label="Piattaforma" value={proc.piattaforma ? proc.piattaforma.toUpperCase() : '-'} icon="🌐" />
            <InfoCard label="CIG" value={proc.cig || '-'} icon="🔢" />
            <InfoCard
              label="Data Pubblicazione"
              value={proc.dataPubblicazione ? format(parseISO(proc.dataPubblicazione), 'dd/MM/yyyy') : '-'}
              icon="📅"
            />
            <InfoCard
              label="Scadenza Offerta"
              value={proc.dataScadenzaOfferta ? format(parseISO(proc.dataScadenzaOfferta), 'dd/MM/yyyy') : '-'}
              icon="⏰"
            />
            <InfoCard
              label="Data Consegna"
              value={proc.dataConsegna ? format(parseISO(proc.dataConsegna), 'dd/MM/yyyy') : '-'}
              icon="🚚"
            />
          </div>

          {/* Steps timeline */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">📊 Fasi del Procedimento e Documenti</h3>

            {docsError && (
              <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                {docsError}
              </div>
            )}

            <div className="space-y-3">
              {STEP_KEYS.map((key, index) => {
                const step = proc.steps[key];
                const info = getStepStatusInfo(key, step);
                const isOverdue =
                  !info.done &&
                  Boolean(step.dueDate) &&
                  new Date(step.dueDate as string) < new Date(new Date().toDateString());
                const isUpcoming =
                  !info.done &&
                  Boolean(step.dueDate) &&
                  !isOverdue &&
                  (new Date(step.dueDate as string).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24) <= 7;

                const stepDocs = documenti.filter(d => d.stepKey === key);
                const stepLink = step.link && /^https?:\/\//i.test(step.link.trim()) ? step.link.trim() : null;

                const cardClass = info.done
                  ? 'bg-green-50 border-green-200'
                  : isOverdue
                  ? 'bg-red-50 border-red-200'
                  : isUpcoming || info.tone === 'yellow'
                  ? 'bg-amber-50 border-amber-200'
                  : info.tone === 'blue'
                  ? 'bg-blue-50 border-blue-200'
                  : 'bg-gray-50 border-gray-200';

                return (
                  <div key={key} className={`rounded-lg border p-3 ${cardClass}`}>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white border-2 border-gray-300 text-sm font-bold text-gray-500 shrink-0">
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          {info.done ? (
                            <CheckCircle2 className="w-5 h-5 text-green-500" />
                          ) : isOverdue ? (
                            <AlertTriangle className="w-5 h-5 text-red-500" />
                          ) : isUpcoming || info.tone === 'yellow' || info.tone === 'blue' ? (
                            <Clock className={`w-5 h-5 ${info.tone === 'yellow' || isUpcoming ? 'text-amber-500' : 'text-blue-500'}`} />
                          ) : (
                            <Clock className="w-5 h-5 text-gray-300" />
                          )}
                          <span className={`font-medium ${info.done ? 'text-green-700 line-through' : 'text-gray-700'}`}>
                            {STEP_LABELS[key]}
                          </span>
                          <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${TONE_BADGE[info.tone]}`}>
                            {info.label}
                          </span>
                        </div>
                        {step.completedDate && (
                          <p className="text-xs text-gray-500 ml-7 mt-0.5">
                            Completato il {format(parseISO(step.completedDate), 'dd/MM/yyyy')}
                          </p>
                        )}
                      </div>
                      {step.dueDate && (
                        <div
                          className={`text-sm font-medium shrink-0 ${
                            info.done ? 'text-green-600' : isOverdue ? 'text-red-600' : 'text-gray-600'
                          }`}
                        >
                          {format(parseISO(step.dueDate), 'dd/MM/yyyy')}
                        </div>
                      )}
                    </div>

                    {/* Documenti della fase */}
                    <div className="mt-3 pt-2 border-t border-black/5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-gray-500">
                          Documenti{stepDocs.length > 0 ? ` (${stepDocs.length})` : ''}
                        </span>
                        <label
                          className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg transition cursor-pointer ${
                            busyStep === key
                              ? 'bg-gray-100 text-gray-400 cursor-wait'
                              : 'bg-white border border-blue-200 text-blue-700 hover:bg-blue-50'
                          }`}
                        >
                          <Paperclip className="w-3 h-3" />
                          {busyStep === key ? 'Caricamento...' : 'Carica documento'}
                          <input
                            type="file"
                            className="hidden"
                            disabled={busyStep === key}
                            onChange={e => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (file) handleUpload(key, file);
                            }}
                          />
                        </label>
                      </div>

                      {stepLink && (
                        <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-md px-2 py-1 text-xs">
                          <Link2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <span className="font-medium text-blue-700 shrink-0">OneDrive</span>
                          <a
                            href={stepLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 truncate text-blue-700 hover:underline"
                            title={stepLink}
                          >
                            {stepLink}
                          </a>
                          <a
                            href={stepLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 text-blue-600 hover:bg-blue-100 rounded shrink-0"
                            title="Apri su OneDrive"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      )}

                      {!docsLoading && stepDocs.length === 0 && (
                        <p className="text-xs text-gray-400">Nessun documento caricato.</p>
                      )}

                      {stepDocs.map(doc => (
                        <div
                          key={doc.id}
                          className="flex items-center gap-2 bg-white/80 rounded-md px-2 py-1 text-xs border border-gray-200"
                        >
                          <FileText className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span className="flex-1 truncate text-gray-700" title={doc.nome}>
                            {doc.nome}
                          </span>
                          <span className="text-gray-400 shrink-0 hidden sm:inline">
                            {formatBytes(doc.dimensione)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDownload(doc)}
                            disabled={downloadingId === doc.id}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded disabled:text-blue-300"
                            title="Apri / Scarica"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteDoc(doc)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                            title="Elimina"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          {proc.notes && (
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">📝 Note</h3>
              <p className="text-gray-600 bg-gray-50 p-4 rounded-lg whitespace-pre-wrap">{proc.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoCard({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-lg">{icon}</span>
        <span className="text-xs font-medium text-gray-500 uppercase">{label}</span>
      </div>
      <p className="text-sm font-semibold text-gray-800 truncate">{value || '-'}</p>
    </div>
  );
}
