# Run a live model comparison

The ten browser demos analyse inputs locally. This companion runner sends the same synthetic cases to two installed models on local Ollama and exports answers, scoring decisions, token counts and elapsed time.

Run `python3 run_eval.py --baseline MODEL_A --candidate MODEL_B` from this folder. Paste the report's comparison array into Eval Diff. Use evidence token counts and elapsed times as inputs to Model Spend when rates are available.

The scorer uses exact strings or required and excluded phrases. Results measure those specific criteria. Keep generation settings fixed and grow the fixture set before making release decisions. Both models must already be available in Ollama.
