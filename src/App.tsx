import { useState, useEffect, useMemo } from 'react';
import { Procedimento } from './types';
import { loadProcedimenti, saveProcedimenti, exportToCSV } from './store';
import GanttChart from './components/GanttChart';
import ProcedimentoForm from './components/ProcedimentoForm';
import ProcedimentoDetail from './components/ProcedimentoDetail';
import Dashboard from './components/Dashboard';
import { Plus, Download, Search, Filter, LayoutGrid, List, FileText } from 'lucide-react';

type ViewMode = 'gantt' | 'list';
type FilterStatus = 'all' | 'active' | 'overdue' | 'completed';

function App() {
  const [procedimenti, setProcedimenti] = useState<Procedimento[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingProc, setEditingProc] = useState<Procedimento | null>(null);
  const [viewingProc, setViewingProc] = useState<Procedimento | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('gantt');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [filterRup, setFilterRup] = useState('');

  useEffect(() => {
    setProcedimenti(loadProcedimenti());
  }, []);

  useEffect(() => {
    saveProcedimenti(procedimenti);
  }, [procedimenti]);

  const handleSave = (proc: Procedimento) => {
    setProcedimenti(prev => {
      const existing = prev.findIndex(p => p.id === proc.id);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = proc;
        return updated;
      }
      return [...prev, proc];
    });
    setShowForm(false);
    setEditingProc(null);
  };

  const handleEdit = (id: string) => {
    const proc = procedimenti.find(p => p.id === id);
    if (proc) {
      setEditingProc(proc);
      setViewingProc(null);
      setShowForm(true);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('Sei sicuro di voler eliminare questo procedimento?')) {
      setProcedimenti(prev => prev.filter(p => p.id !== id));
    }
  };

  const handleExport = () => {
    const csv = exportToCSV(procedimenti);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `procedimenti_rup_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  // Get unique RUPs for filter
  const uniqueRups = useMemo(() => {
    const rups = new Set(procedimenti.map(p => p.nomeRup).filter(Boolean));
    return Array.from(rups).sort();
  }, [procedimenti]);

  // Filtered procedimenti
  const filteredProcedimenti = useMemo(() => {
    let filtered = procedimenti;

    // Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(p => 
        p.nomeAcquisto.toLowerCase().includes(q) ||
        p.nomeRup.toLowerCase().includes(q) ||
        p.operatoreEconomico.toLowerCase().includes(q) ||
        p.commessa.toLowerCase().includes(q) ||
        (p.cig && p.cig.toLowerCase().includes(q))
      );
    }

    // RUP filter
    if (filterRup) {
      filtered = filtered.filter(p => p.nomeRup === filterRup);
    }

    // Status filter
    if (filterStatus === 'active') {
      filtered = filtered.filter(p => {
        const prog = (p.steps.aciRup.completed ? 1 : 0) + (p.steps.allegatoTecnico.completed ? 1 : 0) + 
          (p.steps.relazioneTecnica.completed ? 1 : 0) + (p.steps.determina.completed ? 1 : 0) +
          (p.steps.pubblicazione.completed ? 1 : 0) + (p.steps.offertaOE.completed ? 1 : 0) +
          (p.steps.pcpCig.completed ? 1 : 0) + (p.steps.fascicoloFVOE.completed ? 1 : 0);
        return prog > 0 && prog < 8;
      });
    } else if (filterStatus === 'completed') {
      filtered = filtered.filter(p => 
        p.steps.aciRup.completed && p.steps.allegatoTecnico.completed && 
        p.steps.relazioneTecnica.completed && p.steps.determina.completed &&
        p.steps.pubblicazione.completed && p.steps.offertaOE.completed &&
        p.steps.pcpCig.completed && p.steps.fascicoloFVOE.completed
      );
    } else if (filterStatus === 'overdue') {
      filtered = filtered.filter(p => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return Object.values(p.steps).some(s => 
          !s.completed && s.dueDate && new Date(s.dueDate) < today
        );
      });
    }

    return filtered;
  }, [procedimenti, searchQuery, filterRup, filterStatus]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">Gestionale RUP</h1>
                <p className="text-xs text-gray-500">Tracciamento procedimenti di acquisto</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleExport}
                className="px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition flex items-center gap-2"
                title="Esporta CSV"
              >
                <Download className="w-4 h-4" />
                <span className="hidden md:inline">Esporta</span>
              </button>
              <button
                onClick={() => { setEditingProc(null); setShowForm(true); }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition flex items-center gap-2 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden md:inline">Nuovo Procedimento</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Dashboard stats */}
        <div className="mb-6">
          <Dashboard procedimenti={procedimenti} />
        </div>

        {/* Filters & Controls */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 shadow-sm">
          <div className="flex flex-col md:flex-row gap-3">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Cerca per nome, RUP, operatore, commessa, CIG..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            {/* RUP Filter */}
            <select
              value={filterRup}
              onChange={e => setFilterRup(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Tutti i RUP</option>
              {uniqueRups.map(rup => (
                <option key={rup} value={rup}>{rup}</option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value as FilterStatus)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">Tutti</option>
              <option value="active">In corso</option>
              <option value="overdue">Con scadenze superate</option>
              <option value="completed">Completati</option>
            </select>

            {/* View mode toggle */}
            <div className="flex border border-gray-300 rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode('gantt')}
                className={`px-3 py-2 transition ${viewMode === 'gantt' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                title="Vista Gantt"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-2 transition ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                title="Vista Lista"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        {viewMode === 'gantt' ? (
          <GanttChart 
            procedimenti={filteredProcedimenti}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onView={(id) => setViewingProc(procedimenti.find(p => p.id === id) || null)}
          />
        ) : (
          <ListView 
            procedimenti={filteredProcedimenti}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onView={(id) => setViewingProc(procedimenti.find(p => p.id === id) || null)}
          />
        )}
      </main>

      {/* Modals */}
      {showForm && (
        <ProcedimentoForm
          procedimento={editingProc}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditingProc(null); }}
        />
      )}

      {viewingProc && (
        <ProcedimentoDetail
          procedimento={viewingProc}
          onClose={() => setViewingProc(null)}
          onEdit={handleEdit}
        />
      )}
    </div>
  );
}

