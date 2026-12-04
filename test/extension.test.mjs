import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeCompanionPlan, encodeCompanionPlan, extensionLaunchUrl } from '../src/extension-plan.mjs';

const plan = {
  target: { courseUrl: 'https://moodle.ifsc.edu.br/course/view.php?id=2615', section: 'Semana 1', title: 'Aula 1 (c/ ClassNotlibro)', hiddenInitially: true },
  resource: { lessonUrl: 'https://professor.github.io/curso/aula-01.html', classnotlibro: { enabled: true, launchUrl: 'https://classnotlibro.example/lti/launch' }, authorization: { app: 'classnotlibro', capability: 'notebook.enable', resourceId: 'classnotlibro:activity-001' }, retention: { periodEnd: '2026-12-20' } },
};

test('plano da extensão conserva URLs e acentos', () => {
  assert.deepEqual(decodeCompanionPlan(encodeCompanionPlan(plan)), plan);
});

test('abertura do Moodle leva o plano sem expor senha', () => {
  const url = new URL(extensionLaunchUrl(plan));
  assert.equal(url.origin, 'https://moodle.ifsc.edu.br');
  assert.match(url.hash, /^#classpuente=/);
  assert.doesNotMatch(url.href, /password|token/i);
  assert.doesNotMatch(url.href, /classclavis_grant|puente-grant/i);
});

test('extensão solicita concessão dentro do Moodle e não a recebe no plano', async () => {
  const content = await import('node:fs/promises').then(({ readFile }) => readFile(new URL('../extension/content.js', import.meta.url), 'utf8'));
  assert.match(content, /issue-activity-authorization/);
  assert.match(content, /class_activity_id/);
  assert.match(content, /classclavis_grant/);
  assert.match(content, /period_end/);
  assert.match(content, /coursetools\.php/);
  assert.match(content, /lti_toolurl/);
  assert.match(content, /editParams\.get\('add'\) === 'lti'/);
  assert.match(content, /cmDuplicate/);
  assert.match(content, /phase: 'duplicating'/);
  assert.match(content, /attempt < 20/);
  assert.match(content, /instructorcustomparameters/);
  assert.match(content, /container\?\.tagName === 'SELECT'/);
  assert.match(content, /offerLegacyMigration/);
  assert.match(content, /Migrar atividade com ClassPuente/);
  assert.match(content, /Adicionar data com ClassPuente/);
  assert.match(content, /cp-period-end/);
  assert.match(content, /isIsoDate\(periodEnd\)/);
  assert.match(content, /period_end=\$\{periodEnd\}/);
  assert.match(content, /hasActivityId !== hasGrant/);
  assert.match(content, /filter\(line => !\/\^\\s\*period_end/);
  assert.match(content, /await onPrimary\(\);/);
  assert.match(content, /if \(host\.isConnected\) host\.remove\(\)/);
  assert.match(content, /retainedParameters/);
  assert.match(content, /Salvar e mostrar/);
  assert.doesNotMatch(content, /modedit\.php\?add=lti&type=/);
  assert.doesNotMatch(content, /add=lti&type=&/);
  assert.doesNotMatch(JSON.stringify(plan), /grantToken/);
});
