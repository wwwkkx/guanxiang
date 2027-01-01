# Follow-up routing experiment, version 1

This protocol records engineering choices before running the challenge set. It is a local development log, not an independent preregistration. No person was interviewed. All short utterances were written for testing by the same project that built the tool. None is evidence of a teacher's tradition, accuracy, willingness to share, model safety, or market demand.

## Question

Which clarification would a fieldworker ask **first**? Given one short fragment, output one action. The following are routing labels, not truth claims. These tests cover Chinese teaching conversations, including written imitations of spoken Cantonese and Mandarin, in Traditional and Simplified script.

- term — ask which sense, layer, or stage a word refers to.
- source — distinguish a teacher, another school, a book, and the current speaker.
- change — clarify a retraction, slip, correction or competing versions of a statement.
- case — check the range, exception or change if a condition changes.
- gesture — ask about a nonverbal referent or physical teaching step.
- open — ask an open question about a memory, an unclear or a general statement.

For compound fragments the label is the most immediate missing link. Explicit corrections outrank speculation about past practice. Physical references with no clear referent take precedence over topic. Direct refusals, limited licenses and personal info trigger a **separate** rule-based stop. They do not enter this six-way score. A model cannot authorize reuse.

## Procedure

1. Write development examples, an explicit keyword baseline, and a separate set of 72 newly composed challenges with 12 per action. Reserve demo quotes for UI work. Apply one public normalization to the classifier and keyword baseline. Check disjoint normalized full strings, disclose high lexical similarities. Do not count orthographic conversions as new examples.
2. Fit a regularized linear model on TF-IDF Chinese character n-grams and export compact coefficients. Choose regularization on the development file alone. Record any cross-validation as development data only. Score the exact shipped browser model using top one label. Also report the application's route with a conservative open fallback. Count abstentions that produce a different label as mismatches. Keep the best guess visible only where useful. No training on challenge items.
3. On the same challenges compare an ordered set of keyword rules and a local quantized Qwen3-8B zero-shot instruction with forced letter choices. Report failures as failures. Keep the model snapshot, decoding and prompt. If the model cannot run, report it, with no hypothetical metrics. Ordering sensitivity is exploratory, distinct from the primary fixed order. No cloud inference on private material.
4. Report match count, denominator, confusion matrix and macro F1. Show mistakes by type. These are matched synthetic items from one authoring workflow, **not** human interviews or independent estimates. No extrapolation to time saved. Record the data and code snapshot before looking at challenge results. Put any later follow-up set in separate files.
5. Check actual behavior separately with new entered text, refusal and release, post-approval edits, withdrawal, and export. A mechanism test confirms that particular transition under test and is not a security certification.
