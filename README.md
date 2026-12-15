# REACHBACK — Deal explorer

An educational browser demonstration for CMSI 5350, Fall 2026, by Nguyen Phan Anh.

**Live website:** [Try the REACHBACK deal explorer](https://billng2801.github.io/reachback-ml-demo-2026/)

Choose 22 categorical deal attributes or start with an illustrative preset, then run a real random-forest prediction in your browser. No entered deal information is uploaded or saved.

## Scope

The final model has 200 trees and is fitted on 448 historical Salvirt opportunities. Its uncalibrated scores are not guarantees or operational recommendations. New-client win recall is weak at the default cutoff. This repository contains only the website and learned model parameters; it does not include the private course report or raw training records. Anonymized product and seller codes refer to the original dataset, not real visitor products or employees.

The accompanying course evaluation uses nested grouped cross-validation. The browser implementation was checked against Python on 1,565 inputs, including observed rows, sampled combinations, and category edge cases; scores and labels matched exactly. This is implementation verification, not evidence of performance on new businesses.

## Preview

From this repository, run `python3 -m http.server 8765 --directory docs` and open `http://localhost:8765`.

## Credits

Data context: Bohanec / Salvirt. Related research: [Explaining machine learning models in sales predictions](https://doi.org/10.1016/j.eswa.2016.11.010), 2017. The recovered dataset source does not state a license. The website contains an educational model export, not raw deal rows or a licensed dataset release.

Interface, export tooling, and verification were developed with OpenAI ChatGPT/Codex assistance. This standalone demo does not claim the separate course public-release extra credit.
