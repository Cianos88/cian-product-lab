# Bright Mornings

Three subscription ideas for small, cheerful morning rituals.

- [Morning Tail](morning-tail/README.md) · €5/month hypothesis. A morning card starring your dog, with a little humour, encouragement or gratitude.
- [From Me & the Dog](from-me-and-the-dog/README.md) · €10/month hypothesis. A dog card you can send to someone you miss, with a short note in your own words.
- [The Dog Park Post](dog-park-post/README.md) · €5/month hypothesis. A dog of the day, a light caption, and a small good thing from a reader.

## Open the demos

Download or clone the full Product Lab. Open [index.html](index.html) in a browser. Choose a project, then create a card with the sample Bichon or one of your own dog photos. Built-in captions rotate with the date and selected tone. All included captions are original lines, without attributions to real people.

Save the PNG for sharing or download an email draft with the PNG attached. In compatible mail clients, open the .eml draft, enter a recipient and review it before sending.

## Optional local AI

With Python 3 and Ollama installed, start Ollama and run these commands from this directory.

```sh
ollama pull gemma3:4b
python3 serve.py
```

Open http://127.0.0.1:8778 and choose **Draft with local AI**. Set `LOCAL_MODEL` to a different installed model if desired. The request sends only the dog name, date and tone to Ollama on this device. The photo, gift message and reader story remain in the browser.

## Business validation

Prices are hypotheses. Each project has a proposed pilot in its README. The demos create reviewable cards and drafts. Live subscriptions, payments and automatic delivery are future work.

## Sample dog photo

[Bichon frisé blanc.jpg](https://commons.wikimedia.org/wiki/File:Bichon_fris%C3%A9_blanc.jpg) by AnGomPe, dedicated to the public domain under CC0. The demo uses a resized copy and crops it within the card.
