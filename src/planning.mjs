const METHODS = Object.freeze({
  LTI_API: 'lti-api',
  MOODLE_API: 'moodle-api',
  IMPORT_PACKAGE: 'import-package',
  ASSISTED_UI: 'assisted-ui',
  MANUAL_GUIDE: 'manual-guide',
});

export { METHODS };

export function validateRequest(request) {
  const errors = [];
  if (!isHttpUrl(request?.moodleCourseUrl)) errors.push('moodleCourseUrl deve ser uma URL HTTP(S).');
  if (!isHttpUrl(request?.lessonUrl)) errors.push('lessonUrl deve ser uma URL HTTP(S).');
  if (!String(request?.title || '').trim()) errors.push('title é obrigatório.');
  if (request?.classnotlibro?.enabled && !isHttpUrl(request?.classnotlibro?.launchUrl)) {
    errors.push('classnotlibro.launchUrl é obrigatório quando o ClassNotlibro está habilitado.');
  }
  if (request?.classnotlibro?.enabled && !isIsoDate(request?.retention?.periodEnd)) {
    errors.push('retention.periodEnd deve ser uma data válida no formato AAAA-MM-DD para o ClassNotlibro.');
  }
  if (request?.activity && !isHttpUrl(request?.lti?.launchUrl)) errors.push('lti.launchUrl é obrigatório para atividades.');
  return { ok: errors.length === 0, errors };
}

export function chooseProvisioningMethod(capabilities = {}) {
  if (capabilities.ltiDynamicRegistration && capabilities.activityWriteApi) return METHODS.LTI_API;
  if (capabilities.activityWriteApi) return METHODS.MOODLE_API;
  if (capabilities.courseImport) return METHODS.IMPORT_PACKAGE;
  if (capabilities.authenticatedBrowser && capabilities.teacherCanManageActivities) return METHODS.ASSISTED_UI;
  return METHODS.MANUAL_GUIDE;
}

export function buildProvisioningPlan(request, capabilities = {}) {
  const validation = validateRequest(request);
  if (!validation.ok) return { status: 'invalid', errors: validation.errors, steps: [] };

  const method = chooseProvisioningMethod(capabilities);
  const warnings = [];
  if (method === METHODS.ASSISTED_UI) {
    warnings.push('A instalação depende de um adaptador compatível com a versão e o tema do Moodle.');
  }
  if (method === METHODS.MANUAL_GUIDE) {
    warnings.push('O professor precisará executar os passos apresentados pelo assistente.');
  }
  if (!request.hiddenInitially) {
    warnings.push('A atividade poderá ficar visível aos estudantes assim que for criada.');
  }

  return {
    status: 'ready',
    method,
    requiresTeacherConfirmation: true,
    target: {
      courseUrl: request.moodleCourseUrl,
      section: request.section || '',
      title: request.title.trim(),
      hiddenInitially: request.hiddenInitially !== false,
    },
    resource: {
      lessonUrl: request.lessonUrl,
      activity: request.activity || null,
      lti: request.lti || (request.classnotlibro?.enabled ? { launchUrl: request.classnotlibro.launchUrl, services: { ags: false, nrps: false, deepLinking: false } } : null),
      classnotlibro: request.classnotlibro?.enabled
        ? { enabled: true, launchUrl: request.classnotlibro.launchUrl }
        : { enabled: false },
      authorization: request.authorization || null,
      retention: request.retention || null,
    },
    warnings,
    steps: stepsFor(method, request),
  };
}

function stepsFor(method, request) {
  const common = [
    'Confirmar a identidade do professor e a sala escolhida.',
    'Confirmar que o professor pode gerenciar atividades nessa sala.',
    `Preparar a atividade inicialmente ${request.hiddenInitially === false ? 'visível' : 'oculta'}.`,
  ];
  const methodSteps = {
    [METHODS.LTI_API]: ['Registrar ou reutilizar a ferramenta LTI.', 'Criar o vínculo da atividade pela API.'],
    [METHODS.MOODLE_API]: ['Reutilizar a configuração LTI permitida.', 'Criar a atividade pela API do Moodle.'],
    [METHODS.IMPORT_PACKAGE]: ['Gerar um pacote de atividade.', 'Solicitar a importação pelo professor.'],
    [METHODS.ASSISTED_UI]: ['Detectar a versão e o tema do Moodle.', 'Executar o adaptador visual compatível.'],
    [METHODS.MANUAL_GUIDE]: ['Gerar instruções específicas e verificáveis para a sala.'],
  };
  return [...common, ...methodSteps[method], 'Testar o lançamento em modo professor.', 'Solicitar confirmação antes de liberar aos estudantes.'];
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

function isIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

