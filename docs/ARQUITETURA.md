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

