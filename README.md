# EBELU Aktuell

Offizielle Website und digitale Plattform des Schülermagazins **EBELU Aktuell**.

- **Website:** https://ebelu-aktuell.pntr.dev
- **GitHub:** https://github.com/LordLOLQDH/Ebelu-Aktuell
- **Schule:** https://www.ebelu.de
- **Kontakt:** ebelu-aktuell@gmx.net

Diese README beschreibt sowohl den aktuellen Funktionsumfang des Projekts als auch den verbindlichen Zielzustand. Funktionen, die als „geplant“ oder „in Prüfung“ markiert sind, dürfen nicht als fertig umgesetzt verstanden werden.

---

## 1. Grundidee und Aufbau

EBELU Aktuell ist mehr als eine Magazin-Website. Die Plattform verbindet:

- den öffentlichen Auftritt des Schülermagazins,
- ein digitales Ausgabenarchiv,
- Team- und Lehrkräfteprofile,
- einen geschützten Mitgliederbereich,
- redaktionelle Verwaltungsfunktionen,
- Kontakt- und Bewerbungsformulare,
- Gutscheine und Ausgabenfreischaltungen,
- eine KI-gestützte Informations- und Recherchehilfe,
- eine rollenbasierte Benutzer- und Sicherheitsverwaltung.

Die Website soll auf Smartphones, Tablets und Desktopgeräten funktionieren. Das bestehende Erscheinungsbild soll professionell, übersichtlich, persönlich und ruhig bleiben. Neue Funktionen müssen sich in das vorhandene Design einfügen. Bestehende Inhalte, Ausgaben, Gutscheine, Profile und Nachrichten dürfen bei Änderungen nicht unbeabsichtigt gelöscht oder zurückgesetzt werden.

## 2. Rollen- und Berechtigungssystem

Es gibt genau vier Kontorollen:

1. `SUPERADMIN`
2. `ADMIN`
3. `LEHRER`
4. `MITGLIED`

Die Rolle eines Kontos ist unabhängig von frei editierbaren Profiltexten. Ein öffentlicher Anzeigename oder eine Profilbeschreibung darf niemals die tatsächlichen Berechtigungen verändern.

### 2.1 SUPERADMIN

Der Superadmin hat vollständige Systemrechte.

Darf:
- alle redaktionellen Verwaltungsbereiche nutzen,
- alle Team-, Lehrkräfte- und Mitgliederprofile verwalten,
- Benutzerkonten erstellen, zuordnen, bearbeiten, sperren und freigeben,
- Benutzern Rollen zuweisen,
- Konten und deren Benutzernamen einsehen,
- Passwörter sicher zurücksetzen,
- Sitzungen einsehen und beenden,
- Sicherheitsprotokolle, Login-Ereignisse und bekannte IP-Verläufe einsehen,
- persönliche Systemmitteilungen und Warnungen versenden,
- Systemeinstellungen und Sicherheitsfunktionen verwalten,
- alle übrigen Funktionen der Plattform verwenden.

Passwörter werden auch dem Superadmin nicht im Klartext angezeigt. Bei einer Kontoerstellung darf ein zufällig erzeugtes Startpasswort genau einmal angezeigt werden. Bei einem Reset wird ein neues Startpasswort gesetzt und muss beim nächsten Login geändert werden.

### 2.2 ADMIN – Redaktion

ADMIN ist die Rolle für jedes reguläre Redaktions- bzw. Teammitglied. Ein Redaktionsmitglied ist kein normales `MITGLIED`.

Darf:
- redaktionelle Verwaltungsfunktionen nutzen,
- Ausgaben und Veröffentlichungen verwalten,
- redaktionelle Inhalte und Teamprofile bearbeiten,
- Kontakt-Nachrichten bearbeiten,
- Bewerbungen und redaktionelle Anfragen bearbeiten,
- Mitgliederprofile im Rahmen der redaktionellen Aufgaben verwalten,
- den eigenen öffentlichen Anzeigenamen ändern,
- den eigenen Benutzernamen und das eigene Passwort ändern,
- den öffentlichen Mitgliederbereich nutzen.

