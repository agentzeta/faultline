# Reproduce the experiment

## Offline first

Use Node 24 and a recent Python 3. Unpack the archive in a directory your terminal can read. Start in the folder containing replay.mjs.

```sh
node replay.mjs
node span.mjs
cd python
python3 -m unittest -q
python3 reproduce.py
cd ..
```

Each JavaScript output line gives run, document count, historical matches, stricter matches, failed IDs, quote count, exposure by group, strong parser hits and lexical hits. The script compares the saved audit digest, hits, quotation count and selected dollar totals for the exported pair. It also checks the saved smoke documents. The last list contains the 12 changed status labels. The locality command prints per-order positions. Python writes local reports beneath python/runs and asserts 4 and 17 exact imports. Neither replay sends a model request.

## Start the web console

```sh
cd web
npm ci
npm test
npm run lint
npm run build
npm run dev
```

Open http://127.0.0.1:3000 and recompute controls. For new inference, stop the server, configure SUBQ_API_KEY in a private local web/.env file and restart. Check provider pricing and quota. Never include private files in the project or expose this development server to the internet. Use only synthetic records.

1. Select Supply & M&A, Demo, 19, low, 32000. Confirm 469 documents and 32 orders. The initial portfolio may show the reference answers.
2. Run Live SubQ Savant 1.4 once. Wait for stop and the stream end. Export the response, audit and usage before another attempt.
3. In Intervention, run the live comparison. Preserve both conditions via the artifacts ZIP. A missing baseline may trigger an additional request. Keep new runs in a separate directory.
4. Inspect PO-1001 and PO-1003 before comparing aggregate scores. An incomplete stream or invalid JSON receives no score. Do not repair model responses to improve results.
5. To experiment with new exports, work in a disposable copy. The archived replay asserts historical outcomes. For a new pair, replace the paired artifact folders there and remove the final 12-flip assertion. Record any changes to prompts, model, generator and scoring.

## Alternate Python route

From python, run `python3 run.py --scale demo --live --open` for the separate opaque-ID benchmark. Enter credentials at the hidden prompt only. A fresh invocation uses its own prompt and output budget. An API run will not reproduce Playground sampling exactly. For manual use start a fresh Playground thread, replace the system text with the generated system file and send the full prompt as a single message. Save the exact response and usage before copying. Keep the truth file local.

## Present the replay

Open index.html locally. Use left and right arrows. After the fourth screen, scroll to Inspect both suppliers. Switch PO-1001 to Changed notice, then compare PO-1003. Return to the remaining slides. The replay reads saved outputs and never requests a key.
