# Automation Lab

Six small business automation prototypes. Open index.html directly for the offline demos. For AI drafts, run python3 serve.py with Ollama and gemma3:4b running locally, then open http://127.0.0.1:8771. Use fictional sample records. Scheduled runs, integrations and billing are future work.

- [NoShow Desk](noshow-desk/README.md)
- [Return Reason](return-reason/README.md)
- [JobClose](jobclose/README.md)
- [Stock Chase](stock-chase/README.md)
- [Meter Round](meter-round/README.md)
- [Hire Return](hire-return/README.md)

## Operate a review

Import a small .txt file using the sample row format. Scheduled reviews run on the current text while the tab is open. Approval stores the latest approved review in this browser and JSON export lets staff transfer it to another system. Use fictional inputs. Browser storage is persistent. Billing and external integrations remain future work.

## Run jobs with the browser closed

From this folder, run `node runner.cjs jobs.example.json` to write six JSON reports to review-queue. Add `--watch` to scan once per minute while the runner is active. Copy jobs.example.json to jobs.local.json and point the entries at your own local text files. Only run one watcher per queue.

Reports are replaced atomically when findings change and remain marked for review. The runner does not send messages, submit orders or run after the computer is turned off. Keep private source files outside the Git checkout.