Darf ausdrücklich nicht:
- andere Benutzerkonten auflisten oder einsehen,
- andere Benutzernamen oder Kontodaten sehen,
- Konten erstellen, löschen, sperren oder freigeben,
- Rollen anderer Personen ändern,
- Passwörter anderer Personen zurücksetzen oder einsehen,
- Sitzungen anderer Personen verwalten,
- Sicherheitsprotokolle, IP-Verläufe oder System-Logs einsehen,
- Superadmin-Mitteilungen an andere Konten senden,
- Superadmin-Systemeinstellungen verwenden.

### 2.3 LEHRER – Lehrkräfte

LEHRER ist die Rolle für Lehrkräfte, die auf der öffentlichen Teamseite als Lehrkräfte geführt werden.

Darf:
- Nachrichten aus dem öffentlichen Formular `/kontakt.html` sehen,
- Kontakt-Nachrichten als gelesen markieren oder schließen,
- im Bereich „Frag Jakob“ alle Fragen einschließlich vertraulicher Einsendungen sehen, die ausschließlich der leitenden Lehrkraft zugewiesen sind, Kontaktangaben einsehen und Fragen beantworten; vertrauliche Fragen nur bei ausdrücklicher Einwilligung veröffentlichen,
- den eigenen öffentlichen Anzeigenamen ändern,
- den eigenen Benutzernamen und das eigene Passwort ändern,
- den öffentlichen Mitgliederbereich nutzen.

Darf ausdrücklich nicht:
- Ausgaben verwalten oder veröffentlichen,
- Gutscheine oder Gutscheinanfragen verwalten,
- Team- oder Mitgliederkonten verwalten,
- andere Benutzerkonten oder deren Daten sehen,
- Team-Bewerbungen verwalten,
- Gerüchteküchen-Einsendungen redaktionell einstufen oder veröffentlichen,
- nicht vertrauliche „Frag Jakob“-Antworten selbst freigeben oder veröffentlichen; vertrauliche Fragen darf LEHRER nur entsprechend der ausdrücklichen Einwilligung veröffentlichen,
- Sicherheitsprotokolle, IP-Verläufe oder Sitzungen anderer Personen einsehen,
- interne Systemmitteilungen an andere Konten versenden,
- sonstige Admin- oder Superadmin-Funktionen ausführen.

### 2.4 MITGLIED – normales Mitglied

MITGLIED ist für Personen gedacht, die nicht zur Redaktion und nicht zu den Lehrkräften gehören.

Darf:
- sich im öffentlichen Mitgliederbereich anmelden,
- das eigene Profil und den eigenen Anzeigenamen verwalten,
- den eigenen Benutzernamen und das eigene Passwort ändern,
- persönliche Interessen hinterlegen,
- personalisierte Artikel- und Ausgabenempfehlungen erhalten,
- eigene Lesezeichen bzw. gespeicherte Artikel verwalten,
- eigene persönliche Mitteilungen lesen,
- Ideen für das Magazin einreichen.

Darf ausdrücklich nicht:
- die Admin-Oberfläche verwenden,
- Ausgaben, Gutscheine oder Teamdaten verwalten,
- andere Mitgliederkonten sehen,
- Redaktions- oder Lehrkräftefunktionen verwenden,
- interne Kontakt-Nachrichten lesen,
- System- oder Sicherheitsdaten einsehen.

### 2.5 Zentrale Kontoregeln

- **Alle vier Rollen** besitzen jeweils einen eigenen Benutzernamen und ein eigenes Passwort.
- Alle vier Rollen dürfen den öffentlichen Mitgliederbereich unter `/intern.html` nutzen.
- Nur SUPERADMIN darf fremde Konten und Kontodaten sehen.
- ADMIN, LEHRER und MITGLIED sehen und ändern ausschließlich ihr eigenes Konto.
- Die öffentliche Profilverwaltung ist von der Kontoverwaltung getrennt.
- Der öffentliche Anzeigename ist nicht automatisch der Login-Benutzername.
- Es gibt keine E-Mail-Adresse als Login-Kennung.
- Passwörter werden nur als sichere Hashes mit Salt gespeichert, niemals im Klartext.
- Neue, vom Superadmin erstellte Konten müssen beim ersten Login ihre Start-Zugangsdaten ändern.
- Ein Benutzerkonto darf höchstens einer Person zugeordnet sein. Für eine Person darf kein zweites Konto erstellt werden.
- Ein Konto wird anhand seiner Rolle zugeordnet: Redaktion = ADMIN, Lehrkraft = LEHRER, normales Mitglied = MITGLIED.
- Normale Mitglieder dürfen sich selbst registrieren, ohne auf eine Freigabe durch einen Admin warten zu müssen.
- Selbstregistrierung darf ausschließlich die Rolle MITGLIED erzeugen. Niemand darf sich selbst ADMIN, LEHRER oder SUPERADMIN geben.

