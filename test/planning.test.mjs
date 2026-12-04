import test from 'node:test';
import assert from 'node:assert/strict';
import { buildProvisioningPlan, chooseProvisioningMethod, METHODS } from '../src/planning.mjs';

const request = {
  moodleCourseUrl: 'https://moodle.ifsc.edu.br/course/view.php?id=2615',
  lessonUrl: 'https://example.github.io/aula/',
  title: 'Semana 1 (c/ ClassNotlibro)',
  section: 'Semana 1',
  hiddenInitially: true,
  classnotlibro: { enabled: true, launchUrl: 'https://classnotlibro.example/launch' },
  retention: { periodEnd: '2026-12-20' },
};

test('prefere interfaces estáveis', () => {
  assert.equal(chooseProvisioningMethod({ ltiDynamicRegistration: true, activityWriteApi: true }), METHODS.LTI_API);
});

test('usa automação assistida somente quando necessário', () => {
  const method = chooseProvisioningMethod({ authenticatedBrowser: true, teacherCanManageActivities: true });
  assert.equal(method, METHODS.ASSISTED_UI);
});

test('gera plano oculto e exige confirmação', () => {
  const plan = buildProvisioningPlan({ ...request, authorization: { app: 'classnotlibro', capability: 'notebook.enable', resourceId: 'classnotlibro:activity-001' } }, { authenticatedBrowser: true, teacherCanManageActivities: true });
  assert.equal(plan.status, 'ready');
  assert.equal(plan.target.hiddenInitially, true);
  assert.equal(plan.requiresTeacherConfirmation, true);
  assert.equal(plan.resource.classnotlibro.enabled, true);
  assert.equal(plan.resource.authorization.resourceId, 'classnotlibro:activity-001');
});

test('rejeita ClassNotlibro sem endereço de lançamento', () => {
  const plan = buildProvisioningPlan({ ...request, classnotlibro: { enabled: true } });
  assert.equal(plan.status, 'invalid');
});

test('exige data válida de encerramento para o ClassNotlibro', () => {
  assert.equal(buildProvisioningPlan({ ...request, retention: { periodEnd: '' } }).status, 'invalid');
  assert.equal(buildProvisioningPlan({ ...request, retention: { periodEnd: '2026-02-30' } }).status, 'invalid');
});