// Simple list view
function ListView({ procedimenti, onEdit, onDelete, onView }: {
  procedimenti: Procedimento[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onView: (id: string) => void;
}) {
  if (procedimenti.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-6xl mb-4">📋</div>
        <h3 className="text-xl font-semibold text-gray-600 mb-2">Nessun procedimento trovato</h3>
        <p className="text-gray-500">Prova a modificare i filtri o crea un nuovo procedimento</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Acquisto</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">RUP</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">OE</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Valore</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Tipo</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Progresso</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Azioni</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {procedimenti.map(proc => {
              const completedSteps = Object.values(proc.steps).filter(s => s.completed).length;
              const totalSteps = Object.keys(proc.steps).length;
              const pct = Math.round((completedSteps / totalSteps) * 100);
              
              return (
                <tr key={proc.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{proc.nomeAcquisto || '-'}</td>
                  <td className="px-4 py-3 text-gray-600">{proc.nomeRup || '-'}</td>
                  <td className="px-4 py-3 text-gray-600">{proc.operatoreEconomico || '-'}</td>
                  <td className="px-4 py-3 text-gray-600">€{proc.valore?.toLocaleString('it-IT')}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs">
                      {proc.tipoGara.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-200 rounded-full h-2">
                        <div className={`h-2 rounded-full ${pct === 100 ? 'bg-green-500' : 'bg-blue-500'}`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs text-gray-500">{pct}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => onView(proc.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" title="Vedi">👁</button>
                      <button onClick={() => onEdit(proc.id)} className="p-1.5 text-amber-600 hover:bg-amber-50 rounded" title="Modifica">✏️</button>
                      <button onClick={() => onDelete(proc.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded" title="Elimina">🗑</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;