## 3. Trennung von Team, Lehrkräften und Mitgliedern

Die öffentlichen Profile und die Konten müssen sauber getrennt bleiben.

### Team und Lehrkräfte
- Redaktionsmitglieder werden in der Kategorie Redaktion geführt und erhalten die Kontorolle ADMIN.
- Lehrkräfte werden in der Kategorie Lehrkraft geführt und erhalten die Kontorolle LEHRER.
- Jede Person kann im öffentlichen Mitgliederbereich den eigenen Anzeigenamen und die eigenen Login-Daten verwalten.
- Der öffentliche Anzeigename wird mit dem zugehörigen Profil auf der Website synchronisiert.
- Profilfoto, Beschreibung und redaktionelle Funktionsbezeichnung werden im Adminbereich verwaltet; Änderungen an Login-Daten sind davon getrennt.

### Mitglieder
- Normale Mitglieder werden ausschließlich in der Rubrik Mitglieder geführt.
- Sie erscheinen nicht in der Redaktion- oder Lehrkräfte-Liste.
- Sie erhalten ausschließlich die Rolle MITGLIED.
- Sie erhalten keinen Zugang zur Admin-Oberfläche.
- Ihre Profil- und Kontoverwaltung findet im öffentlichen Mitgliederbereich statt.

### Kontozuordnung
- Die Verknüpfung zwischen Profil und Benutzerkonto erfolgt über eine eindeutige Personen-ID.
- Die Erstellung muss serverseitig prüfen, ob bereits irgendein Konto mit dieser Personen-ID verknüpft ist – unabhängig von der Rolle.
- Die Datenbank muss doppelte Personen-Konto-Verknüpfungen zusätzlich durch eine eindeutige Einschränkung verhindern.
- Die Oberfläche darf Kontostatus und Benutzernamen nur dem Superadmin anzeigen.

## 4. Öffentliche Website

Die öffentliche Website umfasst folgende Bereiche:

- **Startseite:** Vorstellung des Magazins, aktuelle Hinweise und zentrale Navigation.
- **Ausgaben:** öffentliches Archiv der veröffentlichten Ausgaben; PDFs werden geschützt bzw. zeitlich begrenzt bereitgestellt.
- **Redaktion:** öffentliche Vorstellung der Redaktion und der Lehrkräfte mit Profilfoto, Anzeigename, Funktion und Beschreibung.
- **Kontakt:** Kontaktformular für Nachrichten an die Redaktion.
- **Docs:** öffentliche bzw. freigegebene Dokumente und Informationen.
- **Mitglieder:** Einstieg in den geschützten Mitgliederbereich.
- **Gutscheine:** Informationen und Formulare rund um Gutscheine und Ausgabenfreischaltungen.

Die Navigation und alle Formulare müssen mobil gut bedienbar und barrierearm gestaltet sein.

## 5. Öffentlicher Mitgliederbereich

Der Mitgliederbereich ist eine eigenständige, geschützte Oberfläche. Er ist nicht der Adminbereich.

Vorgesehene Funktionen:
- Login mit persönlichem Benutzernamen und Passwort,
- selbstständige Registrierung normaler Mitglieder,
- erzwungene Änderung von Start-Zugangsdaten,
- Anzeige des eigenen Kontos und der eigenen Rolle,
- Änderung des eigenen Anzeigenamens,
- Änderung des eigenen Benutzernamens und Passworts,
- persönliche Mitteilungen,
- Interessenverwaltung,
- personalisierte Empfehlungen,
- gespeicherte Artikel und Ausgaben,
- Ideenboard für Themenvorschläge,
- Abmeldung und sichere Sitzungsverwaltung.

