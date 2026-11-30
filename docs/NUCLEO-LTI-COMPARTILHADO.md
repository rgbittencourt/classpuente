# Núcleo LTI compartilhado do Ecossistema Class

O ClassPuente configura uma única infraestrutura LTI para diferentes recursos do Ecossistema Class. O professor não precisa cadastrar uma ferramenta diferente para ClassNotlibro, ClassElenchos, Interlúdio ou Uhuu!.

## Tipos iniciais

- `classnotlibro`: aula com leitura e anotações privadas;
- `quiz`: conjunto curto de questões;
- `exercicio`: prática formativa;
- `avaliacao`: atividade somativa;
- `interludio`: atividade interativa incorporada ou independente;
- `uhuu`: dinâmica síncrona ou assíncrona do Uhuu!.

## Responsabilidades

- **ClassElenchos** publica o manifesto da atividade e seu conteúdo versionado.
- **ClassAcervo** cataloga a publicação, sem guardar respostas ou notas.
- **ClassPuente** cria o vínculo LTI e envia apenas os parâmetros da atividade.
- **ClassGradus** registra tentativas, correções e notas e, quando autorizado, usa AGS para sincronizar o livro de notas.
- **ClassSaga** consolida relatórios e indicadores.

## Compatibilidade

O manifesto antigo do ClassNotlibro continua válido. O contrato novo é aditivo e será adotado pelas ferramentas de atividades.

## Privacidade

O manifesto contém identificação e configuração da atividade, nunca resposta, anotação, nome de aluno, cookie, senha ou token Moodle.
