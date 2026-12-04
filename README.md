# Lettera

A minimal Bauhaus-inspired word explorer with eight dictionaries and 2,626,203 searchable entries. Run npm run dev, then visit http://127.0.0.1:5173. No installation or build is needed. Run npm test for matching and corpus checks.

## Search

Every letter entered must appear, in any order. Repeated input letters preserve minimum counts. When repeats are disabled, input-letter counts must match exactly. When extra letters are disabled, no other letters are allowed. Accents are folded. All selected entries are searched in a Web Worker. Dictionary ranking uses bilingual topic keywords. All matches can be browsed, sorted and bookmarked. Saved words use localStorage and can be exported to CSV.

## Free local AI

The public site offers Qwen3 0.6B through the pinned WebLLM 0.2.89 runtime. No API key, account or paid inference service is required. Visitors explicitly enable a first download of approximately 350-600 MB (depending on GPU precision); files are cached by the browser when possible. A WebGPU-enabled browser with roughly 1.5-2 GB of free GPU memory is required. Search definitions and interests are processed locally. Only model assets are fetched externally, from Hugging Face and WebLLM's model-library host. The site does not send searches to a remote AI API.

A dedicated module Worker loads the f16 model when available and f32 otherwise. The model reviews the top 16 dictionary matches, using at most 420 definition characters per candidate, and returns up to 8 indices through a constrained JSON schema. The application rejects out-of-range indices, deduplicates results, preserves source definitions and keeps every remaining match available. Local-model ranking quality and speed vary; it is less capable than larger hosted models. Unsupported devices, cancelled downloads, load failures and inference failures retain clearly labeled dictionary keyword ranking. Downloads have progress and cancellation; turning off AI terminates the worker and releases GPU resources. There are no per-request AI charges, though normal device and data costs apply.

WebLLM and Qwen3 use Apache 2.0 licenses. The vendored WebLLM license is in dist/vendor/WEBLLM-LICENSE.txt. Model: https://huggingface.co/Qwen/Qwen3-0.6B . Runtime: https://github.com/mlc-ai/web-llm . Vendored runtime source package: https://registry.npmjs.org/@mlc-ai/web-llm/-/web-llm-0.2.89.tgz .

## Available dictionaries

| Language | Entries | Definition language |
| --- | ---: | --- |
| English | 126,172 | English |
| Italian | 361,525 | Italian |
| Spanish | 751,565 | English |
| German | 327,378 | English |
| French | 363,614 | English |
| Portuguese | 405,873 | English |
| Dutch | 124,478 | English |
| Polish | 165,598 | English |

Only selected dictionaries download. Deselected corpora are released from the search worker. Matching folds accents and case while preserving each word's spelling and capitalization for display. German sharp s remains distinct from ss; ligatures and letters with strokes are not transliterated. Dictionary labels, full meaning views, source links, result counts, saved words and AI prompts identify the language. Non-Italian definitions are in English for consistent topic ranking.

## Dictionary provenance and licenses

English: 126,172 entries from WordNet 3.0 (Copyright 2006 by Princeton University, license in dist/WORDNET-LICENSE.txt) and historical public-domain Webster's Unabridged Dictionary, via https://github.com/adambom/dictionary . Some language is dated.

Italian: 361,525 entries including inflections from Wikizionario contributors, April 2024 extraction, via https://github.com/snizio/italian-wiktionary-parser . Text is available under CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/) and applicable Wiktionary terms. Attribution is available in the interface and definition dialogs. Wiki markup and examples were removed; descriptions are limited to 4,000 characters per entry. Adapted Italian dictionary data is distributed under CC BY-SA 4.0.

Spanish, German, French, Portuguese, Dutch and Polish: English Wiktionary contributors, via the October 2026 Kaikki/Wiktextract extracts. Source text and derived compact dictionary assets are distributed under CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/ . Language-specific sources: https://kaikki.org/dictionary/Spanish/ , https://kaikki.org/dictionary/German/ , https://kaikki.org/dictionary/French/ , https://kaikki.org/dictionary/Portuguese/ , https://kaikki.org/dictionary/Dutch/ , https://kaikki.org/dictionary/Polish/ . Entries include inflections. Senses are combined, whitespace normalized and descriptions limited to 4,000 characters; original headword case and spelling are retained. Individual result links lead to the relevant language section on English Wiktionary, where contributor history is available. The file dist/data/sources.json records original URLs, modification dates and source SHA-256 hashes.

Extraction attribution: Tatu Ylonen. Wiktextract: Wiktionary as Machine-Readable Structured Data. LREC 2022, pp. 1317–1325.

Rebuild the six additional corpora with python scripts/import-dictionaries.py. Pass language codes to rebuild selected corpora, for example python scripts/import-dictionaries.py es de fr. Download caches stay in ignored data-source/. Original English/Italian regeneration remains in scripts/prepare-data.py and preserves the other manifest counts.

Research attribution: Cristiano Ciaccio, Alessio Miaschi and Felice Dell'Orletta. Evaluating Lexical Proficiency in Neural Language Models. ACL 2025. https://aclanthology.org/2025.acl-long.64/

Entries contain only Unicode letters and are at most 32 characters long. Coverage is limited to these source snapshots. Source downloads are ignored; scripts/prepare-data.py produces compressed assets from data-source/english.json and data-source/italian.json.gz. Compressed corpora are committed and loaded once per selected language. Fonts are DM Sans and Manrope from Google Fonts, with system fallbacks.

## Deployment

Live website: https://donato-maragno.github.io/lettera/

GitHub Pages serves the files in dist. Every push to main runs the matching and AI integration tests, then deploys dist using the GitHub Actions workflow in .github/workflows/pages.yml. Actions are pinned to verified commit SHAs. No build, dependency installation, backend, API key or hosting secret is needed. All asset and worker paths are relative, supporting the /lettera/ project URL.

This repository is independent of ChatGPT Sites hosting. Public dictionary and third-party runtime licenses are retained in the website and documented above.
