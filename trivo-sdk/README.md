# @trivo/sdk 0.3.0

O cliente oficial do Trivo para Apps em JavaScript e TypeScript.

Este arquivo é curto de propósito. A documentação do SDK é uma só, e ela é
mantida no Portal de Desenvolvedores: instalação, configuração, autenticação,
comandos, eventos, componentes, erros, limites de ritmo, reconexão, referência
completa e o que muda de uma versão para outra.

**https://developers.trivo.app.br/documentacao**

## O que veio neste pacote

```
package.json      o manifesto, com a versão e a dependência de tempo de execução
dist/             o SDK compilado (ESM) e os tipos TypeScript (.d.ts)
exemplos/         Apps mínimos que rodam, um por assunto
LICENSE, NOTICE   Apache License 2.0, com concessão expressa de patente
```

O SDK é ESM e pede Node 18 ou mais novo. Em tempo de execução ele usa o `fetch`
da plataforma e nada mais; a única dependência declarada é o `zod`, e ela
existe pelos TIPOS — os tipos públicos do Trivo são inferidos de esquemas zod, e
sem o pacote instalado o TypeScript devolveria `any` em silêncio.

## Como usar

Extraia o arquivo dentro do seu projeto. A pasta extraída é um pacote completo,
e você tem dois caminhos.

**Instalar pelo caminho local** é o recomendado, porque é o que resolve o `zod`
e o que faz o import por nome funcionar em qualquer arquivo seu:

```
npm install ./trivo-sdk
# pnpm add ./trivo-sdk
# yarn add ./trivo-sdk
```

```js
import { createApp } from "@trivo/sdk";
```

O comando grava a dependência como `file:./trivo-sdk` no seu `package.json`. Não
há registro externo envolvido, e nada é baixado de nenhum outro lugar.

**Importar direto da pasta** funciona sem instalar o pacote, e é o caminho de
quem só quer experimentar:

```js
import { createApp } from "./trivo-sdk/dist/index.js";
```

Neste caminho o `zod` fica por sua conta (`npm install zod`), porque é o seu
projeto que passa a resolvê-lo.

## Rodar um exemplo

```
export TRIVO_APP_TOKEN='trivo_app.SEU_APPLICATION_ID.o-segredo'
export TRIVO_BASE_URL='https://o-endereco-do-seu-trivo'
node trivo-sdk/exemplos/ping/index.mjs
```

O token sai do Portal, na página do seu App. Ele é a credencial do App inteiro:
ele vive em variável de ambiente, nunca em arquivo do projeto e nunca em URL.

## Atualizar

Baixe a versão nova, troque a pasta extraída e rode a instalação de novo. O que
mudou entre uma versão e outra está nas notas publicadas ao lado do arquivo e no
Portal.

## Licença

Apache License 2.0. Veja `LICENSE` e `NOTICE`.
