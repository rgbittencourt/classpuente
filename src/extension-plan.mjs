export function encodeCompanionPlan(plan) {
  const bytes = new TextEncoder().encode(JSON.stringify(plan));
  let binary = '';
  bytes.forEach(byte => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function decodeCompanionPlan(value) {
  try {
    const base = String(value || '').replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base);
    const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  catch { return null; }
}

export function companionLaunchUrl(plan) {
  const course = new URL(plan.target.courseUrl);
  course.hash = `classpuente=${encodeCompanionPlan(plan)}`;
  return course.href;
}