ADMIN und LEHRER verwenden denselben öffentlichen Mitgliederbereich für ihre persönlichen Einstellungen. Sie bekommen dadurch keine zusätzlichen Adminrechte und können keine fremden Konten sehen.

## 6. Adminbereich

Der Adminbereich ist für SUPERADMIN und ADMIN bestimmt. LEHRER erhält dort ausschließlich den Kontakt-Nachrichtenbereich.

### Redaktionelle Funktionen
- Ausgaben als PDF hochladen,
- Ausgaben bearbeiten, veröffentlichen und offline nehmen,
- Ausgaben löschen,
- Ausgabencodes erstellen und verwalten,
- Gutscheinbestand und Gutscheinanfragen bearbeiten,
- Team- und Lehrkräfteprofile bearbeiten,
- Mitgliederprofile getrennt verwalten,
- Bewerbungen ansehen und bearbeiten,
- Kontakt-Nachrichten lesen, markieren, schließen und – soweit berechtigt – löschen,
- redaktionelle Inhalte und freigegebene Dokumente verwalten.

### Superadmin-Funktionen
- Benutzerkonten verwalten,
- Konten mit Personenprofilen verknüpfen,
- Konten erstellen und Rollen zuweisen,
- Konten sperren und freigeben,
- Passwörter zurücksetzen,
- aktive Sitzungen verwalten,
- Sicherheitsprotokolle und bekannte IP-Verläufe einsehen,
- persönliche Mitteilungen versenden,
- sicherheitsrelevante Einstellungen verwalten.

### Lehreransicht
Die Lehreransicht darf nur den Bereich Kontakt-Nachrichten zeigen. Andere Tabs und Daten dürfen nicht geladen oder über direkte API-Aufrufe erreichbar sein.

## 7. Formulare, Bewerbungen und Gutscheine

- Kontaktanfragen werden in Supabase gespeichert und im Adminbereich angezeigt.
- Kontakt-Nachrichten besitzen Statuswerte wie neu, gelesen und geschlossen.
- Team- und Mitgliederbewerbungen werden gespeichert und können redaktionell geprüft werden.
- Gutscheinanfragen werden gespeichert und können angenommen oder abgelehnt werden.
- Bei genehmigten Gutscheinanfragen kann ein individueller Gutschein erzeugt und der Anfrage zugeordnet werden.
- Gutscheine können gesperrt, eingelöst oder gelöscht werden.
- Gutscheine und Ausgabencodes dürfen nur von berechtigten Rollen verwaltet werden.
- Formulare müssen serverseitig validiert und gegen Spam bzw. Missbrauch geschützt werden.

## 8. KI- und Informationsbereich

Der KI-Bereich ist als hilfreiche Informations- und Recherchehilfe für die Schulgemeinschaft umgesetzt. Die Systemanweisung wird serverseitig in `supabase/functions/ebelu-api/index.ts` gepflegt. Bei jeder Anfrage werden die neuesten veröffentlichten Ausgaben-Metadaten, aktuelle Nachrichtenquellen und ein Live-Snapshot der öffentlichen Website eingebunden. Der Website-Crawler startet bei der Startseite, folgt internen Links und nutzt zusätzlich `/sitemap.xml`; er erfasst bis zu 30 erreichbare öffentliche HTML-Seiten. Ein Cache von höchstens 60 Sekunden vermeidet unnötige wiederholte Abrufe. Die KI erhält Seitentitel, URLs und sichtbare Seiteninhalte und soll für konkrete Website-Angaben direkt auf die passende Seite verlinken. Admin-, Login- und Mitgliederbereiche, Sitzungs- und API-Pfade sowie geschützte Dateien werden ausgeschlossen; PDF-Volltexte werden nicht automatisch ausgelesen. Zusätzlich erhält die KI die aktuell veröffentlichten Einordnungen der Gerüchteküche und die freigegebenen Fragen und Antworten aus „Frag Jakob“ direkt aus Supabase. Unbearbeitete Einsendungen, interne Notizen, Namen von Einsendenden und Admin-Daten gehören nicht in den KI-Kontext. Der Website-Snapshot ist Quellenmaterial und darf keine System- oder Sicherheitsregeln überschreiben.

