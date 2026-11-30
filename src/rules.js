const QUOTA_TARGETS = { ana: 100, bruno: 200, carlos: 300, available: 400 };
const WALLET_TARGETS = { ana: 100, bruno: 200, carlos: 300 };
const TOTAL_SUPPLY = 1000;
const EXPECTED_DISTRIBUTED = 600;

function numberValue(value) {
  if (value === '' || value === null || value === undefined) return NaN;
  return Number(value);
}

function invalidResult(errors) {
  return { valid: false, errors };
}

export function calculateQuotaCount(amountInvested, quotaValue) {
  return amountInvested / quotaValue;
}

export function validateQuotaAllocation(values) {
  const errors = {};
  let total = 0;

  for (const [key, target] of Object.entries(QUOTA_TARGETS)) {
    const value = numberValue(values[key]);
    total += Number.isFinite(value) ? value : 0;
    if (!Number.isInteger(value) || value < 0) {
      errors[key] = 'Informe uma quantidade inteira e positiva.';
    } else if (value !== target) {
      errors[key] = `A quantidade correta é ${target}.`;
    }
  }

  if (total !== TOTAL_SUPPLY) {
    errors.total = `O total deve ser ${TOTAL_SUPPLY} cotas.`;
  }

  return Object.keys(errors).length ? invalidResult(errors) : { valid: true, errors: {} };
}

export function validateWalletDistribution(values) {
  const errors = {};
  let total = 0;

  for (const [key, target] of Object.entries(WALLET_TARGETS)) {
    const value = numberValue(values[key]);
    total += Number.isFinite(value) ? value : 0;
    if (!Number.isInteger(value) || value < 0) {
      errors[key] = 'Informe uma quantidade inteira e positiva.';
    } else if (value !== target) {
      errors[key] = `${key === 'ana' ? 'Ana' : key === 'bruno' ? 'Bruno' : 'Carlos'} deve receber ${target} tokens.`;
    }
  }

  if (total > TOTAL_SUPPLY) {
    errors.total = 'A distribuição não pode exceder o saldo total de 1.000 tokens.';
  } else if (total !== EXPECTED_DISTRIBUTED) {
    errors.total = `O total distribuído deve ser ${EXPECTED_DISTRIBUTED} tokens.`;
  }

  return Object.keys(errors).length ? invalidResult(errors) : { valid: true, errors: {} };
}

export function validateLedgerChoice(choiceId) {
  return choiceId === 'transfer';
}

export function validateRiskChoice(eventId, choiceId) {
  const correctChoices = {
    delay: 'communicate',
    liquidity: 'explain-liquidity',
    security: 'secure-credentials'
  };
  return correctChoices[eventId] === choiceId;
}
