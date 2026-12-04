# Arquitetura do ClassPuente

## Responsabilidade

O ClassPuente é a camada de provisionamento entre o ecossistema Class e o Moodle. Ele conhece destinos, capacidades, vínculos LTI e o estado de publicação. Ele não deve conhecer o conteúdo privado das anotações.

## Componentes previstos

- **Catálogo**: lê aulas e metadados do ClassAcervo.
- **Detector Moodle**: identifica versão, tema, capacidades e permissões efetivas do professor.
- **Planejador**: escolhe a estratégia menos frágil disponível.
- **Adaptadores**: APIs, importação e, por último, interface assistida.
- **Verificador LTI**: testa identificação, contexto, vínculo da atividade e retorno seguro.
- **Registro de implantação**: guarda apenas vínculos técnicos e auditoria, nunca textos privados do estudante.

## Ordem de preferência

1. LTI e APIs oficiais.
2. Serviços web habilitados para o professor.
3. Pacote importável e instruções guiadas.
4. Automação assistida da interface.
5. Passo a passo manual específico.

## Compatibilidade com versões do Moodle

Cada adaptador declara:

- faixa de versões testadas;
- temas testados;
- capacidades obrigatórias;
- seletores semânticos e sinais de sucesso;
- teste de integridade antes e depois da operação.

Se a versão não for reconhecida, o ClassPuente não tenta clicar às cegas: produz um plano assistido e pede confirmação.

## Fronteiras

- ClassAtelier envia a aula pronta ao ClassAcervo.
- ClassAcervo fornece URL, título, versão e metadados.
- ClassPuente cria o vínculo no Moodle.
- ClassNotlibro atende o lançamento LTI e mantém o espaço privado do aluno.
- ClassElenchos fornece definições de atividades.
- ClassGradus trata aplicação, avaliação e notas.
- ClassSaga recebe eventos e gera relatórios.

## Autorização de uma atividade ClassNotlibro

1. O ClassAtrium solicita ao ClassClavis uma concessão curta para o público `classpuente` e a capacidade `activity.configure`.
2. A CAPA do ClassPuente apresenta a concessão a `POST /api/v1/application-grants/verify` e só libera a interface quando assinatura, prazo, público, capacidade e licença continuam válidos.
3. Um link direto, sem concessão, permanece na portaria e oferece retorno ao ClassAtrium.
4. O ClassPuente remove essa concessão do fragmento imediatamente e a transfere localmente para a Extensão ClassPuente.
5. O plano enviado ao Moodle contém somente um `resourceId` único e não secreto; nenhum token segue na URL.
6. Dentro do formulário Moodle, a extensão solicita ao ClassClavis a autorização persistente da atividade.
7. A extensão preenche `class_activity_id` e `classclavis_grant` nos parâmetros personalizados do LTI.
8. O Moodle entrega esses valores ao ClassNotlibro dentro do `id_token` assinado.

A concessão curta fica somente no armazenamento de sessão da extensão. A concessão persistente existe no ClassClavis e na configuração LTI da atividade; ela não é gravada no ClassAcervo, no manifesto da aula ou no plano transportado pela URL.

