---
name: ielvo-exercise-extractor
description: Extract Grammar & Vocabulary exercises (MCQ, Fill-in-the-blank, Verb Conjugation, Word Form, Sentence Transformation, Short Answer) from IELTS teaching handouts (PDF, DOCX, images, raw text) into a clean, ready-to-upload JSON file matching IELvo's Material Exercise uploader (ielvo-exercise-v1).
---

# IELvo Exercise Extractor (v1)

Convert any IELTS teaching handout (PDF, DOCX, image, or pasted text) into a **strict, valid JSON file** ready for direct upload into IELvo's **Tài liệu -> File bài tập (.json)**.

## Output JSON Schema (`ielvo-exercise-v1`)

Return **pure valid JSON only** (no markdown code fence, no commentary before or after when saving as `.json`):

```json
{
  "schemaVersion": "ielvo-exercise-v1",
  "title": "Unit 03 - Relative Clauses & Collocations",
  "setName": "Grammar & Vocabulary B2-C1",
  "description": "Bài tập thực hành rút gọn mệnh đề quan hệ và collocations học thuật.",
  "exercises": [
    {
      "type": "mcq",
      "prompt": "The policy ___ by the council last month has significantly reduced congestion.",
      "options": ["implementing", "implemented", "which implemented", "was implemented"],
      "answer": "B",
      "explanation": "Mệnh đề quan hệ rút gọn dạng bị động dùng quá khứ phân từ (V3/ed)."
    },
    {
      "type": "fill",
      "prompt": "Governments should take ____ (decisive) action to mitigate climate risks.",
      "answer": "decisive",
      "explanation": "Cần tính từ đứng trước danh từ 'action' (take decisive action)."
    },
    {
      "type": "short",
      "prompt": "Rewrite using a participle clause: Because she was exhausted after the exam, she went straight to bed.",
      "answer": "Exhausted after the exam, she went straight to bed.",
      "explanation": "Lược bỏ 'Because she was' khi hai vế có cùng chủ ngữ."
    }
  ]
}
```

## Extraction Rules

1. Preserve every exercise question from the handout; never skip questions.
2. `"mcq"` requires exactly 4 options (no `"A. "` prefixes) and `"answer"` in `"A"|"B"|"C"|"D"`.
3. `"fill"` uses `____` for blanks and separates multiple accepted answers with `|`.
4. `"short"` is for sentence transformation, rewriting, or short open-ended items.
5. Match any Answer Key included in the handout; if missing, solve accurately.
6. Write short, clear explanations in Vietnamese. Avoid em-dashes, en-dashes, and triple-dashes.
7. Validate pure JSON before outputting (no trailing commas, no unescaped quotes).
