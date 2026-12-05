# Changelog

## 0.12.1 — 2026-12-05

- padroniza a tela de acesso sem licença pelo modelo visual do ClassAuthor;
- mostra somente a portaria durante validação ou negativa, sem cabeçalho e rodapé concorrentes;
- acrescenta ícone, botão coral, aviso final e redação comum às ferramentas protegidas.

## 0.12.0 — 2026-12-04

- protege a CAPA: o link direto não libera mais as funções de integração;
- valida no ClassClavis assinatura, prazo, público `classpuente`, capacidade `activity.configure` e licença vigente;
- encaminha acessos ausentes, expirados ou revogados de volta ao ClassAtrium;
- preserva por até dez minutos o encaminhamento não sigiloso iniciado no ClassAcervo;
- mantém uma segunda validação no servidor antes das operações sensíveis executadas pela extensão.
- documenta a concessão de cinco minutos, o handoff de dez minutos e a validade própria da autorização de atividade.

## 0.11.2 — 2026-12-03

- Extensão ClassPuente `0.6.2`;
- correção da ordem de confirmação do modal para ler a data antes de fechar o diálogo;
- formulário Moodle continua sem alteração quando a data não é válida.

## 0.11.1 — 2026-12-03

- Extensão ClassPuente `0.6.1` com preenchimento assistido de `period_end` em atividades legadas;
- suporte a atividades já autorizadas que precisam somente da data oficial de encerramento;
- validação estrita da data antes de alterar o campo de parâmetros personalizados;
- parâmetros existentes preservados, sem duplicar `period_end` e sem salvamento automático;
- autorizações incompletas continuam bloqueando a migração.

## 0.11.0 — 2026-12-03

- campo para o professor informar a data de encerramento do período letivo;
- validação estrita da data antes de preparar uma atividade ClassNotlibro;
- envio do parâmetro LTI `period_end` pela Extensão ClassPuente 0.6.0;
- fluxo sem dependência de ação do administrador Moodle;
- migrações legadas continuam preservando todos os parâmetros existentes.

## 0.10.5 — 2026-12-03

- migração assistida de atividades LTI `legacy_unverified` já existentes;
- preservação integral dos parâmetros personalizados anteriores;
- salvamento continua exclusivamente sob confirmação do professor no Moodle;
- Extensão ClassPuente 0.5.5.

## 0.10.4 — 2026-12-03

- compatibilidade com o campo oculto `launchcontainer` nas atividades LTI pré-configuradas do Moodle 4.5;
- Extensão ClassPuente 0.5.4.

## 0.10.3 — 2026-12-03

- compatibilidade com Moodle que bloqueia a criação manual de atividades LTI;
- reutilização segura de uma atividade-modelo oculta vinculada à ferramenta do curso;
- preenchimento de `instructorcustomparameters` nas cópias Moodle 4.5;
- Extensão ClassPuente 0.5.3.

