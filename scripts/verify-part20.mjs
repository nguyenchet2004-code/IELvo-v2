import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(import.meta.dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    console.error(`  FAIL  ${name}\n        ${err.stack || err.message}`);
    process.exitCode = 1;
  }
}

console.log('1) Syntax Verification');
test('sw.js parses cleanly', () => {
  new vm.Script(sw, { filename: 'sw.js' });
});

test('all inline <script> blocks in index.html parse cleanly', () => {
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m;
  let count = 0;
  while ((m = re.exec(html)) !== null) {
    const attrs = m[1] || '';
    if (/\bsrc\s*=/i.test(attrs)) continue;
    count++;
    new vm.Script(m[2], { filename: `index.html#inline-${count}` });
  }
  assert.ok(count >= 2, `Expected at least 2 inline script blocks, got ${count}`);
  console.log(`        (compiled ${count} inline script blocks)`);
});

console.log('\n2) DOM, CSS, CDN & Hygiene Checks');
test('sw.js cache version bumped to >= v12 with optional CDN shell', () => {
  const m = sw.match(/CACHE_NAME\s*=\s*'ielvo-v2-shell-v(\d+)'/);
  assert.ok(m && Number(m[1]) >= 12, `Expected sw.js CACHE_NAME >= v12, got ${m ? m[0] : 'none'}`);
  assert.match(sw, /animejs@5\.1\.0/);
  assert.match(sw, /dompurify\/3\.2\.5/);
  assert.match(sw, /jszip\/3\.10\.1/);
});

test('CDN libraries DOMPurify & JSZip included with crossorigin="anonymous"', () => {
  assert.match(html, /dompurify\/3\.2\.5\/purify\.min\.js[^>]*crossorigin="anonymous"/i);
  assert.match(html, /jszip\/3\.10\.1\/jszip\.min\.js[^>]*crossorigin="anonymous"/i);
});

test('all required Part 20 IDs exist in index.html', () => {
  const requiredIds = [
    'global-drop-overlay',
    'modal-resume-draft',
    'btn-draft-resume',
    'btn-draft-restart',
    'btn-passage-sans',
    'btn-passage-serif',
    'imp-dup-strategy',
    'folder-input',
    'ft-folder-input',
    'btn-imp-pick-files',
    'btn-imp-pick-folder',
    'btn-ft-pick-files',
    'btn-ft-pick-folder',
    'mat-dropzone',
    'mat-form-folder',
    'mat-dup-strategy',
    'mat-staged-list',
    'btn-mat-pick-files',
    'btn-mat-pick-folder',
    'btn-mat-clear-staged'
  ];
  for (const id of requiredIds) {
    assert.ok(html.includes(`id="${id}"`), `Missing id="${id}"`);
  }
});

test('all required Part 20 CSS selectors exist in index.html', () => {
  for (const sel of ['body.contrast-sepia', 'body.exam-passage-serif', 'mark.ielts-hl', 'mark.ielts-hl-has-note', '.inspera-table-wrap', '.exam-missing-img-note']) {
    assert.ok(html.includes(sel), `Missing CSS selector ${sel}`);
  }
});

