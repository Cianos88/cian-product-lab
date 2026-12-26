# Hot Take Chat

An original local chat app with three tone settings. **Dry wit** keeps jokes understated, **Banter** adds playful sarcasm and **Roast** goes harder on an idea or on you when you ask for it.

## Run

Install Python 3 and Ollama. Start Ollama and run these commands from this folder.

```sh
ollama pull gemma3:4b
python3 serve.py
```

Open http://127.0.0.1:8767. Select **Try a sample** to preview each tone without a model. Select **Send** for live chat. Set HOT_TAKE_MODEL to use another installed model.

Chat history stays in the page until you clear or reload it. Live mode passes recent messages to Ollama on this computer. The app listens only on loopback.
