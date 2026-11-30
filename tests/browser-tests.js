const registeredTests = [];

function test(name, fn) {
  registeredTests.push({ name, fn });
}

function assert(condition, message = 'assertion failed') {
  if (!condition) {
    throw new Error(message);
  }
}

function assertEqual(actual, expected, message = '') {
  if (actual !== expected) {
    throw new Error(`${message || 'values differ'} — expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

async function nextTick() {
  await new Promise(resolve => setTimeout(resolve, 0));
}

window.GlinaGlinTest = { test, assert, assertEqual, nextTick };

test('app root renders the game title', () => {
  assert(document.querySelector('#app'), 'missing #app');
  assert(document.body.textContent.includes('Glina Glin'), 'missing title');
});

test('lina welcome asset is available', async () => {
  const response = await fetch('/assets/lina/lina-ola.png');
  assert(response.ok, 'lina-ola.png did not load');
});

test('content model covers five concepts with equivalent diagnostics', async () => {
  const { CONCEPTS, ASSESSMENT_QUESTIONS } = await import('/src/content.js');
  assertEqual(CONCEPTS.length, 5, 'concept count');
  assertEqual(new Set(ASSESSMENT_QUESTIONS.pre.map(q => q.concept)).size, 5, 'pre concept count');
  assertEqual(new Set(ASSESSMENT_QUESTIONS.post.map(q => q.concept)).size, 5, 'post concept count');
  assert(ASSESSMENT_QUESTIONS.pre.every(q => q.options.length >= 3), 'pre question without enough options');
  assert(ASSESSMENT_QUESTIONS.post.every(q => q.options.length >= 3), 'post question without enough options');
});

test('assessment questions are complete and not repeated verbatim', async () => {
  const { ASSESSMENT_QUESTIONS } = await import('/src/content.js');
  const preByConcept = Object.fromEntries(ASSESSMENT_QUESTIONS.pre.map(q => [q.concept, q]));
  for (const postQuestion of ASSESSMENT_QUESTIONS.post) {
    const preQuestion = preByConcept[postQuestion.concept];
    assert(preQuestion, `missing pre question for ${postQuestion.concept}`);
    assert(preQuestion.prompt !== postQuestion.prompt, `repeated prompt for ${postQuestion.concept}`);
  }
  for (const question of [...ASSESSMENT_QUESTIONS.pre, ...ASSESSMENT_QUESTIONS.post]) {
    assert(question.correctOptionId, `missing correctOptionId for ${question.id}`);
    assert(question.explanation, `missing explanation for ${question.id}`);
    assert(question.options.some(option => option.id === question.correctOptionId), `correct option absent for ${question.id}`);
  }
});

test('mission content preserves exact simulation values', async () => {
  const { MISSION_CONTENT } = await import('/src/content.js');
  const serialized = JSON.stringify(MISSION_CONTENT);
  for (const expected of ['R$ 1.000.000', '1.000 cotas', 'Ana', '100', 'Bruno', '200', 'Carlos', '300', '400']) {
    assert(serialized.includes(expected), `missing simulation value ${expected}`);
  }
});

test('educational content avoids inappropriate investment promises', async () => {
  const { ASSESSMENT_QUESTIONS, MISSION_CONTENT } = await import('/src/content.js');
  const serialized = JSON.stringify({ ASSESSMENT_QUESTIONS, MISSION_CONTENT }).toLowerCase();
  for (const forbidden of ['lucro garantido', 'retorno garantido', 'venda imediata garantida', 'propriedade automática']) {
    assert(!serialized.includes(forbidden), `forbidden promise found: ${forbidden}`);
  }
});

async function runTests() {
  await nextTick();
  const failures = [];
  let passed = 0;

  for (const { name, fn } of registeredTests) {
    try {
      await fn();
      passed += 1;
    } catch (error) {
      failures.push({ name, message: error.message });
    }
  }

  const total = registeredTests.length;
  const marker = document.querySelector('#test-results');
  const payload = { passed, total, failures };
  marker.textContent = `TEST_RESULTS ${passed}/${total} ${JSON.stringify(payload)}`;
  document.title = failures.length ? 'FAIL' : 'PASS';
}

runTests();
