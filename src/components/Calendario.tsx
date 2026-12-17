import { useMemo, useState } from 'react';
import { Procedimento, STEP_KEYS, STEP_LABELS } from '../types';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isValid,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { it } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Eye, CalendarDays } from 'lucide-react';

type EventKind = 'scadenza' | 'completato' | 'pubblicazione' | 'offerta' | 'consegna';

interface CalEvent {
  date: string;
  kind: EventKind;
  title: string;
  procId: string;
  procName: string;
}

const KIND_STYLE: Record<EventKind, { label: string; dot: string; chip: string }> = {
  scadenza: { label: 'Scadenza fase', dot: 'bg-amber-500', chip: 'bg-amber-100 text-amber-800 border-amber-200' },
  completato: { label: 'Fase completata', dot: 'bg-green-500', chip: 'bg-green-100 text-green-800 border-green-200' },
  pubblicazione: { label: 'Pubblicazione', dot: 'bg-blue-500', chip: 'bg-blue-100 text-blue-800 border-blue-200' },
  offerta: { label: 'Scadenza offerta', dot: 'bg-purple-500', chip: 'bg-purple-100 text-purple-800 border-purple-200' },
  consegna: { label: 'Data consegna', dot: 'bg-indigo-500', chip: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
};

const KIND_ORDER: EventKind[] = ['scadenza', 'completato', 'pubblicazione', 'offerta', 'consegna'];
const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];

interface Props {
  procedimenti: Procedimento[];
  onView: (id: string) => void;
}

function safeDate(value?: string): string | null {
  if (!value) return null;
  const parsed = parseISO(value);
  return isValid(parsed) ? value : null;
}

