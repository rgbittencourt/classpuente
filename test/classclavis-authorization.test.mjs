import test from 'node:test';
import assert from 'node:assert/strict';
import { importClassClavisAuthorization, prepareActivityAuthorization } from '../src/classclavis-authorization.mjs';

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
