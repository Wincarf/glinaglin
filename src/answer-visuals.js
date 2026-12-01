const ICONS = {
  fraction: ['fraction', '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>'],
  document: ['document', '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v5h5"/>'],
  token: ['token', '<circle cx="12" cy="12" r="9" fill="#f5c54c" stroke="#a85f13" stroke-width="1.6"/><circle cx="12" cy="12" r="6.7" fill="#ffd978" stroke="#d89124" stroke-width="1.2"/><path d="M5.8 8.3l1.3 1.1M18.2 8.3l-1.3 1.1M5.8 15.7l1.3-1.1M18.2 15.7l-1.3-1.1" stroke="#c57a1f" stroke-width="0.9"/><text x="12" y="13.7" text-anchor="middle" font-size="4.2" font-weight="800" fill="#a85f13" stroke="none">TOKEN</text>'],
  chart: ['chart', '<path d="M4 18l5-6 4 3 7-9"/><path d="M15 6h5v5"/>'],
  wallet: ['wallet', '<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M15 12h6v5h-6a2.5 2.5 0 0 1 0-5z"/>'],
  security: ['security', '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-5"/>'],
  inspect: ['inspect', '<circle cx="10" cy="10" r="5"/><path d="M14 14l6 6"/>'],
  transfer: ['transfer', '<path d="M4 8h13"/><path d="M14 5l4 3-4 3"/><path d="M20 16H7"/><path d="M10 13l-4 3 4 3"/>'],
  liquidity: ['liquidity', '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>'],
  warning: ['warning', '<path d="M12 3l10 18H2z"/><path d="M12 9v5"/><path d="M12 17v1"/>'],
  money: ['money', '<circle cx="12" cy="12" r="8"/><path d="M15 9.5c-.7-1-5-1.2-5 1 0 2.7 5 1.3 5 4 0 2.2-4.3 2-5 .8"/><path d="M12 7v11"/>'],
  fallback: ['fallback', '<path d="M12 3l8 9-8 9-8-9z"/>']
};

const ICON_COLORS = {
  fraction: '#d6a43a', document: '#4f7fb8', token: '#7c5cbf', chart: '#238f5b',
  wallet: '#c75b26', security: '#167c80', inspect: '#3b82c4', transfer: '#6658a8',
  liquidity: '#1596ad', warning: '#c84f45', money: '#238f5b', fallback: '#5f7080'
};

const OPTION_ICONS = {
  fraction: 'fraction', hundred: 'fraction', ten: 'fraction', thousand: 'fraction', 100: 'money', 1000: 'money', 10000: 'money',
  deed: 'document', rights: 'document', legal: 'document', 'represent-rights': 'token', 'digital-representation': 'token', 'no-token': 'token',
  prize: 'money', 'increase-price': 'chart', 'yes-exchange': 'chart', 'promise-profit': 'money', 'promise-more': 'money', 'instant-sale': 'money',
  'manage-assets': 'wallet', buyer: 'wallet', 'company-buy': 'wallet',
  insurance: 'security', protect: 'security', 'secure-credentials': 'security', 'share-password': 'warning', 'bank-password': 'warning', share: 'warning', ignore: 'warning', 'ignore-alert': 'warning', impossible: 'warning', technology: 'warning', 'no-register': 'warning',
  track: 'inspect', 'explain-liquidity': 'inspect',
  transfer: 'transfer', communicate: 'transfer',
  liquidity: 'liquidity', vanished: 'liquidity',
  erase: 'warning', destroyed: 'warning', building: 'document', quality: 'money', 'replace-law': 'document', 'replace-property': 'document'
};

function icon(name) {
  const [label, shapes] = ICONS[name] || ICONS.fallback;
  return `<svg viewBox="0 0 24 24" role="img" aria-label="${label}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="color: ${ICON_COLORS[name] || ICON_COLORS.fallback}">${shapes}</svg>`;
}

export function emojiForOption(option) {
  return icon(OPTION_ICONS[option.id] || 'fallback');
}
