# Professional AI tools

Ten browser prototypes for specific professions, each with a €25/month pricing hypothesis.

- [TradeScribe](tradescribe/README.md) · Draft a job report and calculate the labour and parts subtotal.
- [HostHero](hosthero/README.md) · Draft answers using your property guide.
- [CoachMate](coachmate/README.md) · Create a timed training plan with one tactical goal.
- [TattooDesk](tattoodesk/README.md) · Turn enquiries into artist consultation briefs.
- [ResellIQ](reselliq/README.md) · Create a listing and calculate estimated proceeds.
- [TutorTwin](tutortwin/README.md) · Turn lesson notes into practice and parent updates.
- [PetPro](petpro/README.md) · Draft a visit update and calculate the charge.
- [WeddingWing](weddingwing/README.md) · Turn an enquiry into a proposal outline and timeline.
- [CareNotes](carenotes/README.md) · Organise a fictional visit into facts and handover items.
- [MenuMargin](menumargin/README.md) · Calculate contribution per item and compare commission scenarios.

## Run locally

Open index.html directly for offline drafts and calculations. For AI drafts, run Ollama locally with gemma3:4b installed, then run python3 serve.py in this folder and open http://127.0.0.1:8766. LOCAL_MODEL selects another installed model. The server sends your entries to the local Ollama instance. Keep test data fictional.
