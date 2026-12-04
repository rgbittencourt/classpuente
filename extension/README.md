# Extensão ClassPuente

## Validades

A concessão usada para conectar a CAPA à extensão dura cinco minutos e serve somente ao transporte inicial. A autorização de uma atividade possui validade própria, explicitamente escolhida pelo professor; quando a API não recebe uma data, a sugestão técnica é de 30 dias. Nenhum desses valores amplia a licença de uso do professor. Consulte a explicação canônica em [Prazos, validades e janelas de segurança](https://github.com/rgbittencourt/classclavis/blob/main/docs/PRAZOS-E-VALIDADES.md).

**Versão:** 0.6.2

Extensão oficial do ClassPuente. O Moodle do IFSC já vem autorizado; outros institutos podem cadastrar e autorizar somente o endereço de sua própria instalação Moodle. A extensão usa a sessão que o professor já abriu e não lê nem armazena a senha.

A extensão utiliza a mesma ponte em arco da marca oficial do ClassPuente no navegador e nas telas de gerenciamento de extensões. Ao clicar no ícone, mostra os créditos institucionais do IFSC, do INOVALAB e de desenvolvimento.

Para atividades ClassNotlibro, a versão 0.5.0 recebe localmente uma concessão curta do ClassPuente e solicita ao ClassClavis a autorização vinculada à atividade. A concessão fica somente no armazenamento de sessão da extensão e não aparece no endereço do Moodle.

A versão 0.5.1 localiza e reutiliza a ferramenta LTI 1.3 já configurada pelo professor no curso Moodle. Ela também recusa preencher páginas de edição de atividades existentes: o plano só é aplicado quando a URL contém explicitamente `add=lti`.

A versão 0.5.2 reconhece também o nome de campo `lti_toolurl` usado pelo Moodle 4.5 na configuração da ferramenta do curso.

A versão 0.5.3 atende instalações que bloqueiam a criação manual de LTI e não exibem a ferramenta do curso no seletor: localiza uma atividade-modelo oculta ligada à mesma ferramenta, duplica-a e configura a cópia. A atividade só é salva após a revisão final do professor.

A versão 0.5.4 aceita também o campo oculto de abertura da ferramenta presente na edição de atividades pré-configuradas do Moodle 4.5.

A versão 0.5.5 oferece migração assistida para atividades legadas: na edição de uma atividade LTI sem autorização, acrescenta somente `class_activity_id` e `classclavis_grant`, preserva os parâmetros anteriores e deixa o salvamento final sob controle do professor.

A versão 0.6.0 também grava `period_end` nas novas atividades ClassNotlibro a partir da data escolhida pelo professor no ClassPuente. Nenhuma configuração do administrador Moodle é necessária.

A versão 0.6.1 amplia a migração assistida de atividades legadas: o professor informa a data oficial de encerramento, e a extensão prepara `period_end` junto com a autorização ou o acrescenta a uma atividade já autorizada. Parâmetros existentes são preservados e o Moodle só salva depois da confirmação explícita do professor.

A versão 0.6.2 corrige a confirmação do modal para que a data seja lida antes de o diálogo ser fechado.

## Chrome e Edge

1. Descompacte o arquivo baixado.
2. Abra `chrome://extensions` no Chrome ou `edge://extensions` no Edge.
3. Ative **Modo do desenvolvedor**.
4. Clique em **Carregar sem compactação** e escolha a pasta `classpuente-extensao`.
5. Volte ao ClassPuente e use **Criar atividade oculta no Moodle**.

Para outro instituto, clique no ícone da extensão, informe o endereço HTTPS do Moodle e escolha **Autorizar**. O navegador pedirá acesso somente àquele domínio.

## Safari no macOS — homologação temporária

1. Abra **Safari → Ajustes → Avançado** e marque **Mostrar recursos para desenvolvedores web**.
2. Em **Safari → Ajustes → Desenvolvedor**, marque **Permitir extensões não assinadas**.
3. Ainda em **Desenvolvedor**, clique em **Adicionar extensão temporária…**.
4. Escolha esta pasta ou o arquivo ZIP da Extensão ClassPuente.
5. Em **Safari → Ajustes → Extensões**, ative **Extensão ClassPuente** e permita o acesso a `moodle.ifsc.edu.br`.

O Safari remove extensões temporárias depois de 24 horas ou quando o navegador é encerrado. Para distribuição permanente é necessário empacotá-la e assiná-la como aplicativo Safari.

## Safari no iPhone e iPad

O iOS não instala esta pasta ou ZIP diretamente. A Apple exige um aplicativo iOS contendo a extensão, criado no Xcode e distribuído por TestFlight ou App Store. O código desta extensão é compartilhável com essa futura versão, mas o pacote iOS ainda não está disponível.

Antes de salvar, a Extensão ClassPuente mostra a Sala, a seção, o nome e o endereço da aula. A atividade é criada oculta. O professor continua responsável por testá-la e torná-la visível.
