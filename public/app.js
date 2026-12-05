import { manifestToProvisioningRequest, readPublishedSource } from '../src/catalog.mjs';
import { buildProvisioningPlan } from '../src/planning.mjs';
import { extensionLaunchUrl } from '../src/extension-plan.mjs';
import { bridgeAuthorizationToExtension, consumePendingLaunch, importClassClavisAuthorization, prepareActivityAuthorization, rememberPendingLaunch, verifyClassClavisAuthorization } from '../src/classclavis-authorization.mjs';

const $ = (id) => document.getElementById(id);
let lessonManifests = [];
let classClavisConnection = null;
let extensionAuthorization = Promise.resolve(false);

$('loadManifest').addEventListener('click', loadManifest);
$('preparePlan').addEventListener('click', preparePlan);

const initialParams = new URLSearchParams(location.search);
let initialSource = initialParams.get('source') || '';
const initialMoodle = initialParams.get('moodle') || localStorage.getItem('classpuente.moodleCourseUrl') || '';
const initialSection = initialParams.get('section') || '';
const initialPeriodEnd = initialParams.get('period_end') || localStorage.getItem('classpuente.periodEnd') || '';
$('manifestUrl').value = initialSource;
$('moodleCourseUrl').value = initialMoodle;
$('section').value = initialSection;
$('periodEnd').value = initialPeriodEnd;

initializeAuthorizedAccess();

async function initializeAuthorizedAccess() {
  const gate = $('accessGate');
  const workspace = $('protectedApp');
  try {
    classClavisConnection = importClassClavisAuthorization();
    await verifyClassClavisAuthorization(classClavisConnection);
    const pending = consumePendingLaunch();
    initialSource ||= pending.source || '';
    $('manifestUrl').value ||= initialSource;
    $('moodleCourseUrl').value ||= pending.moodle || '';
    $('section').value ||= pending.section || '';
    $('periodEnd').value ||= pending.period_end || '';
    extensionAuthorization = bridgeAuthorizationToExtension(classClavisConnection);
    gate.hidden = true;
    workspace.hidden = false;
    document.body.classList.remove('classclavis-pending', 'classclavis-denied');
    if (initialSource) loadManifest();
  } catch (error) {
    rememberPendingLaunch(location.search);
    classClavisConnection = null;
    extensionAuthorization = Promise.resolve(false);
    workspace.hidden = true;
    gate.hidden = false;
    document.body.classList.add('classclavis-denied');
    $('access-gate-title').textContent = 'Abra o ClassPuente pelo ClassAtrium';
    $('accessGateMessage').textContent = error?.message === 'classclavis_authorization_missing'
      ? 'O endereço direto não libera as funções de integração. Entre pelo ClassAtrium para confirmar sua licença.'
      : 'Sua licença do ClassPuente está ausente, expirada ou foi revogada.';
  }
}

async function loadManifest() {
  setStatus('sourceStatus', 'Lendo o curso…');
  $('lessonStep').hidden = true;
  $('destinationStep').hidden = true;
  $('planStep').hidden = true;
  try {
    const sourceUrl = new URL($('manifestUrl').value.trim()).href;
    const response = await fetch(sourceUrl, { headers: { Accept: 'text/html, application/json' } });
    if (!response.ok) throw new Error(`Não consegui ler esse endereço (HTTP ${response.status}).`);
    const source = await response.text();
    const result = readPublishedSource(source, sourceUrl);
    if (!result.ok) throw new Error(result.errors.join(' '));
    lessonManifests = result.manifests;
    $('courseTitle').textContent = result.courseTitle || 'Curso publicado';
    renderLessons();
    $('lessonStep').hidden = false;
    $('destinationStep').hidden = false;
    const enabled = lessonManifests.filter((item) => item.classnotlibro?.enabled || item.activity).length;
    setStatus('sourceStatus', `${lessonManifests.length} recurso(s) encontrado(s); ${enabled} preparado(s) para LTI.`, 'success');
  } catch (error) {
    setStatus('sourceStatus', error.message || String(error), 'error');
  }
}

