# Learn to Learn English — conformidade acadêmica

## Escopo e resultado

Os 31 requisitos auditados possuem implementação local, incluindo as nove variáveis de ambiente configuradas para desenvolvimento. IMPLEMENTADO significa código e configuração local, com testes quando aplicáveis; não certifica serviços externos ou produção. O recebimento SMTP havia sido homologado pelo autor antes desta etapa. A integração reCAPTCHA foi testada automaticamente somente com mocks. A configuração e o destinatário de produção devem ser conferidos antes de publicar alterações que acionem deploy automático.

| # | Categoria | Requisito | Estado | Evidência |
| --- | --- | --- | --- | --- |
| 1 | Desafio | Card reutilizável | IMPLEMENTADO | components/Card.tsx |
| 2 | Desafio | Nome e título próprios | IMPLEMENTADO | index.html e pages/Home.tsx |
| 3 | Desafio | Favicon personalizado | IMPLEMENTADO | public/favicon.svg: livro original verde e creme |
| 4 | Desafio | TestimonialCard independente | IMPLEMENTADO | components/TestimonialCard.tsx |
| 5 | Desafio | TestimonialCard na Home | IMPLEMENTADO | Home → LandingSections → TestimonialCard |
| 6 | Desafio | Textos, imagem e estrelas por props | IMPLEMENTADO | TestimonialCardProps |
| 7 | Guia | Seção de depoimentos | IMPLEMENTADO | LandingSections.tsx |
| 8 | Guia | Carrossel animado, contínuo e responsivo | IMPLEMENTADO | Clones e reposicionamento sem transição |
| 9 | Guia | Pausa ao passar o mouse | IMPLEMENTADO | Hover, foco, pausa manual e movimento reduzido |
| 10 | Guia | Planos e preços | IMPLEMENTADO | Três preços mensais demonstrativos |
| 11 | Guia | Fetch API | IMPLEMENTADO | services/contact.ts |
| 12 | Guia | Netlify Function send-email | IMPLEMENTADO | netlify/functions/send-email.ts |
| 13 | Guia | Nodemailer e SMTP | IMPLEMENTADO | Transporte preservado; testes com mocks |
| 14 | Guia | Validação de campos e e-mail | IMPLEMENTADO | Tipos, presença, formato e limites no backend |
| 15 | Guia | Erros e códigos HTTP | IMPLEMENTADO | 200, 204, 400, 403, 405, 422, 500 e 503 |
| 16 | Guia | CORS | IMPLEMENTADO | Origem explícita em produção; fallback só local |
| 17 | Guia | SMTP_USER como remetente | IMPLEMENTADO | from.address |
| 18 | Guia | CONTACT_EMAIL como destinatário | IMPLEMENTADO | to |
| 19 | Guia | Visitante como replyTo | IMPLEMENTADO | replyTo |
| 20 | Guia | Variáveis de ambiente configuradas | IMPLEMENTADO | Nove variáveis locais presentes; origem vazia válida somente para desenvolvimento |
| 21 | Guia | .env.example | IMPLEMENTADO | Exemplos; senhas e chaves vazias |
| 22 | Guia | .env protegido | IMPLEMENTADO | .gitignore |
| 23 | Guia | Código publicável sem credenciais | IMPLEMENTADO | Segredos ficam no .env ignorado; sem logs de valores |
| 24 | Guia | tsconfig.functions.json | IMPLEMENTADO | Types Node e checagem no build |
| 25 | Guia | netlify.toml | IMPLEMENTADO | Build, functions, Vite 5174 e proxy 8888 |
| 26 | Guia | Redirecionamento /api/* | IMPLEMENTADO | /.netlify/functions/:splat |
| 27 | Guia | Configuração de build e deploy | IMPLEMENTADO | Configuração local; nenhum deploy nesta etapa |
| 28 | Extra | reCAPTCHA v2 Checkbox | IMPLEMENTADO | react-google-recaptcha; ativação exige chaves próprias |
| 29 | Extra | Bloqueio sem reCAPTCHA válido | IMPLEMENTADO | Cliente e servidor; verificação antes do SMTP |
| 30 | Extra | React Toastify | IMPLEMENTADO | Sucesso/erro e toastId único |
| 31 | Extra | LottieFiles | IMPLEMENTADO | LottieLight, JSON original local e lazy loading |

Os caminhos components/, services/ e pages/ são relativos a src/.

## Execução e dependências

Use Node.js 24 e npm. Na pasta que contém package.json e netlify.toml:

```sh
npm ci
npm run dev:netlify
```

Acesse http://localhost:8888. O Vite usa http://127.0.0.1:5174. npm run dev executa somente a interface. Execute uma opção por vez. O modo offline da CLI não faz deploy e não simula os serviços externos necessários durante o funcionamento real.

Dependências adicionadas:

- react-toastify: notificações, com um ToastContainer e identificador estável.
- react-google-recaptcha e @types/react-google-recaptcha: widget v2 Checkbox e tipagens.
- lottie-react: componente LottieLight com renderizador SVG sem expressões.
- Vitest, jsdom e Testing Library: testes da interface sem carregar .env.

## Variáveis e configuração manual

Não sobrescreva um .env existente. Em cópias novas, use .env.example como modelo. Nenhuma chave foi inserida automaticamente no .env nesta implementação.

- SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS e CONTACT_EMAIL: valores SMTP existentes preservados. O remetente é SMTP_USER, o destinatário é CONTACT_EMAIL e o visitante é usado somente como replyTo.
- VITE_RECAPTCHA_SITE_KEY: chave pública do reCAPTCHA **v2 Checkbox**, incorporada ao frontend durante o build.
- RECAPTCHA_SECRET_KEY: segredo exclusivo da function. Nunca use prefixo VITE_ para esse valor.
- ALLOWED_ORIGIN: origem completa do site, por exemplo https://seu-site.netlify.app, sem caminho ou barra final. Obrigatória em produção. Vazia em desenvolvimento permite apenas localhost/127.0.0.1 nas portas 8888 e 5174.

Sem chave pública, o formulário informa indisponibilidade e bloqueia o envio. Sem segredo, o backend retorna 503. Não há bypass de reCAPTCHA. As chaves de teste conhecidas do Google não são aceitas como configuração de produção.

Passos manuais para ativação:

1. Cadastre um reCAPTCHA v2 — Checkbox no console do Google. Autorize localhost para desenvolvimento e os domínios reais de hospedagem. Mantenha a verificação de domínio habilitada.
2. Acrescente VITE_RECAPTCHA_SITE_KEY e RECAPTCHA_SECRET_KEY ao .env local, preservando as linhas SMTP existentes. Reinicie o Netlify Dev após configurar.
3. Na Netlify, disponibilize VITE_RECAPTCHA_SITE_KEY no escopo Builds; RECAPTCHA_SECRET_KEY e as variáveis SMTP no escopo Functions.
4. Configure ALLOWED_ORIGIN no escopo Functions com a origem exata do site. Previews exigem configuração por contexto e autorização do domínio no Google. Outras origens são rejeitadas.
5. Em uma publicação futura, gere novo build para incorporar a chave pública e homologue o widget com chaves próprias. Esta etapa não alterou configurações remotas.

O backend envia o segredo apenas no corpo POST HTTPS ao siteverify, com timeout de oito segundos. Exige success estritamente verdadeiro e hostname compatível com a origem configurada, antes de criar o transporte SMTP. Tokens ausentes, inválidos, expirados ou reutilizados não autorizam envio. O widget é resetado após cada tentativa porque tokens têm uso único.

Referências: [verificação reCAPTCHA](https://developers.google.com/recaptcha/docs/verify), [domínios autorizados](https://developers.google.com/recaptcha/docs/settings) e [deduplicação Toastify](https://fkhadra.github.io/react-toastify/prevent-duplicate/).

## Arte, preços e acessibilidade

public/favicon.svg é uma arte vetorial original de um livro aberto nas cores da aplicação. index.html mantém a referência /favicon.svg; o conteúdo padrão foi substituído.

src/assets/learning-book.json é uma animação original criada para este projeto, sem imagens, fontes, expressões, URLs ou assets externos. A arte original do favicon e dessa animação pode ser reutilizada sob CC0-1.0. A biblioteca lottie-react usa licença MIT. Isso não altera a licença dos demais assets existentes.

A animação é decorativa, aria-hidden, ocupa 6rem e é carregada sob demanda. Com prefers-reduced-motion, não é carregada. O carrossel mantém navegação manual sem movimento nesse modo e pausa no hover e no foco. Clones de transição ficam ocultos para leitores de tela. O reCAPTCHA usa tamanho compacto para caber no formulário móvel.

Preços acadêmicos, sem cobrança ou contratação: Básico R$ 49,90/mês, Essencial R$ 89,90/mês e Premium R$ 149,90/mês. O destaque Premium foi preservado. Nomes e depoimentos continuam fictícios. As três fotografias são ilustrativas, sem vínculo ou endosso das pessoas retratadas, e estão armazenadas localmente; fontes e licença em [src/assets/testimonials/README.md](../src/assets/testimonials/README.md). O carrossel usa setas laterais, indicadores clicáveis e pausa automática ao passar o mouse ou receber foco, além de navegação com setas do teclado, Home e End.

## Verificação segura

```sh
npm test
npm run typecheck
npm run lint
npm run build
```

npm test executa Node e Vitest. SMTP, envio do formulário e verificação Google usam exclusivamente mocks. O antigo servidor SMTP efêmero foi substituído. tests/no-network.mjs bloqueia a rede da suíte Node; a suíte UI bloqueia fetch e substitui widget e player por mocks. O Vitest usa envDir: false para não ler .env.

Cobertura: validação HTTP/CORS; configuração ausente; rejeição, expiração, hostname, JSON inválido, timeout e falha de rede do reCAPTCHA; ordem de validação antes do SMTP; payload; remetente/destinatário/replyTo; bloqueio e reset do widget; submit duplicado; notificações; preços; props; loop do carrossel; movimento reduzido e assets locais.

Resultado local: 37 testes aprovados (18 Node e 19 UI), incluindo navegação por âncoras, dots e teclado; typecheck aprovado, lint aprovado e build aprovado. O bundler emite avisos de eval em módulos do lottie-web durante a análise das dependências; o player utilizado é LottieLight, sem expressões. A instalação reportou 21 alertas de dependências (20 moderados e 1 alto); não foi aplicado audit fix nem atualização geral fora do escopo.

A verificação DOM não substitui inspeção visual em desktop e celular. O navegador integrado estava indisponível nesta sessão; a nova homologação visual e a validação com chaves próprias ficam pendentes. O build gera apenas artefatos locais em dist. Nenhum e-mail real, conexão SMTP real, verificação Google real, commit, push ou deploy foi realizado.

As imagens complementares do Hero já estavam pendentes e não fazem parte destas alterações.
