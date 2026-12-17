import { FileText, Database, KeyRound, Users } from 'lucide-react';

export default function SetupScreen() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-2xl p-8 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">Gestionale RUP</h1>
            <p className="text-sm text-gray-500">Configurazione del database online</p>
          </div>
        </div>

        <p className="text-sm text-gray-600">
          Per salvare i dati online e farli vedere a più persone, l'app usa Supabase (database, accesso con
          password e archivio documenti). Mancano le due variabili di configurazione:
        </p>

        <ul className="text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-lg p-3 space-y-1 font-mono">
          <li>VITE_SUPABASE_URL</li>
          <li>VITE_SUPABASE_ANON_KEY</li>
        </ul>

        <ol className="space-y-3 text-sm text-gray-700">
          <li className="flex gap-3">
            <span className="flex items-center justify-center w-7 h-7 rounded-full bg-blue-50 text-blue-700 font-bold shrink-0">1</span>
            <span>
              <Database className="w-4 h-4 inline mr-1 text-blue-600" />
              Crea un progetto su supabase.com e apri <strong>SQL Editor</strong>. Incolla ed esegui il file{' '}
              <code className="px-1 bg-gray-100 rounded">supabase/schema.sql</code> del repository.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex items-center justify-center w-7 h-7 rounded-full bg-blue-50 text-blue-700 font-bold shrink-0">2</span>
            <span>
              <KeyRound className="w-4 h-4 inline mr-1 text-blue-600" />
              In Supabase apri <strong>Project Settings → API</strong> e copia <strong>Project URL</strong> e{' '}
              <strong>anon public key</strong>.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex items-center justify-center w-7 h-7 rounded-full bg-blue-50 text-blue-700 font-bold shrink-0">3</span>
            <span>
              In locale crea un file <code className="px-1 bg-gray-100 rounded">.env</code> con le due variabili.
              Su Netlify vai in <strong>Site configuration → Environment variables</strong> e aggiungi le stesse due
              variabili, poi rilancia il deploy.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex items-center justify-center w-7 h-7 rounded-full bg-blue-50 text-blue-700 font-bold shrink-0">4</span>
            <span>
              <Users className="w-4 h-4 inline mr-1 text-blue-600" />
              In Supabase apri <strong>Authentication → Users → Add user</strong> e crea un utente con email e
              password per ogni persona che deve accedere.
            </span>
          </li>
        </ol>
      </div>
    </div>
  );
}
