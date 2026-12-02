/* EquiBill – Verbindung zur Datenbank bei Supabase (CLAUDE.md Kap. 18)

   Hier stehen NUR die zwei öffentlichen Werte, die jede Website zum Verbinden braucht:
   - url:            die Adresse des Supabase-Projekts (Project URL)
   - publishableKey: der öffentliche Schlüssel (beginnt mit sb_publishable_)

   Beide dürfen öffentlich sein: Sie sagen nur, WOHIN die Website fragt.
   WAS sie bekommt, entscheiden Rechte und Zugriffsregeln in der Datenbank.

   ⚠ NIE hier eintragen: den Secret Key (beginnt mit sb_secret_) und das
   Datenbank-Passwort. Die gehören nicht in die Website, nicht ins Projekt
   und nicht zu GitHub.

   Wird die Adresse geändert, auch die Sicherheitsregel (Content-Security-Policy,
   connect-src) im Kopf JEDER Seite anpassen. */
window.EQUIBILL_SUPABASE = {
  url: 'https://flrxxapwydywftlfgrjz.supabase.co',
  publishableKey: 'sb_publishable_GUEVnpqjQhwaec2w4WTtYQ_wRw-V1a8'
};
