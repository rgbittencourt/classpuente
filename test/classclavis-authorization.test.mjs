import test from 'node:test';
import assert from 'node:assert/strict';
import { consumePendingLaunch, importClassClavisAuthorization, prepareActivityAuthorization, rememberPendingLaunch, verifyClassClavisAuthorization } from '../src/classclavis-authorization.mjs';

test('importa a concessão curta pelo fragmento e limpa o endereço', () => {
  let cleaned = '';
  const connection = importClassClavisAuthorization({
    hash: '#clavis=https%3A%2F%2Fclassclavis.example%2Fapi%2Fv1&grant=puente-grant',
    pathname: '/classpuente/', search: ''
  }, { replaceState: (_state, _title, value) => { cleaned = value; } });
  assert.deepEqual(connection, { apiBase: 'https://classclavis.example/api/v1', grant: 'puente-grant' });
  assert.equal(cleaned, '/classpuente/');
});

test('prepara identificador único sem inserir concessão no plano', () => {
  const request = prepareActivityAuthorization({ classnotlibro: { enabled: true } }, () => '12345678-1234-1234-1234-123456789abc');
  assert.equal(request.authorization.resourceId, 'classnotlibro:12345678-1234-1234-1234-123456789abc');
  assert.equal(request.authorization.capability, 'notebook.enable');
  assert.equal('grantToken' in request.authorization, false);
});

test('não cria autorização para aula sem ClassNotlibro', () => {
  const request = { classnotlibro: { enabled: false } };
  assert.equal(prepareActivityAuthorization(request), request);
});

test('valida a concessão curta antes de liberar a CAPA', async () => {
  const result = await verifyClassClavisAuthorization({ apiBase: 'https://classclavis.example/api/v1', grant: 'grant' }, async (url, init) => {
    assert.equal(url, 'https://classclavis.example/api/v1/application-grants/verify');
    assert.equal(init.headers.Authorization, 'Bearer grant');
    return { ok: true, json: async () => ({ valid: true, app: 'classpuente', capabilities: ['activity.configure'], expiresAt: '2026-12-04T12:00:00Z' }) };
  });
  assert.equal(result.app, 'classpuente');
});

test('recusa link direto e concessão destinada a outra ferramenta', async () => {
  await assert.rejects(() => verifyClassClavisAuthorization(null), /classclavis_authorization_missing/);
  await assert.rejects(() => verifyClassClavisAuthorization({ apiBase: 'https://classclavis.example/api/v1', grant: 'grant' }, async () => ({
    ok: true, json: async () => ({ valid: true, app: 'classauthor', capabilities: ['app.launch'] })
  })), /classpuente_authorization_denied/);
});

test('preserva por dez minutos a origem segura enquanto o professor passa pelo ClassAtrium', () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) || null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key)
  };
  assert.equal(rememberPendingLaunch('?source=https%3A%2F%2Facervo.example%2Faula&section=4&grant=segredo', storage, 1000), true);
  assert.deepEqual(consumePendingLaunch(storage, 2000), { source: 'https://acervo.example/aula', section: '4' });
  assert.deepEqual(consumePendingLaunch(storage, 2000), {});
});

test('descarta encaminhamento vencido', () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) || null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key)
  };
  rememberPendingLaunch('?source=https%3A%2F%2Facervo.example%2Faula', storage, 1000);
  assert.deepEqual(consumePendingLaunch(storage, 1000 + 10 * 60 * 1000 + 1), {});
});
