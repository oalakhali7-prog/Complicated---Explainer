# Complicated Things Explained Simple

In diesem Repository liegt der Claude-Code-Skill `complicated-explainer-video`. Er ist für den Kanal „Complicated Things Explained Simple“ gedacht und beschreibt, wie Claude ein vertikales Erklärvideo von 45 bis 90 Sekunden produziert: Recherche, Skript, Sprachaufnahme in ElevenLabs mit der festen Stimme „Adam - Radio Announcer“ (unbearbeitet), Bilder komplett aus Code (Remotion, React, Three.js), Untertitel, Ton, Rendern als MP4 und eine Qualitätsprüfung am Ende.

Stock-Footage und KI-generierte Bilder verwendet der Skill nicht.

Die Erklärungen richten sich immer an ein neugieriges zwölfjähriges Kind: einfache Wörter, kurze Sätze, höchstens ein oder zwei Fachbegriffe, die sofort erklärt werden. Der Ton bleibt dabei auf Augenhöhe und die Fakten bleiben korrekt.

## Aufbau

```
.claude/
└── skills/
    └── complicated-explainer-video/
        └── SKILL.md
README.md
```

Alle Regeln und Arbeitsschritte stehen in `SKILL.md`.

## Verwendung

### In diesem Repository

Claude Code lädt Skills aus `.claude/skills/` automatisch, sobald es in diesem Ordner gestartet wird:

```bash
git clone https://github.com/oalakhali7-prog/Complicated---Explainer.git
cd Complicated---Explainer
claude
```

Danach reicht es, ein Thema zu nennen, etwa „Mach ein Erklärvideo darüber, warum der Himmel blau ist“. Der Skill lässt sich auch direkt mit `/complicated-explainer-video` aufrufen. Ohne Thema schlägt er zehn Ideen vor, aus denen du eine auswählst.

Das gilt genauso für Claude Code im Web: Eine Sitzung mit diesem Repository findet den Skill von selbst.

### Auf anderen Geräten und in anderen Projekten

Damit der Skill überall zur Verfügung steht, nicht nur in diesem Repository, kopierst du den Ordner in dein persönliches Skill-Verzeichnis:

```bash
mkdir -p ~/.claude/skills
cp -r .claude/skills/complicated-explainer-video ~/.claude/skills/
```

Das machst du einmal auf jedem Rechner. Nach einer Änderung am Skill holst du sie mit `git pull` und kopierst den Ordner erneut.

## Was vorhanden sein muss

Der Skill installiert seine Werkzeuge erst während der Arbeit und fragt nach, bevor er Sprachmodelle herunterlädt. Gebraucht werden:

- Node.js für Remotion, React und Three.js
- FFmpeg und ffprobe
- Python für Hilfsskripte
- Zugang zu ElevenLabs: In Cloud-Sitzungen wählst du die Umgebung „complicated-explainer“; ihr Netzwerk-Proxy fügt den Schlüssel ein (Netzwerk-Secret für `api.elevenlabs.io`, Header `xi-api-key`), lokal die Umgebungsvariable `ELEVENLABS_API_KEY`
