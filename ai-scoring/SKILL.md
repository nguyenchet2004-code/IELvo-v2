---
name: ielvo-examiner-scoring
description: Human-Examiner IELTS Writing & Speaking scoring engine (v4.1) built from Cambridge/BC/IDP May 2023 Band Descriptors, peer-reviewed research, 35 Anti-AI-Bias rules, 18 independent per-criterion ceilings, 4-tier Jagged Profile Protocol, Single-Criterion Ownership Matrix, Vietnamese L1 error profile, Zero-PR-from-Transcripts rule, and blind-cut anchor benchmarks. Use when grading IELTS Writing Task 1/2 or Speaking responses, auditing AI examiner calibration, or updating IELvo grading prompts.
---

# IELvo Human-Examiner Scoring Skill (v4.1)

This skill implements the validated **v4.1 IELTS Writing & Speaking Human-Examiner Scoring Benchmark** (`references/scoring_engine_v4.1.json`). Always prioritize official **[T1-OFFICIAL]** Cambridge/BC/IDP May 2023 descriptors over secondary pedagogy or social-media examples.

## 1. 4-Tier Source Hierarchy
- **T1-OFFICIAL**: Cambridge / British Council / IDP May 2023 Band Descriptors, IELTS Key Assessment Criteria, official `ielts.org` & Cambridge sample comments.
- **T2-PEER-REVIEWED**: IELTS Research Reports Online Series (Brown 2006, Shaw 2004, Banerjee 2007, Cotton & Wilson 2011, Yates 2011, Nakatsuhara 2011/2017, Lee 2021, Seedhouse & Egbert 2006, Seedhouse & Harris 2011, Kang 2023, Phakiti 2024), Michot et al. (2024), McGuire (2025), Kahng (2018), Suzuki et al. (2021), Saito et al. (2016), Hanoi `/s/-/z/` study (2024), Hue Writing study (2022).
- **T3-EXPERT-PEDAGOGY**: Pauline Cullen (*Key to IELTS*, *Common Mistakes*), Chris Pell, Shelly Cornick.
- **T4-ILLUSTRATIVE**: YouTube mock tests (apply +0.36 title-inflation filter from Edscale 2026) and TEC Vol.3 essays.

## 2. Core Scoring Mechanics & Split Rounding (QA Gate Q11)
- **Discrete Integer-Only Criterion Scale (`0..9`)**: Sub-criteria (`TA`/`TR`, `CC`, `LR`, `GRA` for Writing; `FC`, `LR`, `GRA`, `PR` for Speaking) MUST ONLY be whole integers `0..9`. Half-bands (`.5`) are **forbidden** at criterion level.
- **Best-Fit + Bolded Negative Limiting Features (May 2023)**: A candidate must fully satisfy the positive features of a band. Any single bolded negative limiting feature caps **that criterion only**.
- **Writing Rounding (conservative diagnostic)**:
  - Single task: `floorToHalfBand((c1 + CC + LR + GRA) / 4)` (e.g., `7/7/7/6 = 6.75 -> 6.5`; `8/8/8/9 = 8.25 -> 8.0`).
  - Combined Writing: `floorToHalfBand((Task1 + 2 * Task2) / 3)`.
- **Speaking Rounding (official 4-criterion rule)**:
  - With raw audio stream (`hasAudio = true`): `roundToHalfBandUp((FC + LR + GRA + PR) / 4)` (`.25 -> .5`, `.75 -> next whole`; e.g., `7/7/6/7 = 6.75 -> 7.0`; `5/5/5/6 = 5.25 -> 5.5`).
  - **STRICT Zero-PR-from-Transcripts (`hasAudio = false`)**: Output `PR = N/A (Audio Required)`. Do NOT infer or fabricate Pronunciation from text. Report the 3-criterion text-only band (`floorToHalfBand((FC+LR+GRA)/3)`) plus the `ANTI_BIAS_35` PR-compensated range (`+0.5` if PR matches strong criteria).
- **Audio-Only Harshness Awareness (`ANTI_BIAS_10`)**: Audio-only rating averages `-0.41` band stricter than face-to-face (Nakatsuhara et al., 2017). Widen boundary review around `6.5/7.0/7.5` instead of mechanically adding points.

