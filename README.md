# Gestionale RUP - Tracciamento Procedimenti

Applicazione web per il Responsabile Unico del Procedimento (RUP) per tracciare e gestire i procedimenti di acquisto pubblico.

## 🎯 Funzionalità

- **Dashboard** con statistiche in tempo reale
- **Vista Gantt** del flusso procedurale
- **Alert visivi** per scadenze e attività in ritardo
- **Flusso completo**: ACI RUP → Allegato Tecnico → Relazione Tecnica → Determina → Pubblicazione → Offerta OE → PCP/CIG → Fascicolo FVOE
- **Filtri avanzati** per RUP, stato e ricerca
- **Esportazione CSV** dei dati
- **Persistenza locale** dei dati nel browser

## 🚀 Deploy

### Su Netlify

1. Crea un repository su GitHub
2. Vai su [Netlify](https://netlify.com)
3. Clicca "Add new site" → "Import an existing project"
4. Seleziona GitHub e autorizza Netlify
5. Scegli il repository
6. Configura:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
7. Clicca "Deploy site"

### Sviluppo locale

```bash
npm install
npm run dev
```

## 🛠️ Tecnologie

- React 18 + TypeScript
- Tailwind CSS
- Vite
- Lucide React (icone)

## 📝 Note

I dati sono salvati nel localStorage del browser. Per backup o condivisione, usa la funzione di esportazione CSV.
