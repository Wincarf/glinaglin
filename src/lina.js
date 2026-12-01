const previousPoses = new Map();

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export function linaImage(pose, alt, scope = 'global') {
  const previousPose = previousPoses.get(scope);
  const switching = Boolean(previousPose && previousPose !== pose);
  previousPoses.set(scope, pose);
  const previous = switching
    ? `<img class="lina lina-previous" src="/assets/lina/${escapeHtml(previousPose)}" alt="" aria-hidden="true">`
    : '';
  return `<span class="lina-stage ${switching ? 'lina-switching' : ''}"><img class="lina ${switching ? 'lina-current' : ''}" src="/assets/lina/${escapeHtml(pose)}" alt="${escapeHtml(alt)}">${previous}</span>`;
}
