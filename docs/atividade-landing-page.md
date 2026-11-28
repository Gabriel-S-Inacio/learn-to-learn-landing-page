# Guias — Landing Page

Fonte: [material da disciplina](https://maze-leaf-ed4.notion.site/Desenvolvimento-Web-Segundo-BI-3b3f1f16927f803cabcad5d336c35c22), consultado em 18/11/2026.
O conteúdo estava acessível, incluindo as partes Um a Sete. A última parte do guia é
“Netlify Functions”. O material não apresenta uma data de aula para cada parte.
As unidades gerais de Next.js e To-Do List não foram tratadas como requisitos desta landing page.

## Comparação com o projeto

| Item confirmado no guia | Antes | Depois / evidência |
| --- | --- | --- |
| Parte Um: npm, React, TypeScript, Vite, estilos globais e utilitários | Concluído | Preservados, assim como fontes e identidade visual próprias |
| Parte Dois: cabeçalho, menu responsivo e Button reutilizável | Concluído | Preservados; Button aceita eventos, submit e disabled |
| Parte Três: Hero e imagens exportadas do Figma | Parcial | Hero preservado; faltam rectangleOne.png e rectangleTwo.png já apontados no código |
| Parte Quarto: soluções e componente Card | Pendente | Concluído em LandingSections e Card, com texto baseado na proposta já existente |
| Parte Quarto: menu fecha ao navegar e bloqueia rolagem | Pendente | Concluído, com limpeza do efeito, Escape e fechamento ao mudar o breakpoint |
| Desafio: nome e favicon próprios | Concluído | Mantidos sem alterações |
| Parte Cinco: carrossel e TestimonialCard com texto, imagem e estrelas por props | Pendente | Parcial: estrutura concluída, controles anterior/próximo, pausa, pausa ao passar o mouse e movimento reduzido; conteúdo oficial ainda pendente |
| Parte Seis: cartões de planos, destaque premium e responsividade | Pendente | Parcial: estrutura concluída; modalidades ilustrativas e valores sob consulta até definição oficial |
| Parte Seis: Fetch API e tratamento de respostas | Pendente | Concluído em src/services/contact.ts, integrado ao formulário |
| Parte Sete: endpoint send-email, POST/OPTIONS e JSON | Pendente | Concluído em netlify/functions/send-email.ts |
| Parte Sete: validação no servidor, CORS e erros HTTP | Pendente | Concluído: 200, 204, 400, 405, 422, 500; 403 adicional para origem divergente configurada |
| Parte Sete: envio SMTP e credenciais no servidor | Pendente | Parcial: implementado e testado com SMTP local; validação com provedor real depende de configuração autorizada |
| Parte Sete: netlify.toml, alias /api/*, TypeScript das functions | Pendente | Concluído; build inclui checagem de tipos das functions |
| Parte Sete: template de ambiente e proteção do .env | Pendente | Concluído em .env.example e .gitignore |
| Extra: reCAPTCHA v2 | Pendente | Opcional; não implementado, depende de chave e domínio e altera a interface |
| Extras: Toastify e Lottie | Pendente | Opcionais; retorno de envio já é exibido sem biblioteca adicional; animações Lottie não adicionadas |

Não foram inventados depoimentos reais, fotos de clientes, preços, promoções ou
integração de autenticação. “Entrar” permanece desabilitado: não há requisito de
login nos guias. Os novos exemplos de depoimentos e planos são explicitamente
ilustrativos; precisam de conteúdo aprovado para uso comercial.

## Execução local

Use Node.js 24 ou superior (o executor de testes usa suporte nativo a TypeScript),
com as dependências instaladas por `npm ci`.

```sh
npm run dev
npm run dev:netlify
```

Execute um servidor por vez. O primeiro serve somente a interface. Para testar o
formulário e os endpoints, use o segundo e abra `http://localhost:8888`.
O Netlify Dev inicia o Vite em `127.0.0.1:5174` e encaminha as functions. A porta
5173 foi evitada por estar ocupada por outro projeto via Docker. Execute os comandos
no diretório `segundobi/realproject`, onde estão `package.json` e `netlify.toml`.
O modo offline
evita login e acesso às configurações de um site remoto; não faz deploy.

Copie `.env.example` para `.env` e preencha localmente:

| Variável | Finalidade |
| --- | --- |
| SMTP_HOST | Host SMTP do provedor |
| SMTP_PORT | Porta SMTP (587 por padrão) |
| SMTP_SECURE | true para TLS direto, normalmente porta 465; false para STARTTLS, normalmente 587 |
| SMTP_USER | Conta remetente autenticada |
| SMTP_PASS | Senha SMTP ou senha de aplicativo do provedor |
| CONTACT_EMAIL | Destinatário das mensagens |
| ALLOWED_ORIGIN | Origem permitida, sem barra final; deixe vazio no teste local |

Nunca use prefixo `VITE_` para credenciais. Não versione `.env`. Sem configuração
SMTP, uma mensagem válida recebe erro 500 e a interface mantém os campos para nova
tentativa. Isso não deve ser confundido com envio bem-sucedido.

O endpoint principal é `/.netlify/functions/send-email`; o alias é `/api/send-email`.
Ambos recebem POST JSON com `email` e `message`. O servidor limita o e-mail a 254
caracteres e a mensagem a 5000, trata JSON inválido e tipos inesperados, escapa o
HTML e não devolve erros internos do provedor. A origem configurada limita o CORS;
isso não substitui autenticação ou proteção contra abuso.

Exemplo no PowerShell, com Netlify Dev em execução:

```powershell
Invoke-RestMethod -Uri http://localhost:8888/api/send-email -Method Post -ContentType 'application/json' -Body '{"email":"teste@example.com","message":"Olá!"}'
```

Não é preciso usar SMTP real para a suíte automatizada: os testes usam mocks e um
servidor SMTP efêmero em 127.0.0.1, sem entrega externa e sem credenciais reais.

## Verificação

```sh
npm test
npm run lint
npm run build
```

Os testes verificam payload e confirmação no cliente, respostas inválidas, erros de
rede, JSON malformado, tipos inesperados, campos obrigatórios, e-mail, tamanho da
mensagem, CORS, métodos HTTP, falhas de configuração, erros SMTP, escape de HTML,
base64 e envio SMTP completo em servidor local.

Configuração e publicação no painel da Netlify continuam manuais: fornecer as
variáveis de ambiente no contexto Functions e definir ALLOWED_ORIGIN para a URL
pública. Nenhum login, commit, push ou deploy faz parte desta implementação.

### Resultados desta verificação

- `npm test`: 11 testes aprovados, incluindo SMTP local real, sem entrega externa.
- `npm run lint`, `npm run build` e `git diff --check`: aprovados.
- Netlify Dev: interface HTTP 200 e 10 verificações HTTP aprovadas, cobrindo ambos
  os caminhos do endpoint com GET, OPTIONS e POST (JSON inválido, e-mail inválido
  e configuração SMTP ausente).
- Chrome headless em 1440 × 1000 e 390 × 844: navegação, carrossel, formulário com
  respostas simuladas de sucesso/erro, bloqueio durante envio e fechamento do menu
  aprovados; sem exceções JavaScript. Inspeção visual confirmou o ajuste da largura
  do carrossel no celular.
- `npm audit --omit=dev`: nenhuma vulnerabilidade de produção. A instalação
  completa reportou 21 alertas (20 moderados e um alto) incluindo ferramentas de
  desenvolvimento; não foi aplicado `audit fix`, para evitar atualizações fora do escopo.

O recebimento de e-mail em um provedor externo e o ambiente publicado não foram
testados. São as verificações restantes após fornecer as configurações autorizadas.
