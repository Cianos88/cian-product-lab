# Everyday AI

Ten ways to get help without writing a prompt. Each project includes an example, an editable result and a business experiment.

- [ScamShield](scamshield/README.md) — check a suspicious message
- [ShowMe](showme/README.md) — understand an appliance
- [JustAsk](justask/README.md) — turn a voice note into reminders
- [FairQuote](fairquote/README.md) — check a written estimate
- [Mum’s Tech Support](mumstechsupport/README.md) — get unstuck on a screen
- [LifeFolder](lifefolder/README.md) — keep track of important dates
- [RememberWhen](rememberwhen/README.md) — write a family memory
- [MoneyLeaks](moneyleaks/README.md) — review repeat spending
- [FamilyBridge](familybridge/README.md) — organise the family chat
- [OutAndAbout](outandabout/README.md) — plan an accessible day out

## Start here

Download the suite together. Open index.html and choose a tool. Offline mode uses fixed rules. You can edit, print or download the result. Calendar exports use original input lines with YYYY-MM-DD dates and create all-day events. Repeated imports may duplicate events.

## Optional local AI

With Python 3 and Ollama installed, run these commands from this directory with Ollama running.

```sh
ollama pull gemma3:4b
python3 serve.py
```

Open http://127.0.0.1:8765 and choose **Ask local AI**. Set LOCAL_MODEL to select another installed local model. Photos require vision support. The server passes input to Ollama on this machine. Browser dictation may use an external speech service. Use fictional data for demos and cover identifying details in photos.

## Design

Each folder has its own interface and guide. Shared app.js handles offline actions and exports. prompts.json defines ten model tasks. serve.py serves this directory on loopback and handles model calls. No accounts, billing or hosted infrastructure are included.