function renderLessons() {
  const root = $('lessonList');
  root.replaceChildren();
  lessonManifests.forEach((manifest, index) => {
    const label = document.createElement('label');
    label.className = 'lesson';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = true;
    checkbox.dataset.lessonIndex = String(index);
    const content = document.createElement('span');
    const title = document.createElement('strong');
    title.textContent = manifest.activity?.title || manifest.lesson?.title || 'Recurso publicado';
    const meta = document.createElement('small');
    const type = manifest.activity?.type || (manifest.classnotlibro?.enabled ? 'classnotlibro' : 'aula');
    meta.textContent = type === 'classnotlibro' ? 'ClassNotlibro habilitado' : type === 'aula' ? 'Aula convencional' : `Atividade ${type}`;
    if (type !== 'aula') meta.className = 'notlibro';
    content.append(title, meta);
    label.append(checkbox, content);
    root.appendChild(label);
  });
}

async function preparePlan() {
  $('planStep').hidden = true;
  const selected = [...document.querySelectorAll('[data-lesson-index]:checked')]
    .map((input) => lessonManifests[Number(input.dataset.lessonIndex)]);
  if (!selected.length) return setStatus('planStatus', 'Escolha pelo menos uma aula.', 'error');

  const destination = {
    moodleCourseUrl: $('moodleCourseUrl').value.trim(),
    section: $('section').value.trim(),
    hiddenInitially: $('hiddenInitially').checked,
    periodEnd: $('periodEnd').value,
  };
  if (destination.moodleCourseUrl) localStorage.setItem('classpuente.moodleCourseUrl', destination.moodleCourseUrl);
  if (destination.periodEnd) localStorage.setItem('classpuente.periodEnd', destination.periodEnd);
  const plans = [];
  const errors = [];
  if (selected.some((manifest) => manifest.activity?.type === 'classnotlibro' || manifest.classnotlibro?.enabled)) {
    if (!classClavisConnection) return setStatus('planStatus', 'Abra o ClassPuente pelo ClassAtrium para autorizar a criação do ClassNotlibro.', 'error');
    try { await extensionAuthorization; }
    catch { return setStatus('planStatus', 'A Extensão ClassPuente precisa estar instalada e atualizada para autorizar esta atividade.', 'error'); }
  }
  for (const manifest of selected) {
    const converted = manifestToProvisioningRequest(manifest, destination);
    if (!converted.ok) { errors.push(...converted.errors); continue; }
    const request = prepareActivityAuthorization(converted.request);
    const plan = buildProvisioningPlan(request, {
      authenticatedBrowser: true,
      teacherCanManageActivities: true,
    });
    if (plan.status !== 'ready') errors.push(...plan.errors);
    else plans.push(plan);
  }
  if (errors.length) return setStatus('planStatus', errors.join(' '), 'error');
  renderPlan(plans);
  setStatus('planStatus', 'Plano preparado. Nenhuma atividade foi criada ainda.', 'success');
  $('planStep').hidden = false;
  $('planStep').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderPlan(plans) {
  const summary = $('planSummary');
  summary.replaceChildren();
  plans.forEach((plan) => {
    const item = document.createElement('article');
    item.className = 'plan-item';
    const heading = document.createElement('strong');
    heading.textContent = plan.target.title;
    const detail = document.createElement('span');
    const type = plan.resource.activity?.type || (plan.resource.classnotlibro.enabled ? 'classnotlibro' : 'aula');
    const grade = plan.resource.activity?.graded ? ` · vale ${plan.resource.activity.maxScore} ponto(s)` : '';
    detail.textContent = `${plan.target.section || 'Seção a escolher'} · ${plan.target.hiddenInitially ? 'oculta' : 'visível'} · ${type}${grade}`;
    item.append(heading, detail);
    if (plan.resource.classnotlibro.enabled || plan.resource.activity) {
      const create = document.createElement('a');
      create.className = 'moodle-action compact';
      create.href = extensionLaunchUrl(plan);
      create.target = '_blank';
      create.rel = 'noreferrer';
      create.textContent = 'Criar atividade oculta no Moodle ↗';
      item.append(create);
    }
    summary.appendChild(item);
  });
  const steps = $('planSteps');
  steps.replaceChildren();
  (plans[0]?.steps || []).forEach((text) => {
    const li = document.createElement('li');
    li.textContent = text;
    steps.appendChild(li);
  });
  const openMoodle = $('openMoodle');
  openMoodle.href = plans[0]?.target?.courseUrl || '#';
  openMoodle.hidden = !plans[0]?.target?.courseUrl;
}

function setStatus(id, message, kind = '') {
  const element = $(id);
  element.hidden = false;
  element.className = `status ${kind}`.trim();
  element.textContent = message;
}

