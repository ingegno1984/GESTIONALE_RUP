import { Procedimento, StepKey, STEP_KEYS, STEP_LABELS, TIPO_GARA_LABELS } from '../types';
import { getProgressPercentage, getNextPendingStep, getOverdueSteps, getUpcomingDeadlines } from '../store';
import { format, differenceInDays, parseISO } from 'date-fns';
import { it } from 'date-fns/locale';
import { CheckCircle2, Clock, AlertTriangle, ChevronRight, Trash2, Edit3, Eye } from 'lucide-react';

interface GanttChartProps {
  procedimenti: Procedimento[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onView: (id: string) => void;
}

export default function GanttChart({ procedimenti, onEdit, onDelete, onView }: GanttChartProps) {
  if (procedimenti.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-6xl mb-4">📋</div>
        <h3 className="text-xl font-semibold text-gray-600 mb-2">Nessun procedimento attivo</h3>
        <p className="text-gray-500">Crea un nuovo procedimento per iniziare a tracciare il flusso</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {procedimenti.map(proc => (
        <ProcedimentoCard 
          key={proc.id} 
          proc={proc} 
          onEdit={onEdit} 
          onDelete={onDelete}
          onView={onView}
        />
      ))}
    </div>
  );
}

function ProcedimentoCard({ proc, onEdit, onDelete, onView }: { 
  proc: Procedimento; 
  onEdit: (id: string) => void; 
  onDelete: (id: string) => void;
  onView: (id: string) => void;
}) {
  const progress = getProgressPercentage(proc);
  const nextStep = getNextPendingStep(proc);
  const overdue = getOverdueSteps(proc);
  const upcoming = getUpcomingDeadlines(proc);
  
  const getAlertLevel = () => {
    if (overdue.length > 0) return 'danger';
    if (upcoming.length > 0) return 'warning';
    if (progress === 100) return 'success';
    return 'normal';
  };

  const alertLevel = getAlertLevel();
  
  const borderColors = {
    danger: 'border-l-red-500',
    warning: 'border-l-amber-500',
    success: 'border-l-green-500',
    normal: 'border-l-blue-500',
  };

  const bgColors = {
    danger: 'bg-red-50',
    warning: 'bg-amber-50',
    success: 'bg-green-50',
    normal: 'bg-white',
  };

  return (
    <div className={`border border-gray-200 border-l-4 ${borderColors[alertLevel]} rounded-lg shadow-sm overflow-hidden`}>
      {/* Header */}
      <div className={`${bgColors[alertLevel]} p-4`}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-lg font-bold text-gray-800">{proc.nomeAcquisto || 'Senza nome'}</h3>
              {alertLevel === 'danger' && <AlertTriangle className="w-5 h-5 text-red-500 animate-pulse" />}
              {alertLevel === 'warning' && <Clock className="w-5 h-5 text-amber-500" />}
              {alertLevel === 'success' && <CheckCircle2 className="w-5 h-5 text-green-500" />}
            </div>
            <div className="flex flex-wrap gap-3 text-sm text-gray-600">
              <span>👤 {proc.nomeRup || 'N/A'}</span>
              <span>🏢 {proc.operatoreEconomico || 'N/A'}</span>
              <span>📁 {proc.commessa || 'N/A'}</span>
              <span>💰 €{proc.valore?.toLocaleString('it-IT') || '0'}</span>
              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                {TIPO_GARA_LABELS[proc.tipoGara] || proc.tipoGara}
              </span>
              {proc.piattaforma && proc.piattaforma !== 'nessuna' && (
                <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                  {proc.piattaforma.toUpperCase()}
                </span>
              )}
              {proc.cig && (
                <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                  CIG: {proc.cig}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 ml-4">
            <button onClick={() => onView(proc.id)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Dettagli">
              <Eye className="w-4 h-4" />
            </button>
            <button onClick={() => onEdit(proc.id)} className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition" title="Modifica">
              <Edit3 className="w-4 h-4" />
            </button>
            <button onClick={() => onDelete(proc.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition" title="Elimina">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-gray-600">
              {nextStep ? `Prossimo: ${nextStep}` : 'Completato ✓'}
            </span>
            <span className="text-xs font-bold text-gray-700">{progress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div 
              className={`h-2.5 rounded-full transition-all duration-500 ${
                progress === 100 ? 'bg-green-500' : progress > 50 ? 'bg-blue-500' : 'bg-amber-500'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Alerts */}
        {overdue.length > 0 && (
          <div className="mt-2 p-2 bg-red-100 rounded text-sm text-red-800">
            ⚠️ <strong>Scaduti:</strong> {overdue.join(', ')}
          </div>
        )}
        {upcoming.length > 0 && (
          <div className="mt-2 p-2 bg-amber-100 rounded text-sm text-amber-800">
            ⏰ <strong>In scadenza:</strong> {upcoming.join(', ')}
          </div>
        )}
      </div>

      {/* Gantt Steps */}
      <div className="p-4 bg-white">
        <div className="flex items-center gap-1 overflow-x-auto pb-2">
          {STEP_KEYS.map((key, index) => (
            <StepNode key={key} stepKey={key} step={proc.steps[key]} isLast={index === STEP_KEYS.length - 1} />
          ))}
        </div>
      </div>
    </div>
  );
}

function StepNode({ stepKey, step, isLast }: { stepKey: StepKey; step: any; isLast: boolean }) {
  const isOverdue = !step.completed && step.dueDate && new Date(step.dueDate) < new Date(new Date().toDateString());
  const isUpcoming = !step.completed && step.dueDate && !isOverdue && differenceInDays(parseISO(step.dueDate), new Date()) <= 7;

  let bgColor = 'bg-gray-100 border-gray-300';
  let textColor = 'text-gray-600';
  
  if (step.completed) {
    bgColor = 'bg-green-100 border-green-400';
    textColor = 'text-green-800';
  } else if (isOverdue) {
    bgColor = 'bg-red-100 border-red-400';
    textColor = 'text-red-800';
  } else if (isUpcoming) {
    bgColor = 'bg-amber-100 border-amber-400';
    textColor = 'text-amber-800';
  }

  return (
    <div className="flex items-center shrink-0">
      <div className={`px-3 py-2 rounded-lg border ${bgColor} min-w-[120px] text-center`}>
        <div className={`text-xs font-semibold ${textColor}`}>
          {step.completed && <CheckCircle2 className="w-3 h-3 inline mr-1" />}
          {STEP_LABELS[stepKey]}
        </div>
        {step.dueDate && (
          <div className={`text-xs mt-0.5 ${textColor} opacity-75`}>
            {format(parseISO(step.dueDate), 'dd/MM/yy', { locale: it })}
          </div>
        )}
      </div>
      {!isLast && (
        <ChevronRight className={`w-4 h-4 mx-1 shrink-0 ${step.completed ? 'text-green-400' : 'text-gray-300'}`} />
      )}
    </div>
  );
}
