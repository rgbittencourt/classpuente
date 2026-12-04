import test from 'node:test';
import assert from 'node:assert/strict';
import { activityManifestToProvisioningRequest, buildLtiCustomParameters, validateActivityManifest } from '../src/lti-contract.mjs';

const quiz = {
  schemaVersion: 1,
  source: { catalog: 'ClassAcervo', generator: 'ClassElenchos' },
  activity: { type: 'quiz', id: 'tge-quiz-01', title: 'Quiz 1 — Fundamentos', contentUrl: 'https://example.github.io/tge/quiz-01.json', contentVersion: '1.0.0', graded: true, maxScore: 10, attemptLimit: 2 },
  lti: { launchUrl: 'https://class.example/lti/launch', services: { ags: true, nrps: false, deepLinking: true } },
};

test('aceita quiz avaliativo no contrato compartilhado', () => {
  assert.deepEqual(validateActivityManifest(quiz), { ok: true, errors: [] });
});

test('transforma atividade do ClassElenchos em plano do ClassPuente', () => {
  const result = activityManifestToProvisioningRequest(quiz, { moodleCourseUrl: 'https://moodle.ifsc.edu.br/course/view.php?id=2615', section: 'Semana 1' });
  assert.equal(result.ok, true);
  assert.equal(result.request.activity.type, 'quiz');
  assert.equal(result.request.activity.maxScore, 10);
  assert.equal(result.request.lti.services.ags, true);
});

test('gera parâmetros LTI sem conteúdo privado do estudante', () => {
  const request = activityManifestToProvisioningRequest(quiz, { moodleCourseUrl: 'https://moodle.ifsc.edu.br/course/view.php?id=2615' }).request;
  const params = buildLtiCustomParameters(request);
  assert.equal(params.tool_type, 'quiz');
  assert.equal(params.activity_id, 'tge-quiz-01');
  assert.equal(params.max_score, '10');
  assert.equal('student_name' in params, false);
  assert.equal('answer' in params, false);
});

test('rejeita avaliação com nota máxima inválida', () => {
  const bad = structuredClone(quiz); bad.activity.maxScore = 0;
  assert.equal(validateActivityManifest(bad).ok, false);
});

test('envia period_end somente para atividade ClassNotlibro', () => {
  const notebook = structuredClone(quiz);
  notebook.activity = { ...notebook.activity, type: 'classnotlibro', graded: false, maxScore: 0 };
  const request = activityManifestToProvisioningRequest(notebook, { moodleCourseUrl: 'https://moodle.ifsc.edu.br/course/view.php?id=2615', periodEnd: '2026-12-20' }).request;
  assert.equal(buildLtiCustomParameters(request).period_end, '2026-12-20');
});