Todas as alterações relevantes do ClassPuente são registradas neste arquivo. O projeto segue o [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [0.10.2] - 2026-12-03

### Corrigido

- Extensão ClassPuente `0.5.2` reconhece o campo `lti_toolurl` do Moodle 4.5 ao localizar a ferramenta LTI do curso.

## [0.10.1] - 2026-12-03

### Corrigido

- Extensão ClassPuente `0.5.1` localiza e reutiliza a ferramenta LTI 1.3 configurada no próprio curso, exigência do Moodle 4.5;
- o plano pendente só preenche formulários de criação com `add=lti` e nunca páginas de edição de atividades existentes;
- formulários vinculados a uma ferramenta de curso não dependem mais do campo manual de URL da ferramenta.

## [0.10.0] - 2026-12-03

### Adicionado

- integração com a capacidade curta `activity.configure` emitida pelo ClassClavis para o ClassPuente;
- identificador único `class_activity_id` para cada nova atividade ClassNotlibro;
- emissão da concessão persistente somente dentro da Extensão ClassPuente, já no formulário Moodle;
- parâmetros personalizados `class_activity_id` e `classclavis_grant` prontos para entrar no lançamento LTI assinado;
- ponte local entre a página publicada e a extensão, com credencial mantida apenas no armazenamento de sessão da extensão.

### Segurança

- a concessão persistente não circula no endereço do ClassPuente nem do Moodle;
- o plano enviado ao Moodle contém somente o identificador não secreto da atividade;
- a extensão aceita a conexão apenas do ClassClavis de homologação e exige HTTPS;
- atividades sem autorização válida não são preenchidas como ClassNotlibro.

### Alterado

- Extensão ClassPuente atualizada para `0.5.0`.

## [0.9.3] - 2026-12-02

### Alterado

- barra inferior alinhada integralmente ao padrão oficial do ClassAtelier.

## [0.9.2] - 2026-12-02

### Alterado

- barra inferior substituída pelo componente oficial do Ecossistema Class;
- créditos passam a reconhecer os Profs. Rogério Bittencourt e Luís Lindner, conforme o ClassAtelier.

## [0.9.1] - 2026-12-01

### Corrigido

- barra inferior substituída pelo componente institucional oficial do Ecossistema Class.

## [0.9.0] - 2026-12-01

### Alterado

- interface alinhada ao padrão visual ClassAuthor do Ecossistema Class;
- cabeçalho positivo, assinatura tipográfica, fundo, componentes e rodapé institucional unificados;
- acesso ao ClassAtrium acrescentado ao cabeçalho.

## [0.8.0] - 2026-11-30

### Adicionado

- Contrato LTI compartilhado para ClassNotlibro, quizzes, exercícios, avaliações, Interlúdio e Uhuu!.
- Manifesto comum de atividades produzidas pelo ClassElenchos.
- Parâmetros LTI para tipo, identificador, versão do conteúdo, pontuação máxima e limite de tentativas.
- Exemplo completo de quiz do ClassElenchos pronto para o ClassPuente.
- Extensão ClassPuente v0.4.0 com preparação de recursos LTI além do ClassNotlibro.

### Compatibilidade

- Manifestos anteriores do ClassNotlibro continuam aceitos sem alteração nas aulas existentes.

## [0.7.0] - 2026-11-30

### Adicionado

- Extensão ClassPuente v0.3.0 com suporte a outras instalações Moodle.
- Moodle IFSC pré-autorizado e cadastro de domínios adicionais pelo ícone da extensão.
- Autorização solicitada separadamente para cada domínio, sem pedir acesso geral à navegação do professor.
- Possibilidade de remover posteriormente a autorização de outro Moodle.

## [0.6.1] - 2026-11-30

### Adicionado

- Extensão ClassPuente v0.2.1 com janela institucional ao clicar no ícone.
- Rodapé de créditos nas confirmações abertas dentro do Moodle.
- Marcas do IFSC e do INOVALAB incorporadas ao pacote da extensão.

## [0.6.0] - 2026-11-30

### Alterado

- “Companheiro Moodle” passa a se chamar oficialmente **Extensão ClassPuente**.
- Download e documentação atualizados para Extensão ClassPuente v0.2.0.
- A extensão passa a usar a ponte em arco da marca oficial do ClassPuente nos tamanhos exigidos pelos navegadores.

### Adicionado

- Instruções de homologação temporária no Safari para macOS.
- Explicação específica para Safari no iPhone e iPad, onde a Apple exige aplicativo iOS e distribuição por Xcode, TestFlight ou App Store.

## [0.5.0] - 2026-11-30

### Adicionado

- Primeira extensão instalável para Chrome e Edge, integrante do ClassPuente.
- Confirmação dentro da Sala Moodle antes de abrir o formulário de atividade.
- Preenchimento do nome, lançamento LTI, endereço da aula, identificador, nova janela e visibilidade oculta.
- Segunda confirmação antes de o Moodle salvar a atividade.
- Botão **Criar atividade oculta no Moodle** em cada plano com ClassNotlibro.

### Segurança

- O plano viaja no fragmento da URL e não contém senha, cookie ou token Moodle.
- A extensão atua somente em `moodle.ifsc.edu.br` e usa a sessão que o professor já abriu.
- A atividade nunca é criada visível por esta versão.

## [0.4.0] - 2026-11-30

### Adicionado

- Recebimento direto de cursos e aulas enviados pelo ClassAcervo por endereço seguro.
- Leitura automática da publicação ao abrir o ClassPuente pelo novo botão **Configurar no Moodle**.
- Memória local da última Sala Moodle usada, restrita ao navegador do professor.

### Alterado

- O professor não precisa mais copiar o endereço da aula nem localizar o `classpuente.json`.

## [0.3.0] - 2026-11-30

### Adicionado

- Leitura direta de uma aula HTML exportada pelo ClassAtelier, além do manifesto `classpuente.json`.
- Reconhecimento automático da opção “Habilitar ClassNotlibro nesta aula”.
- Acesso à sala Moodle a partir do plano preparado, mantendo a atividade oculta até a confirmação do professor.

### Alterado

- O professor pode informar o endereço comum da aula; não precisa localizar um arquivo técnico.

## [0.2.3] - 2026-11-24

### Alterado

- Barra superior mantida fixa durante a rolagem, com espaço reservado para não encobrir o conteúdo.

## [0.2.2] - 2026-11-24

### Corrigido

- Barra institucional mantida fixa na base da tela, sem encobrir o conteúdo em computadores ou dispositivos móveis.

## [0.2.1] - 2026-11-24

### Alterado

- Logotipo ampliado no cabeçalho para preservar a legibilidade da marca.
- Ícone oficial do ClassPuente incluído como favicon da aba do navegador.
- Cabeçalho padronizado em azul-escuro, com variante clara da marca.
- Botão de navegação para o ClassAcervo.
- Barra inferior institucional padronizada com o ClassAcervo.

## [0.2.0] - 2026-11-24

### Adicionado

- Aplicação inicial do ClassPuente para planejar a integração entre o Ecossistema Class e o Moodle.
- Marca oficial do ClassPuente.
- Publicação pelo GitHub Pages.

## [0.1.0] - 2026-11-24

### Adicionado

- Núcleo inicial de leitura do manifesto `classpuente.json` e geração de planos de integração.