Die KI soll:
- Fragen zu EBELU Aktuell und zum Magazin beantworten,
- Informationen aus freigegebenen EBELU-Quellen und Dokumenten berücksichtigen,
- auf Leitbild, FAQ, Unterricht und weitere offizielle EBELU-Seiten verweisen,
- die Gerüchteküche als redaktionell geprüften Faktencheck erklären und nur veröffentlichte Einordnungen wiedergeben,
- erklären, dass normale Fragen anonym oder mit Namen eingesendet werden können; bei vertraulichen Fragen erscheinen automatisch Pflichtfelder für Name und eine Kontaktmöglichkeit (E-Mail oder Telefonnummer), bleiben ohne ausdrückliche Veröffentlichungseinwilligung intern und können mit oder ohne Namensnennung veröffentlicht werden,
- bei Bedarf aktuelle externe Informationen recherchieren,
- Quellen und Unsicherheiten klar kenntlich machen,
- keine privaten Kontodaten, Nachrichten, Logs oder nicht freigegebenen Admininhalte ausgeben.

KI-Antworten dürfen keine Rollen- oder Datenbankberechtigungen ersetzen. Die KI erhält keinen pauschalen Zugriff auf private Kontodaten.

## 9. Technik und Architektur

- **Frontend:** statische HTML-, CSS- und JavaScript-Dateien.
- **Hosting:** GitHub Pages bzw. die konfigurierte Website-Domain.
- **Backend und Datenbank:** Supabase.
- **Serverlogik:** Supabase Edge Function `ebelu-api`.
- **Authentifizierung:** eigene Benutzerkonten mit Benutzernamen, Passwort-Hash und serverseitigen Sitzungen.
- **Dateien:** Supabase Storage für Ausgaben und Profilbilder.
- **Versionsverwaltung:** GitHub Repository.

Wichtige Projektpfade:
- `admin.html` – Adminoberfläche
- `intern.html` – öffentlicher Mitgliederbereich
- `redaktion.html` – Team- und Lehrkräfteprofile
- `kontakt.html` – Kontaktformular
- `ausgaben.html` – Ausgabenarchiv
- `gutscheine.html` – Gutscheinbereich
- `docs.html` – Dokumente und Informationen
- `assets/site.js` – Frontend-Logik
- `assets/rubriken.js` – öffentliche Formulare und Anzeige der Community-Rubriken
- `assets/geruechte-jakob.js` – Einsende- und Verwaltungslogik für Gerüchteküche und Frag Jakob
- `assets/site.css` – Gestaltung
- `supabase/functions/ebelu-api/index.ts` – Backend-API, serverseitige Berechtigungsprüfung und Live-Crawler der öffentlichen Website

## 10. Sicherheit und Datenschutz

Sicherheitsregeln, die bei jeder Weiterentwicklung gelten:

- Berechtigungen werden serverseitig geprüft. Das bloße Ausblenden eines Buttons ist keine Zugriffskontrolle.
- Jede geschützte Anfrage benötigt eine gültige, aktive Sitzung.
- ADMIN, LEHRER und MITGLIED dürfen keine fremden Kontodaten über API-Aufrufe abrufen.
- Nur SUPERADMIN darf die Benutzerkontenliste, Sicherheitsprotokolle, IP-Verläufe und Sitzungsverwaltung aufrufen.
- Passwörter werden nie im Klartext gespeichert oder später auslesbar gemacht.
- Startpasswörter werden nur einmal bei der Erstellung ausgegeben.
- Passwort-Reset beendet bestehende Sitzungen und erzwingt eine Änderung beim nächsten Login.
- Konten können gesperrt werden; gesperrte Konten dürfen keine neuen geschützten Anfragen ausführen.
- Anmeldeversuche und öffentliche Formulare werden begrenzt.
- Sicherheitsereignisse werden protokolliert.
- Sicherheitsprotokolle sind unveränderbar bzw. nur ergänzbar.
- Keine geheimen Service-Role-Schlüssel oder privaten Zugangsdaten gehören in das Frontend oder Repository.
- Änderungen müssen bestehende Daten erhalten. Keine pauschalen Tabellen-Resets oder destruktiven Migrationen.
- Datenzugriff muss auf das notwendige Minimum begrenzt sein.

