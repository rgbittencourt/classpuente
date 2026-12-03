# Fluxo sem administrador do Moodle

## Experiência desejada

1. O professor entra no ClassPuente.
2. Informa o endereço da sala ou escolhe uma sala já vinculada.
3. O ClassPuente confirma a sessão Moodle aberta e as permissões do professor.
4. O professor escolhe uma aula do ClassAcervo.
5. Ativa ou desativa o ClassNotlibro.
6. Escolhe a seção, o nome e a visibilidade inicial.
7. O ClassPuente mostra exatamente o que será criado.
8. Para ClassNotlibro, a extensão solicita ao ClassClavis uma autorização vinculada à nova atividade.
9. O professor confirma.
10. A atividade é criada oculta e testada.
11. O professor decide quando torná-la visível.

## Quando não houver API

O ClassPuente pode operar com a sessão já autenticada do professor por meio da **Extensão ClassPuente**. O professor continua responsável pela confirmação da alteração. Nenhuma senha é copiada para o ClassPuente.

## Operações proibidas

- tentar elevar privilégios;
- modificar outra sala sem seleção explícita;
- tornar atividade visível sem confirmação;
- armazenar senha ou cookie Moodle no servidor;
- coletar textos das anotações privadas para relatórios.
- colocar concessões ClassClavis no endereço do Moodle ou no manifesto público.

