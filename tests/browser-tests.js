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
