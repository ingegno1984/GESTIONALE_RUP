import { Procedimento, STEP_KEYS, STEP_LABELS, TIPO_GARA_LABELS } from '../types';
import { getProgressPercentage } from '../store';
import { format, parseISO } from 'date-fns';
import { it } from 'date-fns/locale';
import { X, CheckCircle2, Clock, AlertTriangle, Edit3 } from 'lucide-react';

interface Props {
  procedimento: Procedimento;
  onClose: () => void;
  onEdit: (id: string) => void;
}

export default function ProcedimentoDetail({ procedimento: proc, onClose, onEdit }: Props) {
  const progress = getProgressPercentage(proc);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-start justify-center p-4 overflow-y-auto z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl my-8">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-t-xl text-white">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold">{proc.nomeAcquisto || 'Senza nome'}</h2>
              <p className="text-white/80 mt-1">Creato il {format(parseISO(proc.createdAt), 'dd MMMM yyyy', { locale: it })}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => onEdit(proc.id)} className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition" title="Modifica">
                <Edit3 className="w-5 h-5" />
              </button>
              <button onClick={onClose} className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition">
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
                className={`h-3 rounded-full transition-all duration-500 ${
                  progress === 100 ? 'bg-green-400' : 'bg-white'
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Info cards */}
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <InfoCard label="RUP" value={proc.nomeRup} icon="👤" />
            <InfoCard label="Operatore Economico" value={proc.operatoreEconomico} icon="🏢" />
            <InfoCard label="Commessa" value={proc.commessa} icon="📁" />
            <InfoCard label="Valore" value={`€${proc.valore?.toLocaleString('it-IT')}`} icon="💰" />
            <InfoCard label="Tipo Gara" value={TIPO_GARA_LABELS[proc.tipoGara]} icon="📋" />
            <InfoCard label="Piattaforma" value={proc.piattaforma ? proc.piattaforma.toUpperCase() : '-'} icon="🌐" />
            <InfoCard label="CIG" value={proc.cig || '-'} icon="🔢" />
            <InfoCard label="Data Pubblicazione" value={proc.dataPubblicazione ? format(parseISO(proc.dataPubblicazione), 'dd/MM/yyyy') : '-'} icon="📅" />
            <InfoCard label="Scadenza Offerta" value={proc.dataScadenzaOfferta ? format(parseISO(proc.dataScadenzaOfferta), 'dd/MM/yyyy') : '-'} icon="⏰" />
          </div>

          {/* Steps timeline */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">📊 Fasi del Procedimento</h3>
            <div className="space-y-3">
              {STEP_KEYS.map((key, index) => {
                const step = proc.steps[key];
                const isOverdue = !step.completed && step.dueDate && new Date(step.dueDate) < new Date(new Date().toDateString());
                const isUpcoming = !step.completed && step.dueDate && !isOverdue && 
                  (new Date(step.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24) <= 7;

                return (
                  <div key={key} className={`flex items-center gap-4 p-3 rounded-lg border ${
                    step.completed ? 'bg-green-50 border-green-200' : 
                    isOverdue ? 'bg-red-50 border-red-200' : 
                    isUpcoming ? 'bg-amber-50 border-amber-200' : 
                    'bg-gray-50 border-gray-200'
                  }`}>
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white border-2 border-gray-300 text-sm font-bold text-gray-500 shrink-0">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        {step.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-green-500" />
                        ) : isOverdue ? (
                          <AlertTriangle className="w-5 h-5 text-red-500" />
                        ) : isUpcoming ? (
                          <Clock className="w-5 h-5 text-amber-500" />
                        ) : (
                          <Clock className="w-5 h-5 text-gray-300" />
                        )}
                        <span className={`font-medium ${step.completed ? 'text-green-700 line-through' : 'text-gray-700'}`}>
                          {STEP_LABELS[key]}
                        </span>
                      </div>
                      {step.completedDate && (
                        <p className="text-xs text-gray-500 ml-7 mt-0.5">
                          Completato il {format(parseISO(step.completedDate), 'dd/MM/yyyy')}
                        </p>
                      )}
                    </div>
                    {step.dueDate && (
                      <div className={`text-sm font-medium ${
                        step.completed ? 'text-green-600' : isOverdue ? 'text-red-600' : 'text-gray-600'
                      }`}>
                        {format(parseISO(step.dueDate), 'dd/MM/yyyy')}
                      </div>
                    )}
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
