# Learn to Learn English

Landing page academica desenvolvida para a disciplina de Desenvolvimento Web da UNIPAR. Apresenta um metodo de aprendizagem de ingles, depoimentos e planos ilustrativos, alem de um formulario de contato com envio de e-mail por uma Netlify Function.

## Stack

- React 19 e TypeScript 6.
- Vite 8 e CSS responsivo.
- Netlify Functions e Nodemailer para envio SMTP no servidor.
- ESLint e testes nativos do Node.js.

## Requisitos

- Node.js 24 e npm.
- Portas 5174 (Vite) e 8888 (Netlify Dev) disponiveis.
- Para o formulario: conta SMTP valida e acesso de rede ao provedor.

## Execucao local

Execute os comandos na raiz deste repositorio, onde estao package.json e netlify.toml:

```sh
npm ci
```

Copie .env.example para .env e preencha os dados do seu provedor. No PowerShell:

```powershell
Copy-Item .env.example .env
```

Inicie a aplicacao completa:

```sh
npm run dev:netlify
```

Acesse http://localhost:8888. O Netlify Dev inicia o Vite em 127.0.0.1:5174 e encaminha as requisicoes das functions. A opcao --offline evita depender da configuracao de um site remoto; o envio SMTP ainda exige internet.

Para executar somente a interface, use npm run dev. O formulario precisa do Netlify Dev; npm run dev e npm run preview sozinhos nao executam o backend. Execute uma opcao por vez.

## Variaveis de ambiente

Configure exclusivamente no .env local ou no ambiente das functions da hospedagem:

- SMTP_HOST: servidor SMTP do provedor.
- SMTP_PORT: porta SMTP; 587 por padrao.
- SMTP_SECURE: false para STARTTLS, normalmente na porta 587; true para TLS direto, normalmente na porta 465. Confira as orientacoes do provedor.
- SMTP_USER: conta remetente autenticada.
- SMTP_PASS: senha SMTP ou senha de aplicativo do provedor.
- CONTACT_EMAIL: um unico destinatario para as mensagens de contato.
- ALLOWED_ORIGIN: origem publica permitida, sem barra final. Pode ficar vazia no desenvolvimento local.

Os enderecos de .env.example sao ilustrativos e a senha esta vazia. Nunca publique .env, senhas ou arquivos de estado da Netlify. Nao use prefixo VITE_ para credenciais: esse prefixo pode expo-las ao navegador.

Configure tambem VITE_RECAPTCHA_SITE_KEY (chave publica v2 Checkbox) e RECAPTCHA_SECRET_KEY (somente backend). Sem configuracao o envio fica bloqueado; nao ha bypass. Em producao ALLOWED_ORIGIN e obrigatoria. O .env existente nao deve ser sobrescrito. Veja [o guia atualizado](docs/atividade-landing-page.md) para configurar os dominios e escopos da Netlify.

## Formulario de contato

O cliente envia POST JSON para /api/send-email, encaminhado para /.netlify/functions/send-email. O payload contem email, message e recaptchaToken. O backend exige a validacao reCAPTCHA antes de criar o transporte SMTP.

O servidor valida os campos, limita o e-mail a 254 caracteres e a mensagem a 5000, escapa o HTML e trata erros sem retornar detalhes internos do provedor. O visitante e usado como replyTo; o destinatario e definido apenas por CONTACT_EMAIL no servidor. Nao ha banco de dados nem autenticacao.

## Verificacao

```sh
npm test
npm run lint
npm run build
```

Os testes usam exclusivamente mocks, sem servidor SMTP, sem conexoes externas e sem credenciais reais. npm run typecheck tambem verifica os testes. O build gera dist, que nao e versionado. O comando npm run preview permite conferir o frontend compilado, sem as functions.

A interface e o recebimento real de e-mail foram homologados manualmente pelo autor. Os depoimentos, avatares e planos sao ilustrativos para demonstracao academica. As imagens complementares do Hero permanecem pendentes, conforme a documentacao.

## Estrutura

- src/: pagina, componentes, estilos e cliente HTTP.
- public/: assets publicos.
- netlify/functions/: backend de contato.
- tests/: testes automatizados.
- docs/atividade-landing-page.md: contexto e registros tecnicos da atividade.
- netlify.toml: configuracao de desenvolvimento, build e encaminhamento da API.

## Hospedagem

O projeto inclui configuracao para Netlify: build com npm run build, publicacao de dist e functions em netlify/functions. As variaveis SMTP devem ser configuradas no servidor e ALLOWED_ORIGIN deve corresponder ao dominio publico. Publicar o codigo no GitHub nao publica automaticamente a aplicacao nem configura SMTP.
