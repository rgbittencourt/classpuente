# ClassPuente

## Prazos do acesso protegido

O card do ClassAtrium entrega ao ClassPuente uma concessão de abertura válida por cinco minutos. Se o fluxo precisar retornar ao Atrium, o Puente conserva apenas a intenção de retorno por no máximo dez minutos. Os dois prazos existem somente para concluir o redirecionamento: não são duração da licença do professor nem autorização permanente da atividade. Ao vencer, o usuário reabre o Puente pelo Atrium. A referência completa está em [Prazos, validades e janelas de segurança](https://github.com/rgbittencourt/classclavis/blob/main/docs/PRAZOS-E-VALIDADES.md).

O proprietário continua com credencial e sessões permanentes. Mesmo para ele, a concessão `activity.configure` permanece curta e descartável, porque sua função é apenas transportar a decisão até o Puente. O endereço direto não abre as funções de integração: mostra a portaria padronizada e o botão de retorno ao ClassAtrium.

![Portaria publicada do ClassPuente](https://raw.githubusercontent.com/rgbittencourt/ecossistema-class-marcas/main/docs/imagens/acesso-licenciado/classpuente-portaria.png)

**Versão:** 0.12.1

Integra o ecossistema Class ao Moodle sem exigir conhecimentos técnicos do professor.

O ClassPuente não cria conteúdo, não corrige atividades e não produz relatórios. Ele prepara a ligação entre publicações do Ecossistema Class — como aulas com ClassNotlibro e atividades do ClassElenchos — e uma sala Moodle.

Desde a versão 0.10.0, atividades novas com ClassNotlibro recebem uma autorização persistente do ClassClavis. O ClassAtrium entrega ao ClassPuente somente uma concessão curta `activity.configure`; a Extensão ClassPuente solicita a autorização já dentro do formulário Moodle e grava `class_activity_id` e `classclavis_grant` nos parâmetros personalizados do LTI. Nenhuma dessas concessões segue no endereço do Moodle.

No Moodle 4.5 do IFSC, a Extensão 0.5.3 reutiliza uma atividade-modelo oculta vinculada à ferramenta LTI do curso. Isso contorna, sem permissão administrativa, o bloqueio à criação manual e a ausência da ferramenta no seletor de atividades.

Desde a Extensão 0.5.5, o professor também pode abrir a configuração de uma atividade LTI legada e preparar sua migração. O botão acrescenta somente `class_activity_id` e `classclavis_grant`, preserva todos os parâmetros existentes e nunca salva o formulário sem confirmação explícita.

Na versão 0.11.0, o professor informa no ClassPuente a data oficial de encerramento do período letivo. A Extensão 0.6.0 grava `period_end` nos parâmetros personalizados da nova atividade, permitindo ao ClassNotlibro calcular período letivo mais 365 dias sem ação do administrador Moodle.

Na versão 0.11.1, com a Extensão 0.6.1, a migração legada também prepara `period_end`. Atividades já autorizadas podem receber somente a data; atividades ainda não autorizadas recebem autorização e data na mesma revisão. A extensão valida a data, preserva os demais parâmetros e não salva o formulário automaticamente.

A versão 0.11.2 publica a Extensão 0.6.2, que corrige a leitura da data no momento da confirmação do diálogo.

Desde a versão 0.12.1, a CAPA do ClassPuente somente libera as funções de integração depois de validar no ClassClavis uma concessão curta `activity.configure`. Abrir o endereço diretamente mostra apenas a portaria e encaminha ao ClassAtrium. Assinatura, prazo, público, capacidade e licença vigente são conferidos no servidor; a extensão continua exigindo a mesma concessão para operações sensíveis. Quando o acesso começou no ClassAcervo, os parâmetros não sigilosos da aula são preservados localmente por no máximo dez minutos e restaurados depois da autorização.

Para a validação ponta a ponta sem alterar cursos reais, `public/fixtures/oceanografia-classpuente-homologacao.json` reproduz o contrato atual do `classpuente.json` e referencia uma aula pública real exportada pelo ClassAtelier. O arquivo é exclusivo de homologação.

## Objetivo do primeiro protótipo

O professor informa ou seleciona:

1. a sala Moodle;
2. a aula publicada no ClassAcervo;
3. se deseja habilitar o ClassNotlibro;
4. em qual seção a atividade deve aparecer;
5. se a atividade deve começar oculta.

O ClassPuente detecta o que aquela instalação Moodle permite e gera um plano seguro. Quando houver APIs ou serviços oficiais disponíveis, eles são preferidos. A automação das telas é usada apenas para operações que não tenham uma interface estável disponível ao professor.

## Limites

- Não tenta obter permissões administrativas.
- Não publica nada sem confirmação do professor.
- Não modifica a aula original armazenada no GitHub.
- Não armazena senha do Moodle.
- Não lê o conteúdo privado escrito pelo estudante no ClassNotlibro.

## Desenvolvimento

```bash
npm test
npm run demo
```

## Protótipo da interface

Abra `public/index.html` por um servidor HTTP. Informe o endereço de um `classpuente.json` publicado pelo ClassAtelier. A interface lê as aulas e prepara o plano Moodle, mas ainda não executa alterações externas.

Consulte [docs/ARQUITETURA.md](docs/ARQUITETURA.md), [docs/FLUXO-SEM-ADMIN.md](docs/FLUXO-SEM-ADMIN.md), [docs/CONTRATO-CLASSACERVO.md](docs/CONTRATO-CLASSACERVO.md) e [docs/NUCLEO-LTI-COMPARTILHADO.md](docs/NUCLEO-LTI-COMPARTILHADO.md).

