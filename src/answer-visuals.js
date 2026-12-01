const OPTION_EMOJIS = {
  fraction: '🧩', deed: '📜', prize: '🏆',
  'digital-representation': '💠', 'replace-law': '⚖️', 'increase-price': '📈',
  'manage-assets': '👛', 'bank-password': '🔑', insurance: '🛡️',
  track: '🔎', erase: '🧽', quality: '⭐',
  'yes-exchange': '💱', 'no-token': '🪙', 'no-register': '⛓️',
  hundred: '💯', ten: '🔟', thousand: '🔢',
  rights: '📄', building: '🏢', buyer: '🤝',
  protect: '🔐', share: '📤', ignore: '🙈',
  transfer: '🔁', vanished: '💨', legal: '⚖️',
  liquidity: '💧', impossible: '🚫', technology: '💻',
  communicate: '📣', 'company-buy': '🏦', 'explain-liquidity': '💬',
  'ignore-alert': '⚠️', 'instant-sale': '⚡', 'promise-more': '🎁',
  'promise-profit': '💰', 'replace-property': '🏠', 'represent-rights': '💠',
  'secure-credentials': '🔐', 'share-password': '🔑', destroyed: '🔥',
  100: '💯', 1000: '🔢', 10000: '🧮'
};

const FALLBACK_EMOJIS = ['🧩', '💠', '🛡️'];

export function emojiForOption(option, index = 0) {
  return OPTION_EMOJIS[option.id] || FALLBACK_EMOJIS[index % FALLBACK_EMOJIS.length];
}
