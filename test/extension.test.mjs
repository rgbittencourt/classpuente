import test from 'node:test';
import assert from 'node:assert/strict';
import { companionLaunchUrl, decodeCompanionPlan, encodeCompanionPlan } from '../src/companion-plan.mjs';

const plan = {
  target: { courseUrl: 'https://moodle.ifsc.edu.br/course/view.php?id=2615', section: 'Semana 1', title: 'Aula 1 (c/ ClassNotlibro)', hiddenInitially: true },
  resource: { lessonUrl: 'https://professor.github.io/curso/aula-01.html', classnotlibro: { enabled: true, launchUrl: 'https://classnotlibro.example/lti/launch' } },
};

test('plano do companheiro conserva URLs e acentos', () => {
  assert.deepEqual(decodeCompanionPlan(encodeCompanionPlan(plan)), plan);
});

test('abertura do Moodle leva o plano sem expor senha', () => {
  const url = new URL(companionLaunchUrl(plan));
  assert.equal(url.origin, 'https://moodle.ifsc.edu.br');
  assert.match(url.hash, /^#classpuente=/);
  assert.doesNotMatch(url.href, /password|token/i);
});