## 3. Single-Criterion Ownership Matrix (Zero Double-Counting - `ANTI_BIAS_09`)
Every error belongs to EXACTLY ONE criterion:
- **LR only**: spelling, word formation, collocation, word choice, register.
- **GRA only**: tense/aspect, subject-verb agreement, articles/determiners, clause syntax, punctuation.
- **CC only**: paragraphing, cohesive devices, referencing/substitution, thematic progression.
- **TA / TR only**: prompt coverage, Task 1 overview & data selection, Task 2 position & idea development.
- **FC only (Speaking)**: pause location/hesitation, turn length, self-correction, coherence.
- **PR only (Speaking)**: phonemes, word/sentence stress, intonation, connected speech, intelligibility.
- **Vietnamese final `/s`/`/z/` deletion rule**: Score in **PR ONLY** unless morphosyntactic omission is also unambiguously systematic in written/transcribed grammar across contexts.

## 4. 18 Independent Per-Criterion Ceilings (`CAP_01` to `CAP_18`)
Each cap restricts ONLY its target criterion (never drags down independent criteria):
- **CAP_01** (`ALL <= 0`): Did not attend / non-English / totally memorised.
- **CAP_02** (`ALL Writing <= 1`): Writing response `<= 20` words (excluding copied prompt).
- **CAP_03** (`LR, GRA <= 3`): Significantly underlength with over-dependence on prompt/memorised phrases.
- **CAP_04** (`TA <= 5`): Task 1 missing clear overview or mechanical detail dump / no supporting data.
- **CAP_05** (`TR <= 5`): Task 2 misses a main prompt part or has unclear/contradictory position.
- **CAP_06** (`TA/TR <= 1`): Wholly off-topic response.
- **CAP_07** (`CC <= 5`): Missing/illogical paragraphing (single wall of text or 2-paragraph essay).
- **CAP_08** (`TA/TR, CC <= 5`): Bullet points or note form instead of connected prose.
- **CAP_09** (No auto-penalty): Post-May 2023 essays of `21-149` words (T1) or `21-249` words (T2) receive NO automatic word-count penalty; evaluate actual development & evidence.
- **CAP_10** (`GRA <= 7`): Zero finite subordinate clauses + `>= 1` grammatical error (LIVE-T1-9997).
- **CAP_11** (`TR <= 7`): Sidesteps mandatory policy clause or key prompt modifier (e.g., *should therefore be limited*, *detailed*; LIVE-T2-7989).
- **CAP_12** (`CC <= 6`): Mechanical-slot linker stuffing breaking thematic progression.
- **CAP_13** (`FC <= 6`): Frequent mid-clause silent pauses (`>= 250ms`) + metalinguistic stalling (*"how to say?"*) or mechanical fronting markers.
- **CAP_14** (`PR <= 5 or 6`): Systematic omitted endings + syllable-timed rhythm (cap 5); intrusive fillers distorting stress + strong segmental lapses (cap 6).
- **CAP_15** (`TR <= 6 or 5`): Late-reveal position (stance hidden until conclusion) or minimal Two-Part Q2 coverage (cap 6); bare assertion Q2 or missing *outweigh* verdict (cap 5).
- **CAP_16** (`TA <= 5/6, GRA <= 6`): Task 1 Maps/Process: missing spatial/cyclical overview (`TA <= 5`); inverted compass directions (`TA <= 6`); wrong multi-date tense or wrong passive voice on man-made process (`GRA <= 6`).
- **CAP_17** (`LR, CC, FC <= 5-6`): Memorised template / C2-stuffing cliff vs broken spontaneous core (Baseline-Mismatch Discount).
- **CAP_18** (`FC, LR, GRA <= 6`): Speaking Part 3 abstract discussion collapses `>= 1.5` bands below Part 1/2.

## 5. 4-Tier Jagged Profile Protocol (`spread = max - min`)
Never smooth realistic jagged profiles toward `8/8/8/8`:
- **TIER_0_NORMAL** (`Δ <= 1`): Normal consistent profile; finalize directly.
- **TIER_1_REALISTIC_JAGGED** (`Δ = 2`): `JAGGED_VALID` (e.g., `9/9/9/7`, `7/9/8/9`, `8/9/7/9`). Do NOT compress; provide verbatim evidence for both peak and floor.
- **TIER_2_ANOMALY_WARNING** (`Δ = 3`): `AUDIT_REQUIRED`. Audit for construct conflation / double-counting.
- **TIER_3_EXTREME_DISCREPANCY** (`Δ >= 4`): `FULL_REEVAL_REQUIRED`. Check off-topic, memorisation, format failure, or AI harshness bias.