export default function Calendario({ procedimenti, onView }: Props) {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(() => startOfMonth(today));
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const events = useMemo(() => {
    const list: CalEvent[] = [];
    procedimenti.forEach(p => {
      const procName = p.nomeAcquisto || 'Senza nome';

      const pubblicazione = safeDate(p.dataPubblicazione);
      if (pubblicazione) {
        list.push({ date: pubblicazione, kind: 'pubblicazione', title: 'Pubblicazione', procId: p.id, procName });
      }
      const offerta = safeDate(p.dataScadenzaOfferta);
      if (offerta) {
        list.push({ date: offerta, kind: 'offerta', title: 'Scadenza offerta', procId: p.id, procName });
      }
      const consegna = safeDate(p.dataConsegna);
      if (consegna) {
        list.push({ date: consegna, kind: 'consegna', title: 'Data consegna', procId: p.id, procName });
      }

      STEP_KEYS.forEach(key => {
        const step = p.steps[key];
        const due = safeDate(step.dueDate);
        if (due) {
          list.push({
            date: due,
            kind: 'scadenza',
            title: `Scadenza: ${STEP_LABELS[key]}`,
            procId: p.id,
            procName,
          });
        }
        const completed = safeDate(step.completedDate);
        if (completed) {
          list.push({
            date: completed,
            kind: 'completato',
            title: `Completata: ${STEP_LABELS[key]}`,
            procId: p.id,
            procName,
          });
        }
      });
    });
    return list.sort((a, b) => a.date.localeCompare(b.date));
  }, [procedimenti]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalEvent[]>();
    events.forEach(ev => {
      const list = map.get(ev.date) || [];
      list.push(ev);
      map.set(ev.date, list);
    });
    return map;
  }, [events]);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  const monthEvents = useMemo(
    () =>
      events.filter(ev => {
        const d = parseISO(ev.date);
        return isValid(d) && isSameMonth(d, currentMonth);
      }),
    [events, currentMonth]
  );

  const listedEvents = selectedDate ? eventsByDate.get(selectedDate) || [] : monthEvents;
  const monthLabel = format(currentMonth, 'MMMM yyyy', { locale: it });
  const monthLabelCap = monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1);

  const goToMonth = (next: Date) => {
    setCurrentMonth(startOfMonth(next));
    setSelectedDate(null);
  };

  return (
    <div className="space-y-4">
      {/* Calendario */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-800">{monthLabelCap}</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => goToMonth(subMonths(currentMonth, 1))}
              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              title="Mese precedente"
            >
              <ChevronLeft className="w-4 h-4 text-gray-600" />
            </button>
            <button
              type="button"
              onClick={() => goToMonth(today)}
              className="px-3 py-2 text-sm font-medium border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              Oggi
            </button>
            <button
              type="button"
              onClick={() => goToMonth(addMonths(currentMonth, 1))}
              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              title="Mese successivo"
            >
              <ChevronRight className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-1">
          {WEEKDAYS.map(day => (
            <div key={day} className="text-center text-xs font-semibold text-gray-500 py-1">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map(day => {
            const dateKey = format(day, 'yyyy-MM-dd');
            const dayEvents = eventsByDate.get(dateKey) || [];
            const inMonth = isSameMonth(day, currentMonth);
            const isToday = isSameDay(day, today);
            const isSelected = selectedDate === dateKey;

            return (
              <button
                type="button"
                key={dateKey}
                onClick={() => setSelectedDate(dateKey)}
                className={`min-h-[92px] p-1.5 border text-left flex flex-col gap-1 transition rounded-lg ${
                  isSelected
                    ? 'border-blue-500 ring-2 ring-blue-200 bg-blue-50'
                    : isToday
                    ? 'border-blue-400 bg-blue-50/50'
                    : inMonth
                    ? 'border-gray-200 bg-white hover:bg-gray-50'
                    : 'border-gray-100 bg-gray-50/50 hover:bg-gray-100/50'
                }`}
              >
                <span
                  className={`text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full ${
                    isToday ? 'bg-blue-600 text-white' : inMonth ? 'text-gray-700' : 'text-gray-400'
                  }`}
                >
                  {format(day, 'd')}
                </span>
                {dayEvents.slice(0, 2).map((ev, i) => (
                  <span
                    key={i}
                    className={`text-[10px] leading-tight px-1.5 py-0.5 rounded border truncate w-full ${
                      KIND_STYLE[ev.kind].chip
                    } ${!inMonth ? 'opacity-60' : ''}`}
                  >
                    {ev.title}
                  </span>
                ))}
                {dayEvents.length > 2 && (
                  <span className="text-[10px] text-gray-500 px-1">+{dayEvents.length - 2} altri</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Legenda */}
        <div className="flex flex-wrap gap-x-4 gap-y-2 mt-4 pt-3 border-t border-gray-100">
          {KIND_ORDER.map(kind => (
            <span key={kind} className="flex items-center gap-1.5 text-xs text-gray-600">
              <span className={`w-2.5 h-2.5 rounded-full ${KIND_STYLE[kind].dot}`} />
              {KIND_STYLE[kind].label}
            </span>
          ))}
        </div>
      </div>

      {/* Elenco eventi */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-800">
            {selectedDate
              ? `Eventi del ${format(parseISO(selectedDate), 'dd MMMM yyyy', { locale: it })}`
              : `Eventi di ${monthLabelCap}`}
          </h3>
          <span className="text-xs text-gray-500">
            {listedEvents.length} {listedEvents.length === 1 ? 'evento' : 'eventi'}
          </span>
        </div>

        {listedEvents.length === 0 ? (
          <p className="text-sm text-gray-500 py-4 text-center">
            Nessun evento in questa data. Seleziona un altro giorno o cambia mese.
          </p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {listedEvents.map((ev, i) => (
              <li key={i} className="flex items-center gap-3 py-2">
                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${KIND_STYLE[ev.kind].dot}`} />
                <span className="text-xs font-medium text-gray-500 w-24 shrink-0">
                  {format(parseISO(ev.date), 'dd/MM/yyyy')}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{ev.title}</p>
                  <p className="text-xs text-gray-500 truncate">
                    {ev.procName} · {KIND_STYLE[ev.kind].label}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onView(ev.procId)}
                  className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                  title="Apri procedimento"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
