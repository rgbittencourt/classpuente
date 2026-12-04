export const TOOL_TYPES = Object.freeze(['classnotlibro', 'quiz', 'exercicio', 'avaliacao', 'interludio', 'uhuu']);

export function validateActivityManifest(manifest) {
  const errors = [];
  if (manifest?.schemaVersion !== 1) errors.push('schemaVersion deve ser 1.');
  const activity = manifest?.activity || {};
  if (!TOOL_TYPES.includes(activity.type)) errors.push(`activity.type deve ser: ${TOOL_TYPES.join(', ')}.`);
  if (!String(activity.id || '').trim()) errors.push('activity.id é obrigatório.');
  if (!String(activity.title || '').trim()) errors.push('activity.title é obrigatório.');
  if (!isHttpsUrl(activity.contentUrl)) errors.push('activity.contentUrl deve ser uma URL HTTPS.');
  if (!isHttpsUrl(manifest?.lti?.launchUrl)) errors.push('lti.launchUrl deve ser uma URL HTTPS.');
  if (activity.graded) {
    const score = Number(activity.maxScore);
    if (!Number.isFinite(score) || score <= 0) errors.push('activity.maxScore deve ser maior que zero quando a atividade vale nota.');
  }
  const attempts = Number(activity.attemptLimit || 0);
  if (!Number.isInteger(attempts) || attempts < 0) errors.push('activity.attemptLimit deve ser zero ou um número inteiro positivo.');
  return { ok: errors.length === 0, errors };
}

export function activityManifestToProvisioningRequest(manifest, destination) {
  const validation = validateActivityManifest(manifest);
  if (!validation.ok) return { ok: false, errors: validation.errors };
  if (!isHttpUrl(destination?.moodleCourseUrl)) return { ok: false, errors: ['destination.moodleCourseUrl deve ser uma URL HTTP(S).'] };
  const activity = manifest.activity;
  return {
    ok: true,
    request: {
      moodleCourseUrl: destination.moodleCourseUrl,
      section: destination.section || '',
      hiddenInitially: destination.hiddenInitially !== false,
      lessonUrl: activity.contentUrl,
      title: activity.title,
      activity: {
        type: activity.type,
        id: String(activity.id),
        contentUrl: activity.contentUrl,
        contentVersion: String(activity.contentVersion || ''),
        graded: Boolean(activity.graded),
        maxScore: activity.graded ? Number(activity.maxScore) : 0,
        attemptLimit: Math.max(0, Number(activity.attemptLimit) || 0),
      },
      lti: {
        launchUrl: manifest.lti.launchUrl,
        services: {
          ags: Boolean(manifest.lti.services?.ags),
          nrps: Boolean(manifest.lti.services?.nrps),
          deepLinking: Boolean(manifest.lti.services?.deepLinking),
        },
      },
      classnotlibro: activity.type === 'classnotlibro' ? { enabled: true, launchUrl: manifest.lti.launchUrl } : { enabled: false },
      retention: activity.type === 'classnotlibro' ? { periodEnd: destination.periodEnd || '' } : null,
      source: {
        catalog: manifest.source?.catalog || 'ClassAcervo',
        lessonId: String(activity.id),
        contentVersion: String(activity.contentVersion || ''),
      },
    },
  };
}

export function buildLtiCustomParameters(request) {
  const activity = request.activity || {
    type: request.classnotlibro?.enabled ? 'classnotlibro' : 'lesson',
    id: request.source?.lessonId || '',
    contentUrl: request.lessonUrl || '',
    contentVersion: request.source?.contentVersion || '',
    graded: false,
    maxScore: 0,
    attemptLimit: 0,
  };
  const params = {
    tool_type: activity.type,
    activity_id: activity.id,
    content_url: activity.contentUrl,
    content_version: activity.contentVersion,
    graded: activity.graded ? '1' : '0',
    max_score: activity.graded ? String(activity.maxScore) : '0',
    attempt_limit: String(activity.attemptLimit || 0),
  };
  if (activity.type === 'classnotlibro') params.lesson_url = activity.contentUrl;
  if (activity.type === 'classnotlibro' && request.retention?.periodEnd) params.period_end = request.retention.periodEnd;
  return params;
}

function isHttpUrl(value) { try { const url = new URL(value); return url.protocol === 'https:' || url.protocol === 'http:'; } catch { return false; } }
function isHttpsUrl(value) { try { return new URL(value).protocol === 'https:'; } catch { return false; } }
