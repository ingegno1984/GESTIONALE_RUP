import { Procedimento, STEP_KEYS } from '../types';
import { getProgressPercentage, getOverdueSteps, getUpcomingDeadlines, hasPartialFVOE } from '../store';
import { BarChart3, AlertTriangle, Clock, CheckCircle2, TrendingUp, Hourglass } from 'lucide-react';

interface Props {
  procedimenti: Procedimento[];
}

export default function Dashboard({ procedimenti }: Props) {
  const total = procedimenti.length;
  const completed = procedimenti.filter(p => getProgressPercentage(p) === 100).length;
  const inProgress = procedimenti.filter(p => {
    const prog = getProgressPercentage(p);
    return prog > 0 && prog < 100;
  }).length;
  const withOverdue = procedimenti.filter(p => getOverdueSteps(p).length > 0).length;
  const withUpcoming = procedimenti.filter(p => getUpcomingDeadlines(p).length > 0).length;
  const withPartialFVOE = procedimenti.filter(p => hasPartialFVOE(p)).length;
  
  const avgProgress = total > 0 
    ? Math.round(procedimenti.reduce((sum, p) => sum + getProgressPercentage(p), 0) / total)
    : 0;

  const totalValue = procedimenti.reduce((sum, p) => sum + (p.valore || 0), 0);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
      <StatCard 
        icon={<BarChart3 className="w-6 h-6" />}
        label="Totale"
        value={total.toString()}
        color="blue"
      />
      <StatCard 
        icon={<TrendingUp className="w-6 h-6" />}
        label="In corso"
        value={inProgress.toString()}
        color="indigo"
      />
      <StatCard 
        icon={<CheckCircle2 className="w-6 h-6" />}
        label="Completati"
        value={completed.toString()}
        color="green"
      />
      <StatCard 
        icon={<AlertTriangle className="w-6 h-6" />}
        label="Scaduti"
        value={withOverdue.toString()}
        color="red"
      />
      <StatCard 
        icon={<Clock className="w-6 h-6" />}
        label="In scadenza"
        value={withUpcoming.toString()}
        color="amber"
      />
      <StatCard 
        icon={<BarChart3 className="w-6 h-6" />}
        label="Progresso medio"
        value={`${avgProgress}%`}
        color="purple"
        subtitle={`€${totalValue.toLocaleString('it-IT')}`}
      />
      <StatCard 
        icon={<Hourglass className="w-6 h-6" />}
        label="FVOE parziali"
        value={withPartialFVOE.toString()}
        color="amber"
        subtitle={withPartialFVOE > 0 ? 'Da completare' : undefined}
      />
    </div>
  );
}

function StatCard({ icon, label, value, color, subtitle }: { 
  icon: React.ReactNode; 
  label: string; 
  value: string; 
  color: string;
  subtitle?: string;
}) {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    green: 'bg-green-50 text-green-600 border-green-100',
    red: 'bg-red-50 text-red-600 border-red-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    purple: 'bg-purple-50 text-purple-600 border-purple-100',
  };

  return (
    <div className={`rounded-xl border p-4 ${colorClasses[color]}`}>
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-xs font-medium opacity-80">{label}</span>
      </div>
      <div className="text-2xl font-bold">{value}</div>
      {subtitle && <div className="text-xs opacity-70 mt-1">{subtitle}</div>}
    </div>
  );
}