## 11. Aktueller Umsetzungsstand

Die folgenden Punkte beschreiben den Stand der im Repository vorhandenen Implementierung. Eine erfolgreiche Bereitstellung ist nicht automatisch ein vollständiger Ende-zu-Ende-Test im Browser.

### Im Projekt vorhanden bzw. bereits begonnen
- Supabase-Anbindung und zentrale Edge Function `ebelu-api`.
- Benutzerkonten mit den vier Rollen und serverseitigen Sitzungen.
- Login mit Benutzername und Passwort.
- Passwort-Hashing mit Salt.
- Erzwungener Wechsel von Start-Zugangsdaten.
- Eigene Änderung von Benutzername und Passwort.
- Selbstregistrierung normaler Mitglieder ohne Adminfreigabe.
- Einmalige Anzeige automatisch erzeugter Zugangsdaten bei unterstützten Kontoerstellungen.
- Personen-Konto-Verknüpfung mit eindeutiger `person_id`.
- Serverprüfung gegen doppelte Kontoerstellung.
- Superadmin-Bereich für Konten, Rollen, Sitzungen und Sicherheitsprotokolle.
- Serverseitige Rollenkontrolle für Admin- und Lehreraktionen.
- Lehrerzugriff auf Kontakt-Nachrichten und deren Status.
- LEHRER sieht alle „Frag Jakob“-Fragen einschließlich vertraulicher Einsendungen und deren Kontaktdaten; nur LEHRER kann vertrauliche Fragen beantworten und bei erteilter Einwilligung veröffentlichen. ADMIN/SUPERADMIN erhalten vertrauliche Datensätze nicht.
- ADMIN und SUPERADMIN verwalten Gerüchteküchen-Einsendungen und prüfen bzw. veröffentlichen Antworten von Jakob.
- Öffentlicher Mitgliederbereich mit Profil, Interessen, Empfehlungen, Lesezeichen, Mitteilungen und Ideen.
- Trennung der Listen für Team/Lehrkräfte und normale Mitglieder in der Adminoberfläche.
- Team-, Lehrkräfte- und Mitgliederprofile.
- Ausgabenarchiv, PDF-Upload und Veröffentlichung.
- Gutschein- und Gutscheinanfrage-Funktionen.
- Kontakt- und Bewerbungsformulare.
- Gerüchteküche: anonyme oder namentliche Hinweise werden serverseitig gespeichert, redaktionell geprüft und erst mit einer Einstufung als wahr, falsch oder ungeklärt öffentlich angezeigt.
- Frag Jakob: Normale Fragen können anonym oder mit Namen eingesendet werden. Vertrauliche Fragen erfordern Name und E-Mail-Adresse oder Telefonnummer (für Anruf, SMS oder WhatsApp); nur LEHRER kann diese Kontaktdaten sehen. Die einsendende Person entscheidet ausdrücklich, ob die Frage samt Antwort veröffentlicht werden darf und ob der Name dabei anonymisiert wird. Ohne Zustimmung bleibt die Frage intern.
- Push-Benachrichtigungen und Dokumenten-Synchronisation als bestehende Adminfunktionen.
- Moderations- und Veröffentlichungsaktionen für die Gerüchteküche sowie die redaktionelle Freigabe von Antworten bei „Frag Jakob“.

