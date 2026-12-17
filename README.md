# Gestionale RUP - Tracciamento Procedimenti

Applicazione web per il Responsabile Unico del Procedimento (RUP) per tracciare e gestire i procedimenti di acquisto pubblico.

## 🎯 Funzionalità

- **Accesso con password**: ogni persona accede con email e password (Supabase Auth)
- **Dati condivisi online**: i procedimenti sono salvati su Supabase, quindi tutti vedono gli stessi dati e gli aggiornamenti arrivano in tempo reale
- **Dashboard** con statistiche in tempo reale
- **Vista Gantt** del flusso procedurale
- **Vista Calendario** con tutti gli eventi passati e futuri (scadenze fasi, fasi completate, pubblicazione, scadenza offerta, data consegna)
- **Alert visivi** per scadenze e attività in ritardo
- **Flusso completo**: ACI RUP → Allegato Tecnico → Relazione Tecnica → Determina → Pubblicazione → Offerta OE → Richiesta CIG → Fascicolo FVOE
- **Stati intermedi per fase**:
  - Allegato Tecnico e Relazione Tecnica: Da fare → In accettazione (giallo) → Accettato (blu) → Inviato (verde)
  - Richiesta CIG: Da fare → In trasmissione (giallo) → Trasmesso (verde)
  - Fascicolo FVOE: Da fare → In attesa (giallo) → Trasmesso (verde)
- **Documenti per ogni fase**: caricamento, apertura e cancellazione dei file, oppure link di condivisione OneDrive da incollare nella fase
- **Info procedura**: RUP, punto istruttore, responsabile affidamento, operatore economico, data consegna e altri campi
- **Filtri avanzati** per RUP, stato e ricerca
- **Esportazione CSV** dei dati

## 🔧 Configurazione di Supabase (una volta sola)

L'app ha bisogno di un progetto Supabase per database, accesso e documenti.

1. Crea un progetto su [supabase.com](https://supabase.com)
2. Apri **SQL Editor**, incolla il contenuto del file `supabase/schema.sql` ed esegui
3. Apri **Project Settings → API** e copia **Project URL** e **anon public key**
4. Crea un file `.env` nella radice del progetto con:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=xxxx
   ```
5. Apri **Authentication → Users → Add user** e crea un utente con email e password per ogni persona che deve accedere

Finché le due variabili mancano, l'app mostra una schermata con queste istruzioni.

## 🚀 Deploy su Netlify

1. Su [Netlify](https://netlify.com) scegli "Add new site" → "Import an existing project" e seleziona il repository GitHub
2. Configura:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
3. In **Site configuration → Environment variables** aggiungi `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` con gli stessi valori del file `.env`
4. Clicca **Deploy site** (se le variabili le aggiungi dopo, rilancia il deploy)

Le variabili `VITE_*` vengono lette durante la build: dopo ogni modifica serve un nuovo deploy.

## 💻 Sviluppo locale

```bash
npm install
npm run dev
```

## 🛠️ Tecnologie

- React 18 + TypeScript
- Tailwind CSS
- Vite
- Supabase (database, autenticazione, storage documenti)
- Lucide React (icone)
