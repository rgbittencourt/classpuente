import { activityManifestToProvisioningRequest, validateActivityManifest } from './lti-contract.mjs';

const SUPPORTED_MANIFEST_VERSION = 1;
const DEFAULT_CLASSNOTLIBRO_LAUNCH_URL = 'https://caderno-aula-lti-homologacao.vercel.app/lti/launch';

export function validateLessonManifest(manifest) {
  const errors = [];
  if (manifest?.schemaVersion !== SUPPORTED_MANIFEST_VERSION) {
    errors.push(`schemaVersion deve ser ${SUPPORTED_MANIFEST_VERSION}.`);
  }
  if (!String(manifest?.lesson?.id || '').trim()) errors.push('lesson.id é obrigatório.');
  if (!String(manifest?.lesson?.title || '').trim()) errors.push('lesson.title é obrigatório.');
  if (!isHttpUrl(manifest?.lesson?.url)) errors.push('lesson.url deve ser uma URL HTTP(S).');
  if (manifest?.classnotlibro?.enabled && !isHttpUrl(manifest?.classnotlibro?.launchUrl)) {
    errors.push('classnotlibro.launchUrl é obrigatório quando habilitado.');
  }
  return { ok: errors.length === 0, errors };
}

export function manifestToProvisioningRequest(manifest, destination) {
  if (manifest?.activity) return activityManifestToProvisioningRequest(manifest, destination);
  const validation = validateLessonManifest(manifest);
  if (!validation.ok) return { ok: false, errors: validation.errors };
  if (!isHttpUrl(destination?.moodleCourseUrl)) {
    return { ok: false, errors: ['destination.moodleCourseUrl deve ser uma URL HTTP(S).'] };
  }

  const suffix = manifest.classnotlibro?.enabled ? ' (c/ ClassNotlibro)' : '';
  return {
    ok: true,
    request: {
      moodleCourseUrl: destination.moodleCourseUrl,
      section: destination.section || '',
      hiddenInitially: destination.hiddenInitially !== false,
      lessonUrl: manifest.lesson.url,
      title: `${manifest.lesson.title}${suffix}`,
      classnotlibro: manifest.classnotlibro?.enabled
        ? { enabled: true, launchUrl: manifest.classnotlibro.launchUrl }
        : { enabled: false },
      retention: manifest.classnotlibro?.enabled ? { periodEnd: destination.periodEnd || '' } : null,
      source: {
        catalog: manifest.source?.catalog || 'ClassAcervo',
        lessonId: manifest.lesson.id,
        contentVersion: manifest.lesson.contentVersion || '',
      },
    },
  };
}

export function expandCourseManifest(courseManifest, manifestUrl) {
  const errors = [];
  if (courseManifest?.schemaVersion !== SUPPORTED_MANIFEST_VERSION) errors.push(`schemaVersion deve ser ${SUPPORTED_MANIFEST_VERSION}.`);
  if (!Array.isArray(courseManifest?.lessons) || !courseManifest.lessons.length) errors.push('lessons deve conter pelo menos uma aula.');
  if (!isHttpUrl(manifestUrl)) errors.push('manifestUrl deve ser uma URL HTTP(S).');
  if (errors.length) return { ok: false, errors, manifests: [] };

  const manifests = courseManifest.lessons.map((lesson, index) => ({
    schemaVersion: SUPPORTED_MANIFEST_VERSION,
    source: {
      catalog: courseManifest.source?.catalog || 'ClassAcervo',
      manifestUrl,
      courseTitle: courseManifest.course?.title || '',
    },
    lesson: {
      id: String(lesson?.id || `aula-${index + 1}`),
      title: String(lesson?.title || `Aula ${index + 1}`),
      url: new URL(String(lesson?.path || ''), manifestUrl).href,
      contentVersion: String(lesson?.contentVersion || ''),
    },
    classnotlibro: lesson?.classnotlibro?.enabled
      ? { enabled: true, launchUrl: lesson.classnotlibro.launchUrl }
      : { enabled: false },
  }));

  const invalid = manifests.flatMap((manifest, index) => validateLessonManifest(manifest).errors.map((error) => `lessons[${index}]: ${error}`));
  return invalid.length ? { ok: false, errors: invalid, manifests: [] } : { ok: true, errors: [], manifests };
}

export function readPublishedSource(text, sourceUrl) {
  if (!isHttpUrl(sourceUrl)) return { ok: false, errors: ['O endereço da aula ou do manifesto deve ser HTTP(S).'], manifests: [] };
  let parsed;
  try { parsed = JSON.parse(String(text || '')); } catch { parsed = null; }

  if (parsed && parsed.activity) {
    const validation = validateActivityManifest(parsed);
    return validation.ok
      ? { ok: true, errors: [], courseTitle: parsed.activity.title, manifests: [parsed] }
      : { ok: false, errors: validation.errors, manifests: [] };
  }

  if (parsed && Array.isArray(parsed.lessons)) {
    const expanded = expandCourseManifest(parsed, sourceUrl);
    return { ...expanded, courseTitle: parsed.course?.title || 'Curso publicado' };
  }
  if (parsed && parsed.lesson) {
    const validation = validateLessonManifest(parsed);
    return validation.ok
      ? { ok: true, errors: [], courseTitle: parsed.source?.courseTitle || parsed.lesson.title, manifests: [parsed] }
      : { ok: false, errors: validation.errors, manifests: [] };
  }

  const match = String(text || '').match(/<script\b[^>]*\bid=["']aula-lesson["'][^>]*>([\s\S]*?)<\/script>/i);
  if (!match) return { ok: false, errors: ['Não encontrei os dados do ClassAtelier nesse endereço. Use uma aula exportada ou o arquivo classpuente.json.'], manifests: [] };
  try { parsed = JSON.parse(match[1].replace(/<\\\/script/gi, '</script')); }
  catch { return { ok: false, errors: ['A aula foi encontrada, mas seus dados internos não puderam ser lidos.'], manifests: [] }; }

  const integration = parsed?.meta?.integrations?.classnotlibro || {};
  const title = String(parsed?.meta?.title || 'Aula publicada');
  const manifest = {
    schemaVersion: SUPPORTED_MANIFEST_VERSION,
    source: { catalog: 'ClassAcervo', generator: 'ClassAtelier', lessonUrl: sourceUrl },
    lesson: {
      id: String(parsed?.meta?.id || slugify(title) || 'aula-publicada'),
      title,
      url: sourceUrl,
      contentVersion: String(parsed?.meta?.contentVersion || ''),
    },
    classnotlibro: integration.enabled
      ? { enabled: true, launchUrl: integration.launchUrl || DEFAULT_CLASSNOTLIBRO_LAUNCH_URL }
      : { enabled: false },
  };
  const validation = validateLessonManifest(manifest);
  return validation.ok
    ? { ok: true, errors: [], courseTitle: title, manifests: [manifest] }
    : { ok: false, errors: validation.errors, manifests: [] };
}

function slugify(value) {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