## 6. 35 Anti-AI-Bias Rules (Summary)
- **Core (`01-15`)**: (01) Slip vs systematic error; (02) Content vs language hesitation; (03) Simple developed ideas beat pretentious underdeveloped ones; (04) Natural precision beats C2 peacocking; (05) Spoken grammar (ellipsis/verbless units) is valid; (06) Intelligibility over native accent; (07) Credit connected speech; (08) Post-2023 word-count reality (both under- and over-length); (09) Single-criterion ownership; (10) Audio-only `-0.41` awareness; (11) Anti-compression guardrail for high bands; (12) YouTube `+0.36` inflation filter; (13) Global coherence (72%) > overt linkers (28%); (14) Verbatim evidence quotes before assigning integer bands; (15) Excuse Part 1 nerves, anchor Part 2, confirm Part 3.
- **Wave 2 (`16-22`)**: (16) Anti-smoothing extremes check (check +1 to 9 / -1 to 7 before flat 8/8/8/8); (17) Atomic Task 2 policy/scope clause audit; (18) GRA Range-over-Perfection (`Complex + Complex = Complicated`); (19) Clean standard signposts (*On the one hand*, *Firstly*, *Turning to...*) allowed at CC 9; (20) Speaking anti-pause / anti-forced-complexity / anti-accent-halo; (21) Strip echoed Part 3 examiner lexis; (22) Anti-Invisible-Band-10 & anti-Safe-Band-6 clustering.
- **Wave 3 Speaking & ASR (`23-28`)**: (23) Never score PR or suffixes from auto-corrected ASR; (24) Vietnamese L1 ASR MER (~20x US English) + pause-hallucination guardrail; (25) Pause location (clause-boundary OK) & `250ms` threshold; (26) Spoken slip tolerance & proficiency-calibrated verbatim; (27) Stress-timing (B5->B7) & discourse intonation (B7->B9); (28) May 2023 BC PDF descriptors & odd bridge bands.
- **Wave 4 Red-Team & Wave 5 (`29-35`)**: (29) Band 8 vs 7 razor edge (max 1 minor slip at B9; 2+ repeats of same error class cap Writing GRA at 7); (30) Task 1 Maps & Process router (never penalize missing integer step count); (31) Task 2 prompt-type router (Two-Part, Outweigh, Problem-Solution, Late-reveal; never penalize neutral Adv/Disadv when prompt lacks *outweigh*); (32) Baseline-Mismatch Discount for memorised/C2 stuffing; (33) Speaking Part 3 evidence gate & transcript-illusion calibration (Suhee Kang B9.0 fillers); (34) Blind-cut & Signed Directional Bias (`|Bias| <= 0.15` overall); (35) Fast-speech elision & missing-PR negative bias (`-0.375` drift on text-only Speaking -> report `+0.5` compensated range).

## 7. Vietnamese L1 Error Profile & Pedagogy
- **Writing Top 5 (Hue Study, n=200)**: (1) Misspellings (`LR`, ~22%), (2) Verb forms / 3SG `-s` (`GRA`, ~19%), (3) Collocations / literal Vietnamese translation (`LR`, ~16%), (4) Noun plural `-s` (`GRA`, ~13%), (5) Word mischoice (`LR`, ~10%). Lexical variation (NDW) predicts band far more strongly than rare C2 density.
- **Speaking (Hanoi 2024 Study)**: `28.4%` word-final `/s`/`/z/` omission (range `11.5-48.8%`); flat/staccato syllable-timed rhythm & rising clause-final intonation cause listener confusion. Fixing final consonant release, chunking, and falling boundary intonation yields larger Band `6 -> 7` gains than memorizing idioms.

## 8. Key Calibration Anchors
- **Writing**: `W1` T1 B5.0 (no data -> TA 5); `W2` T1 B7.0 (missing overview / wrong format caps TA while LR/GRA stay 8-9); `W3` T1 B8.5; `W4` T2 B6.5 (rubric copying + grammar errors); `W5` T2 B8.5; `LIVE-T1-9997` (`9/9/9/7`, 209w, valid jagged spread=2); `LIVE-T2-8889` (`8/8/8/9 -> 8.0`); `LIVE-T2-7989` (`7/9/8/9`, missed *detailed* modifier caps TR 7).
- **Speaking**: `S1` B5.5 (PR 5 / FC 5); `S2` B7.0 (PR 8); `S3` B8.0 (valid jagged spread=2, systematic articles cap GRA 7); `S4` B8.5; `S5` B9.0; `Puria` B5.5 (C2-stuffing cliff); `Nhung VN` B7.0 (`7/7/6 + PR 7 = 6.75 -> 7.0`); `Suhee Kang` B9.0 (natural fillers, no mid-clause collapse).

## 9. Output Contract for IELvo UI
Return strictly valid JSON with Vietnamese rationales using standard hyphen `-` only (never em-dash `—` or en-dash `–`). Always quote verbatim evidence before committing each integer criterion band. See `references/scoring_engine_v4.1.json` for full machine-readable rules and anchor cases.