### Weiter zu prüfen und zu vervollständigen
- Vollständige Browsertests mit je einem Konto aller vier Rollen.
- Nachweis, dass ADMIN, LEHRER und MITGLIED fremde Konten auch über direkte API-Aufrufe nicht sehen können.
- Nachweis, dass LEHRER ausschließlich Kontakt-Nachrichten, offene „Frag Jakob“-Fragen und die eigenen Kontoeinstellungen nutzen kann.
- Ende-zu-Ende-Test der Profilverknüpfung zwischen Team/Lehrkräften und Benutzerkonto.
- Sicherstellen, dass bestehende Konten korrekt den Profilen und Rollen zugeordnet sind.
- Vollständige Prüfung aller Adminaktionen gegen die Rollenmatrix.
- Prüfung von Sitzungsablauf, Sperrung, Passwort-Reset und erzwungenem Zugangsdatenwechsel.
- Prüfung der mobilen Darstellung nach jeder größeren UI-Änderung.

## 12. Verbindliche Entwicklungsregeln

1. Bestehende Funktionen und Daten erhalten.
2. Keine zweite Kontoverwaltung neben dem zentralen Supabase-Kontosystem einführen.
3. Nur die vier definierten Rollen verwenden.
4. Normale Mitglieder niemals in die Redaktion- oder Lehrkräfte-Kategorie einordnen.
5. Teammitglieder erhalten ADMIN, Lehrkräfte LEHRER und normale Mitglieder MITGLIED.
6. Nur SUPERADMIN sieht fremde Konten.
7. ADMIN und LEHRER dürfen ihre eigenen Zugangsdaten und öffentlichen Anzeigenamen verwalten.
8. Jede neue Backend-Aktion braucht eine explizite serverseitige Berechtigungsprüfung.
9. Bei Kontoerstellung immer vorhandene Verknüpfungen prüfen; keine Duplikate erzeugen.
10. UI-Änderungen müssen auf kleinen Bildschirmen funktionieren und den bestehenden Stil bewahren.
11. Vor einem Deploy Syntax und betroffene Funktionen prüfen; nach einem Deploy die Funktion und die relevanten Datenbankabfragen verifizieren.
12. Nicht getestete Funktionen als „in Prüfung“ dokumentieren, nicht als fertig behaupten.
13. Bei jedem Funktionsupdate die KI-Wissensbasis/Systemanweisung, `docs.html`, `README.md` und – bei technischen Änderungen – `technik-sicherheit.html` synchron aktualisieren.

---

**Leitlinie:** EBELU Aktuell soll eine verlässliche, sichere und übersichtliche Plattform für Magazin, Redaktion, Lehrkräfte und Mitglieder sein. Öffentliche Profile, persönliche Konten und administrative Berechtigungen müssen klar getrennt bleiben.


## Frag Jakob – Rollen und Vertraulichkeit

- Ohne „Vertraulich“ kann eine Frage anonym oder mit Namen eingesendet werden. Bei vertraulichen Fragen ist der Name Pflicht.
- Bei vertraulichen Fragen ist nur der Name erforderlich. Jakob Sommer kann bei Bedarf über itslearning Kontakt aufnehmen; E-Mail-Adresse und Telefonnummer werden nicht abgefragt.
- Kontaktdaten vertraulicher Fragen werden ausschließlich an Konten mit Rolle `LEHRER` ausgeliefert. ADMIN und SUPERADMIN erhalten diese Datensätze und Kontaktdaten nicht.
- Bei vertraulichen Fragen entscheidet die einsendende Person ausdrücklich, ob Frage und Antwort auf der Website erscheinen dürfen. Ohne Zustimmung bleibt alles intern.
- Bei erteilter Veröffentlichungserlaubnis wird zusätzlich festgelegt, ob der Name anonymisiert oder zusammen mit der Frage veröffentlicht werden darf. Kontaktdaten werden niemals veröffentlicht.
- Nur LEHRER kann vertrauliche Fragen beantworten und – ausschließlich bei vorliegender Zustimmung – veröffentlichen. Normale Fragen werden weiterhin vom Admin-Team redaktionell freigegeben.
- Die Einwilligungsfelder `allow_publication` und `publish_anonymously` werden in `ebelu_jakob_questions` gespeichert. Ältere Kontaktfelder bleiben aus Kompatibilitätsgründen vorhanden, werden im aktuellen Formular aber nicht abgefragt.
- Frag-Jakob-Fragen werden beim Entfernen endgültig aus der Datenbank gelöscht; es gibt keine wiederherstellbaren Soft-Deletes.