test('only one function normalizeAns declaration exists (no shadowing)', () => {
  const matches = html.match(/function\s+normalizeAns\s*\(/g) || [];
  assert.equal(matches.length, 1, `Expected exactly 1 function normalizeAns declaration, found ${matches.length}`);
});

test('no duplicate HTML id attributes introduced among Part 20 IDs', () => {
  const checkIds = ['global-drop-overlay', 'modal-resume-draft', 'mat-dropzone', 'mat-form-folder', 'mat-dup-strategy', 'imp-dup-strategy', 'btn-passage-sans', 'btn-passage-serif', 'folder-input', 'ft-folder-input'];
  for (const id of checkIds) {
    const count = (html.match(new RegExp(`id="${id}"`, 'g')) || []).length;
    assert.equal(count, 1, `Expected id="${id}" to appear once, found ${count}`);
  }
});

console.log('\n3) Pure Core Engine Unit Tests (__IELVO_CORE__)');
const startIdx = html.indexOf('/* IELVO_CORE_START */');
const endIdx = html.indexOf('/* IELVO_CORE_END */');
assert.ok(startIdx > 0 && endIdx > startIdx, 'Could not find IELVO_CORE markers in index.html');
const coreSource = html.slice(startIdx, endIdx);
const sandbox = { window: {} };
sandbox.window = sandbox;
vm.runInNewContext(coreSource, sandbox, { filename: 'ielvo-core.js' });
const core = sandbox.window.__IELVO_CORE__;
assert.ok(core, '__IELVO_CORE__ was not exported');

test('normalizeAnswerToken handles curly quotes, spacing, and edge punctuation', () => {
  assert.equal(core.normalizeAnswerToken('  \u201cHello,   World!\u201d  '), 'hello, world');
  assert.equal(core.normalizeAnswerToken('it\u2019s fine.'), "it's fine");
});

test('expandAcceptedAnswers handles parentheses, pipes, dates, and "or more"', () => {
  assert.deepEqual(new Set(core.expandAcceptedAnswers('(the) ground crew')), new Set(['the ground crew', 'ground crew']));
  assert.deepEqual(new Set(core.expandAcceptedAnswers('animal(s)')), new Set(['animal', 'animals']));
  assert.deepEqual(new Set(core.expandAcceptedAnswers('29(th)')), new Set(['29', '29th']));
  assert.deepEqual(new Set(core.expandAcceptedAnswers('colo(u)r')), new Set(['color', 'colour']));
  assert.ok(core.expandAcceptedAnswers('parking | car park').includes('parking'));
  assert.ok(core.expandAcceptedAnswers('parking | car park').includes('car park'));
  assert.deepEqual(Array.from(core.expandAcceptedAnswers('23/07/1970')), ['23/07/1970']);
  assert.deepEqual(Array.from(core.expandAcceptedAnswers('10 or more')), ['10 or more']);
});

test('checkAnswer supports parentheticals, TFNG/YNNG shorthand, leading letters, multi-select, and protects dates', () => {
  assert.equal(core.checkAnswer('ground crew', '(the) ground crew'), true);
  assert.equal(core.checkAnswer('the ground crew', '(the) ground crew'), true);
  assert.equal(core.checkAnswer('animals', 'animal(s)'), true);
  assert.equal(core.checkAnswer('animal', 'animal(s)'), true);
  assert.equal(core.checkAnswer('29th', '29(th)'), true);
  assert.equal(core.checkAnswer('29', '29(th)'), true);
  assert.equal(core.checkAnswer('colour', 'colo(u)r'), true);
  assert.equal(core.checkAnswer('car park', 'parking | car park'), true);
  assert.equal(core.checkAnswer('23', '23/07/1970'), false);
  assert.equal(core.checkAnswer('1970', '23/07/1970'), false);
  assert.equal(core.checkAnswer('23/07/1970', '23/07/1970'), true);
  assert.equal(core.checkAnswer('10', '10 or more'), false);
  assert.equal(core.checkAnswer('10 or more', '10 or more'), true);
  assert.equal(core.checkAnswer('B. Solar power', 'B'), true);
  assert.equal(core.checkAnswer('T', 'TRUE'), true);
  assert.equal(core.checkAnswer('NG', 'NOT GIVEN'), true);
  assert.equal(core.checkAnswer('Y', 'YES'), true);
  assert.equal(core.checkAnswer(['c', 'a'], ['A', 'C'], true), true);
  assert.equal(core.checkAnswer(['a', 'b'], ['A', 'C'], true), false);
});

test('resolvePaintSegments flattens overlaps (newer wins) and coalesces adjacent spans', () => {
  const segs = core.resolvePaintSegments([
    { id: 'h1', startOffset: 0, endOffset: 10, color: 'yellow', createdAt: '2026-01-01T00:00:01Z' },
    { id: 'h2', startOffset: 4, endOffset: 8, color: 'pink', note: 'key', createdAt: '2026-01-01T00:00:02Z' },
    { id: 'h3', startOffset: 20, endOffset: 15, color: 'green', createdAt: '2026-01-01T00:00:03Z' } // invalid
  ]);
  assert.equal(segs.length, 3);
  assert.deepEqual(
    JSON.parse(JSON.stringify(segs.map(s => [s.startOffset, s.endOffset, s.highlightId, s.color]))),
    [
      [0, 4, 'h1', 'yellow'],
      [4, 8, 'h2', 'pink'],
      [8, 10, 'h1', 'yellow']
    ]
  );
  assert.equal(segs[1].note, 'key');
});

test('stripLocatorMarks removes clean and damaged locator markers', () => {
  assert.equal(core.stripLocatorMarks('The {[climate changed rapidly][7]} in 1990.'), 'The climate changed rapidly in 1990.');
  assert.equal(core.stripLocatorMarks('Also {[damaged marker][12}} here.'), 'Also damaged marker here.');
});

test('sanitizeExamHtml fallback strips scripts, iframes, and inline event handlers', () => {
  const dirty = '<p onclick="evil()">Safe</p><script>alert(1)</script><iframe src="https://bad"></iframe><img src="x" onerror="boom()">';
  const clean = core.sanitizeExamHtml(dirty);
  assert.ok(!/<script/i.test(clean));
  assert.ok(!/<iframe/i.test(clean));
  assert.ok(!/onclick|onerror/i.test(clean));
  assert.ok(clean.includes('Safe'));
});

test('computeContentHash is deterministic, case/space-insensitive, and collision-resistant on sample inputs', () => {
  const a = core.computeContentHash(['Reading Test', 'Hello   World']);
  const b = core.computeContentHash(['reading test', 'hello world']);
  const c = core.computeContentHash(['reading test', 'hello mars']);
  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.match(a, /^[0-9a-f]{16}$/);
});

test('isIgnoredSystemFile filters macOS and Windows metadata junk', () => {
  assert.equal(core.isIgnoredSystemFile('__MACOSX/test/._a.mp3'), true);
  assert.equal(core.isIgnoredSystemFile('cam19/.DS_Store'), true);
  assert.equal(core.isIgnoredSystemFile('cam19/Thumbs.db'), true);
  assert.equal(core.isIgnoredSystemFile('cam19/part1.mp3'), false);
});

test('findMatchingMediaEntry resolves all 6 fallback tiers', () => {
  const entries = [
    { normalizedPath: 'pack/test1/media/part1.mp3', basename: 'part1.mp3' },
    { normalizedPath: 'bundle/output/media/special/part2.mp3', basename: 'part2.mp3' },
    { normalizedPath: 'pack/test-abc/audio/clip.mp3', basename: 'clip.mp3' },
    { normalizedPath: 'sub/only.mp3', basename: 'only.mp3' },
    { normalizedPath: 'deep/unique_global.mp3', basename: 'unique_global.mp3' }
  ];
  // 1. Exact
  assert.equal(core.findMatchingMediaEntry('pack/test1/media/part1.mp3', '', '', entries).basename, 'part1.mp3');
  // 2. Relative to JSON dir
  assert.equal(core.findMatchingMediaEntry('media/part1.mp3', 'pack/test1', '', entries).normalizedPath, 'pack/test1/media/part1.mp3');
  // 3. Suffix
  assert.equal(core.findMatchingMediaEntry('output/media/special/part2.mp3', '', '', entries).basename, 'part2.mp3');
  // 4. testId + basename
  assert.equal(core.findMatchingMediaEntry('elsewhere/clip.mp3', '', 'test-abc', entries).basename, 'clip.mp3');
  // 5. Subtree unique basename
  assert.equal(core.findMatchingMediaEntry('other/only.mp3', 'sub', '', entries).basename, 'only.mp3');
  // 6. Global unique basename
  assert.equal(core.findMatchingMediaEntry('missing/unique_global.mp3', 'nope', 'nope', entries).basename, 'unique_global.mp3');
});

test('parseCatalogFile parses CSV and JSON catalogs', () => {
  const csvMap = core.parseCatalogFile('catalog.csv', 'id,clean_title,collection\nt1,"Cam 19, Test 1",Cambridge 19');
  assert.equal(csvMap.t1.clean_title, 'Cam 19, Test 1');
  const jsonMap = core.parseCatalogFile('catalog.json', JSON.stringify({ tests: [{ original_id: 't2', title: 'Vol 4 Test 2' }] }));
  assert.equal(jsonMap.t2.title, 'Vol 4 Test 2');
});

test('adaptExternalIeltsJson converts OpenIeltsTest JSON into IELvo format', () => {
  const openTest = {
    id: 'open-r1',
    skill: 'reading',
    title: 'Sample {[Passage][1]}',
    durationMinutes: 60,
    sections: [{
      sectionNumber: 1,
      title: 'Part 1',
      instructions: 'Answer questions 1-2',
      passageText: 'A  First paragraph {[evidence][1]}.\n\nB  Second paragraph.',
      questions: [
        { key: '1', displayNumber: '1', kind: 'tfng', prompt: 'Sky is blue.', options: ['TRUE','FALSE','NOT GIVEN'], explanation: 'See {[para 1][1]}.' },
        { key: '2', displayNumber: '2', kind: 'fill_blank', prompt: 'Write one word: ____', options: [] }
      ]
    }],
    answers: { '1': 'TRUE', '2': 'animal(s)' }
  };
  const adapted = core.adaptExternalIeltsJson(openTest, 'fallback');
  assert.equal(adapted.length, 1);
  assert.equal(adapted[0].module, 'reading');
  assert.equal(adapted[0].title, 'Sample Passage');
  assert.equal(adapted[0].parts[0].paragraphs.length, 2);
  assert.equal(adapted[0].parts[0].paragraphs[0].label, 'A');
  assert.equal(adapted[0].parts[0].paragraphs[0].text, 'First paragraph evidence.');
  assert.equal(adapted[0].parts[0].blocks[0].questions[1].answer, 'animal(s)');
  assert.equal(core.checkAnswer('animals', adapted[0].parts[0].blocks[0].questions[1].answer), true);
});

test('adaptExternalIeltsJson handles snake_case IELTS-OPEN Reading JSON with rich HTML & mixed question types', () => {
  const raw = {
    id: 'snake-r1',
    skill: 'reading',
    title: 'Reef Fish Study',
    sections: [{
      section_number: 1,
      title: 'Passage 1',
      instructions: 'Questions 1-3',
      passage_html: '<h2>Reef Fish</h2><p>Coral reefs shelter fish.</p><table><tr><th>Zone</th><th>Count</th></tr><tr><td>Shallow</td><td>42</td></tr></table><script>evil()</script>',
      image_paths: ['media/reef-map.png'],
      questions: [
        { number: 1, question_type: 'TRUE_FALSE_NOT_GIVEN', prompt: 'Coral reefs shelter fish.', options: [], metadata: { explanation: 'Paragraph 1 confirms.' } },
        { number: 2, question_type: 'FILL_IN_THE_BLANK', prompt: 'Shallow zone count is ___.', options: [] },
        { number: 3, question_type: 'MULTIPLE_CHOICE_MANY', prompt: 'Choose TWO factors.', options: ['A. Light', 'B. Depth', 'C. Noise'] }
      ]
    }],
    answers: { '1': 'TRUE', '2': '42', '3': ['A', 'C'] },
    media_files: [{ local_path: 'media/reef-map.png', media_type: 'image' }]
  };
  const adapted = core.adaptExternalIeltsJson(raw, 'fallback');
  assert.equal(adapted.length, 1);
  assert.equal(adapted[0].module, 'reading');
  const part = adapted[0].parts[0];
  assert.match(part.passageHtml, /<table>/);
  assert.doesNotMatch(part.passageHtml, /<script>/);
  assert.equal(part.paragraphs.length, 0, 'Rich HTML should keep paragraphs empty so passageHtml renders directly');
  assert.deepEqual(part.imagePaths, ['media/reef-map.png']);
  assert.equal(part.blocks[0].kind, 'standard_list');
  assert.equal(part.blocks[0].questions[0].prompt, 'Coral reefs shelter fish.');
  assert.equal(part.blocks[0].questions[0].type, 'tfng');
  assert.equal(part.blocks[0].questions[2].type, 'multi_select');
  assert.equal(core.checkAnswer('C,A', part.blocks[0].questions[2].answer, true), true);
  assert.equal(adapted[0].mediaFiles.length, 1);
});

test('adaptExternalIeltsJson handles snake_case IELTS-OPEN Listening JSON with audio_path, audio_script & array answers', () => {
  const raw = {
    id: 'snake-l1',
    exam_skill: 'listening',
    exam_title: 'Harbour Tour Booking',
    duration_minutes: 30,
    sections: [{
      part_number: 1,
      heading: 'Part 1: Tour Notes',
      direction: 'Questions 1-2',
      passage_html: '<p>Harbour tour meets at {{1}}.</p>',
      audio_path: 'media/part1.wav',
      audio_script: 'Guide: Welcome to the harbour tour.\nVisitor: Thank you.',
      questions: [
        { number: 1, type: 'completion', question: 'Meeting point: ____' },
        { number: 2, type: 'single_choice', stem: 'Departure time?', options: [{ label: 'A', text: '9am' }, { label: 'B', text: '10am' }] }
      ]
    }],
    answer_key: [
      { number: 1, answer: 'Pier 4' },
      { number: 2, correct_answer: 'B' }
    ]
  };
  const adapted = core.adaptExternalIeltsJson(raw, 'fallback');
  assert.equal(adapted.length, 1);
  assert.equal(adapted[0].module, 'listening');
  assert.equal(adapted[0].durationMinutes, 30);
  const part = adapted[0].parts[0];
  assert.equal(part.audioPath, 'media/part1.wav');
  assert.equal(part.transcript.length, 2);
  assert.equal(part.blocks[0].kind, 'standard_list');
  assert.equal(part.blocks[0].questions[0].answer, 'Pier 4');
  assert.equal(part.blocks[0].questions[1].type, 'mcq');
  assert.equal(part.blocks[0].questions[1].answer, 'B');
  assert.deepEqual(part.blocks[0].questions[1].options, ['A. 9am', 'B. 10am']);
});

test('formatStorageError returns Vietnamese guidance for QuotaExceededError', () => {
  const err = Object.assign(new Error('storage quota exceeded'), { name: 'QuotaExceededError' });
  const msg = core.formatStorageError(err);
  assert.match(msg, /Offline/i);
  assert.match(msg, /đầy/i);
});

test('part switching is decoupled from Listening audio playback', () => {
  const navStart = html.indexOf("document.getElementById('inspera-part-nav').addEventListener('click'");
  assert.ok(navStart > 0, 'Missing #inspera-part-nav click handler');
  const navSlice = html.slice(navStart, navStart + 1200);
  assert.ok(!navSlice.includes('playListeningPlaylistAt('), '#inspera-part-nav click handler must not call playListeningPlaylistAt');
  assert.ok(html.includes('opts && opts.syncPartTab === true'), 'playListeningPlaylistAt must gate activePartIdx auto-switch behind opts.syncPartTab === true');
});

test('audio pipeline normalizes M4A MIME types and handles fallback timeout/autoplay', () => {
  assert.ok(html.includes('function normalizeAudioMimeType('), 'Missing normalizeAudioMimeType');
  assert.ok(html.includes('function makePlayableBlobUrl('), 'Missing makePlayableBlobUrl');
  assert.ok(html.includes("'audio/x-m4a'") && html.includes("'audio/mp4'"), 'Missing audio/x-m4a -> audio/mp4 mapping');
  assert.ok(html.includes('audioEl._candTimer = setTimeout'), 'Missing per-candidate timeout in attachAudioWithFallback');
  assert.ok(html.includes('if (shouldAutoPlay) triggerAutoPlay(false)'), 'Missing autoplay retry on fallback candidates');
});

test('renderListeningPart handles Cam 6-11 schema variants safely', () => {
  assert.ok(html.includes('function getQuestionPrompt('), 'Missing getQuestionPrompt helper');
  assert.ok(html.includes('function getBankItemLabel('), 'Missing getBankItemLabel helper');
  assert.ok(html.includes('function parseOptionEntry('), 'Missing parseOptionEntry helper');
  assert.ok(html.includes('Array.isArray(block.columns) ? block.columns'), 'Missing table_fill block.columns fallback');
  assert.ok(html.includes('Array.isArray(sec?.bullets) ? sec.bullets'), 'Missing notes_fill sec.bullets fallback');
  assert.ok(html.includes("console.error('[renderBlock]'"), 'Missing per-block try/catch in renderListeningPart');
});

test('Gemini AI settings sync via cloud map and hydrate before student/teacher grading', () => {
  assert.ok(html.includes("[STORAGE_KEYS.SETTINGS]: 'ai_settings'"), 'SETTINGS must be in CLOUD_SYNC_KEY_MAP');
  assert.ok(html.includes('function canPushCloudKey('), 'Missing manager-only push guard canPushCloudKey');
  assert.ok(html.includes('function hydrateAiSettingsFromStorage('), 'Missing hydrateAiSettingsFromStorage');
  const refreshIdx = html.indexOf('function refreshAppStateAfterCloudSync()');
  assert.ok(refreshIdx > 0, 'Missing refreshAppStateAfterCloudSync');
  assert.ok(html.slice(refreshIdx, refreshIdx + 400).includes('hydrateAiSettingsFromStorage()'), 'refreshAppStateAfterCloudSync must hydrate AI settings');
});

test('Teacher Writing/Speaking review modals have unlimited AI grading, Push to Gemini, and send toggle', () => {
  for (const id of [
    'id="wr-rev-ai-panel"', 'id="btn-wr-rev-ai-grade"', 'id="btn-wr-rev-push-gemini"',
    'id="btn-wr-rev-apply-ai-scores"', 'id="wr-rev-send-ai-chk"', 'id="wr-rev-student-ai-view"',
    'id="sp-rev-ai-panel"', 'id="btn-sp-rev-ai-grade"', 'id="btn-sp-rev-push-gemini"',
    'id="btn-sp-rev-apply-ai-scores"', 'id="sp-rev-send-ai-chk"', 'id="sp-rev-student-ai-view"'
  ]) {
    assert.ok(html.includes(id), `Missing ${id}`);
  }
  assert.ok(html.includes('sendAiToStudent'), 'Missing sendAiToStudent flag persistence');
});

test('Deletable activity/history controls exist across Classroom, Materials, and History', () => {
  for (const marker of [
    'id="cls-grading-class-filter"',
    'id="btn-cls-clear-filtered-subs"',
    'id="btn-cls-clear-assigns"',
    'data-del-sub=',
    'data-del-mat-sub=',
    'data-mat-grade-del-sub=',
    'data-delete-history='
  ]) {
    assert.ok(html.includes(marker), `Missing ${marker}`);
  }
});

test('Double-click inline rename supports material sets, materials, books, tests, and cloud sync', () => {
  assert.ok(html.includes("TEST_RENAMES: 'lexi_mock_test_renames_v1'"), 'Missing TEST_RENAMES storage key');
  assert.ok(html.includes("[STORAGE_KEYS.TEST_RENAMES]: 'test_renames'"), 'TEST_RENAMES must be in CLOUD_SYNC_KEY_MAP');
  for (const fn of ['startInlineRename', 'renameTestBook', 'renameTestItem', 'renameFullTestItem', 'renameMaterialSet', 'renameMaterialItem']) {
    assert.ok(html.includes(`function ${fn}(`), `Missing ${fn}`);
  }
  assert.ok(html.includes('data-rename-mat-set='), 'Missing material set rename attribute');
  assert.ok(html.includes('data-rename-mat-id='), 'Missing material rename attribute');
  assert.ok(html.includes('data-rename-book='), 'Missing test book rename attribute');
  assert.ok(html.includes('data-rename-test='), 'Missing test rename attribute');
  assert.ok(html.includes('data-rename-unit='), 'Missing unit rename attribute');
});

test('Writing 2-mode picker and count-up practice stopwatch are wired', () => {
  assert.ok(html.includes('id="modal-writing-mode"'), 'Missing #modal-writing-mode');
  assert.ok(html.includes('id="btn-pick-wr-practice"'), 'Missing #btn-pick-wr-practice');
  assert.ok(html.includes('id="btn-pick-wr-exam"'), 'Missing #btn-pick-wr-exam');
  assert.ok(html.includes('function isWritingPracticeStopwatch('), 'Missing isWritingPracticeStopwatch');
  assert.ok(html.includes("writingMode: 'exam'"), 'Missing state.writingMode');
});

test('Writing Task 1 lazy charts, clean Task 2 cards, and accurate topic classifier exist', () => {
  assert.ok(html.includes('function hydrateLazyWritingCharts('), 'Missing hydrateLazyWritingCharts');
  assert.ok(html.includes('data-lazy-wr-chart='), 'Missing lazy Task 1 chart placeholder');
  assert.ok(html.includes('function cleanWritingTask2Prompt('), 'Missing cleanWritingTask2Prompt');
  assert.ok(html.includes('function summarizeWritingTask2Title('), 'Missing summarizeWritingTask2Title');
  assert.ok(html.includes('function classifyWritingTask2Topic('), 'Missing classifyWritingTask2Topic');
  assert.ok(html.includes("fullPreview: isT2"), 'Task 2 cards must render fullPreview without line-clamp-3');
  assert.ok(html.includes("const wTopic = isT2 ? classifyWritingTask2Topic("), 'Task 1 must not show Task 2 topic badge');
  assert.ok(!html.includes("const explicit = (text || '').match(/(?:topic|chủ đề|theme)\\s*[:\\-]\\s*([^\\n]{2,45})/i);"), 'Broken topic regex must be gone');
});

test('AI key sync, Speaking real-audio hydration, and student Writing AI buttons are wired', () => {
  assert.ok(html.includes('async function ensureGeminiKeyReady()'), 'Missing ensureGeminiKeyReady');
  assert.ok(html.includes('async function syncManagerAiSettingsToCloudIfNeeded('), 'Missing syncManagerAiSettingsToCloudIfNeeded');
  assert.ok(html.includes('function getGeminiSafeAudioMime('), 'Missing getGeminiSafeAudioMime');

  const loadBlobStart = html.indexOf('async function loadAudioBlobFromDB(');
  const loadBlobSlice = html.slice(loadBlobStart, loadBlobStart + 3500);
  assert.ok(loadBlobSlice.includes('fetchGoogleDriveBlobViaScript'), 'loadAudioBlobFromDB must call fetchGoogleDriveBlobViaScript for Drive recordings');

  const spSingleStart = html.indexOf('async function gradeSingleSpeakingQuestionWithAI(');
  const spOverallStart = html.indexOf('async function gradeSpeakingWithAI(');
  const spSingleSlice = html.slice(spSingleStart, spOverallStart);
  const spOverallSlice = html.slice(spOverallStart, spOverallStart + 4500);
  assert.ok(spSingleSlice.includes('resolveRecordingBlob') && spSingleSlice.includes('getGeminiSafeAudioMime'), 'gradeSingleSpeakingQuestionWithAI must hydrate audio blobs and normalize MIME');
  assert.ok(spOverallSlice.includes('resolveRecordingBlob') && spOverallSlice.includes('getGeminiSafeAudioMime'), 'gradeSpeakingWithAI must hydrate audio blobs and normalize MIME');

  // Verify none of the 4 Writing AI buttons carry manager-only
  const wrBtnMatches = html.match(/<button[^>]*id="btn-ai-grade-writing"[^>]*>/g) || [];
  assert.equal(wrBtnMatches.length, 2, `Expected 2 #btn-ai-grade-writing buttons, found ${wrBtnMatches.length}`);
  wrBtnMatches.forEach(tag => assert.ok(!/\bmanager-only\b/.test(tag), `Student button must not be manager-only: ${tag}`));

  const modalBtnMatches = html.match(/<button[^>]*id="btn-modal-ai-grade"[^>]*>/g) || [];
  assert.equal(modalBtnMatches.length, 1, `Expected 1 #btn-modal-ai-grade button, found ${modalBtnMatches.length}`);
  modalBtnMatches.forEach(tag => assert.ok(!/\bmanager-only\b/.test(tag), `Modal Writing AI button must not be manager-only: ${tag}`));

  const resWrBtnMatches = html.match(/<button[^>]*data-res-grade-wr="[^"]*"[^>]*>/g) || [];
  assert.equal(resWrBtnMatches.length, 1, `Expected 1 [data-res-grade-wr] button, found ${resWrBtnMatches.length}`);
  resWrBtnMatches.forEach(tag => assert.ok(!/\bmanager-only\b/.test(tag), `Results Writing AI button must not be manager-only: ${tag}`));
});

test('v18 features: AI permission gate, universal deletes, scroll/jitter, watermark, branding, sort, criteria, verbatim, dynamic Listening timer', () => {
  const lexivo = fs.readFileSync(path.join(ROOT, 'lexivo.html'), 'utf8');
  assert.ok(sw.includes("const CACHE_NAME = 'ielvo-v2-shell-v18'"), 'sw.js must be bumped to v18');

  // 1. Student AI grading permission gate
  assert.ok(html.includes('function canCurrentUserUseAiGrading('), 'Missing canCurrentUserUseAiGrading');
  assert.ok(html.includes('data-toggle-stu-ai'), 'Missing teacher per-student AI toggle');
  assert.ok(html.includes('allowAiGrading'), 'Missing allowAiGrading flag');

  // 2. Universal delete controls (notifications, books, material sets, vocab decks, Lexivo)
  assert.ok(html.includes('id="btn-notif-clear-all"'), 'Missing notification clear all button');
  assert.ok(html.includes('data-del-notif'), 'Missing per-notification delete button');
  assert.ok(html.includes('function deleteTestBook('), 'Missing deleteTestBook');
  assert.ok(html.includes('function deleteMaterialSet('), 'Missing deleteMaterialSet');
  assert.ok(html.includes('id="btn-vb-delete-deck"'), 'Missing Vocab Book delete deck button');
  assert.ok(html.includes('data-delete-book'), 'Missing Library book delete control');
  assert.ok(html.includes('data-del-mat-set'), 'Missing Material set delete control');
  assert.ok(lexivo.includes('function isDeckDeletableByCurrentUser('), 'Missing Lexivo student deck delete helper');

  // 3 & 4. Jitter fix & scroll position preservation
  assert.ok(html.includes('scrollbar-gutter: stable'), 'Missing scrollbar-gutter: stable');
  assert.ok(html.includes('_scrollPosMemo'), 'Missing _scrollPosMemo');
  assert.ok(html.includes('function saveScrollPos(') && html.includes('function restoreScrollPos('), 'Missing save/restoreScrollPos');

  // 5. Full-page tiled diagonal IELvo watermark
  assert.ok(/function buildWatermarkLabel\(\)\s*\{\s*return 'IELvo';\s*\}/.test(html), 'buildWatermarkLabel must return IELvo');
  assert.ok(html.includes('mat-doc-watermark-overlay'), 'Missing mat-doc-watermark-overlay');

  // 6 & 10. Branding cleanup (zero user-facing IELTS-OPEN / LexiIELTS / Gem Huyforum)
  const visibleHtml = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');
  assert.ok(!/IELTS-OPEN/i.test(visibleHtml), 'Visible HTML must not contain IELTS-OPEN');
  assert.ok(!/LexiIELTS/i.test(visibleHtml), 'Visible HTML must not contain LexiIELTS');
  assert.ok(!/Gem Huyforum/i.test(visibleHtml), 'Visible HTML must not contain Gem Huyforum');
  const visibleLexivo = lexivo
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');
  assert.ok(!/IELTS-OPEN/i.test(visibleLexivo), 'Visible lexivo.html must not contain IELTS-OPEN');
  assert.ok(!/LexiIELTS/i.test(visibleLexivo), 'Visible lexivo.html must not contain LexiIELTS');

  // 7. Latest official criteria (May 2023 + Sept 2025 PDF)
  assert.ok(html.includes('May 2023'), 'Writing/Speaking criteria must reference May 2023');
  assert.ok(/09\/2025|Sept(?:ember)? 2025/i.test(html), 'Speaking criteria must reference Sept 2025 update');

  // 8. Full Gemini copy package with Task 1 chart image
  assert.ok(html.includes('renderWritingVisualToPngBlob'), 'Missing renderWritingVisualToPngBlob');
  assert.ok(html.includes('copyWritingFullPackageForGemini'), 'Missing copyWritingFullPackageForGemini');

  // 9. Raw verbatim Speaking transcribe
  const trStart = html.indexOf('async function transcribeBlobWithGemini(');
  assert.ok(trStart > 0, 'Missing transcribeBlobWithGemini');
  const trSlice = html.slice(trStart, trStart + 2500);
  assert.ok(/RAW VERBATIM/i.test(trSlice), 'transcribeBlobWithGemini must request RAW VERBATIM transcript');

  // 11. Alphabetical material sorting
  assert.ok(html.includes('function compareMatNamesAsc('), 'Missing compareMatNamesAsc');

  // 12. Speaking card newline formatting (no " | " join for questionsText)
  assert.ok(html.includes("(p.questionsText || []).map((qt, qi) => `${qi + 1}. ${qt}`).join('\\n')"), 'Speaking buildUnits must join questions with newline');
  assert.ok(!html.includes("(p.questionsText || []).join(' | ')"), 'Speaking buildUnits must not join questions with " | "');

  // 13. Dynamic Listening countdown timer (audio + 120s)
  assert.ok(html.includes('function syncListeningCountdownToAudioDuration('), 'Missing syncListeningCountdownToAudioDuration');
  assert.ok(html.includes('state.secondsLeft = 120'), 'Missing final-track 120s check time');
  assert.ok(html.includes('Math.ceil(totalAudioSec) + 120'), 'Missing audioDuration + 120 formula');
});

console.log(`\nSummary: ${passed} passed${process.exitCode ? ' (WITH FAILURES)' : ', 0 failed'}.`);
