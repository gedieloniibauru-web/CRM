# Deploy em hospedagem compartilhada (HostGator / cPanel)

Este guia assume um plano de hospedagem compartilhada com cPanel, PHP 8.2+ e
MySQL — exatamente o que motivou a escolha de Laravel (backend) + build
estático do React (frontend) na Fase 1, em vez de depender do Node.js
Selector do cPanel.

## Visão geral da topologia

- **Backend (API Laravel)**: um subdomínio próprio, ex. `api.seudominio.com.br`,
  com o *document root* apontando para a pasta `public/` do Laravel.
- **Frontend (React build estático)**: o domínio principal ou outro
  subdomínio, ex. `app.seudominio.com.br`, servindo os arquivos gerados por
  `npm run build`.
- Comunicação entre os dois via HTTPS + tokens Bearer (Sanctum) — não há
  cookies compartilhados, então não é necessário que estejam no mesmo domínio.

## 1. Preparar o banco de dados no cPanel

1. Em **MySQL® Databases**, crie um banco (o cPanel prefixa automaticamente
   com o seu usuário, ex. `usuario_crm`).
2. Crie um usuário MySQL e uma senha forte, e associe-o ao banco com todos os
   privilégios.
3. Anote banco, usuário, senha e host (geralmente `localhost`).

## 2. Preparar o backend localmente antes do upload

```bash
cd backend
composer install --no-dev --optimize-autoloader
```

Copie `.env.example` para `.env` e preencha para produção:

```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://api.seudominio.com.br
FRONTEND_URL=https://app.seudominio.com.br

DB_CONNECTION=mysql
DB_HOST=localhost
DB_DATABASE=usuario_crm
DB_USERNAME=usuario_crmuser
DB_PASSWORD=sua-senha-forte

MAIL_MAILER=smtp
MAIL_HOST=mail.seudominio.com.br   # ou um provedor transacional (Brevo, etc.)
MAIL_PORT=587
MAIL_USERNAME=contato@seudominio.com.br
MAIL_PASSWORD=sua-senha-de-email
MAIL_FROM_ADDRESS=contato@seudominio.com.br

MERCADOPAGO_ACCESS_TOKEN=seu-access-token-de-producao
MERCADOPAGO_PUBLIC_KEY=sua-public-key-de-producao
MERCADOPAGO_WEBHOOK_SECRET=seu-webhook-secret

SANCTUM_TOKEN_EXPIRATION=43200
TRUSTED_PROXIES=
```

Gere a `APP_KEY` uma única vez (antes do primeiro deploy — nunca regenere
depois, pois invalida dados já criptografados):

```bash
php artisan key:generate
```

**Nunca** faça upload do `.env` de desenvolvimento por engano — ele contém
credenciais locais diferentes das de produção.

## 3. Estrutura de pastas no servidor

Hospedagem compartilhada normalmente só expõe publicamente o conteúdo de
`public_html` (ou o *document root* configurado por subdomínio). O Laravel
**não pode** ter sua raiz inteira dentro de uma pasta pública — apenas a
subpasta `public/` deve ser acessível pela web.

Estrutura recomendada (via File Manager ou FTP/SFTP):

```
/home/usuario/
├── crm-backend/              ← todo o conteúdo de backend/ (fora de public_html)
│   ├── app/, routes/, vendor/, .env, etc.
│   └── public/                ← esta é a pasta que deve virar o document root
└── crm-frontend/              ← arquivos gerados por `npm run build` (dist/)
```

No cPanel, em **Domains** (ou **Subdomains**, dependendo da versão), ao criar
`api.seudominio.com.br`, defina o *Document Root* diretamente como
`/home/usuario/crm-backend/public`. Isso evita ter que copiar/symlink a pasta
`public/` manualmente e mantém o restante do código Laravel fora do alcance
público.

Se o seu plano não permitir customizar o document root de um subdomínio,
alternativa: aponte o subdomínio para `crm-backend/public_html_api` e copie
(ou crie um symlink, se o host permitir) o conteúdo de `public/` do Laravel
para lá, ajustando `index.php` para apontar corretamente para
`../crm-backend/vendor/autoload.php` e `../crm-backend/bootstrap/app.php`.

Envie `crm-backend/` via FTP/SFTP ou Git (se disponível no plano), excluindo
`node_modules` (não se aplica ao backend) e sem apagar o `.env` que você
configurou.

## 4. Rodar migrations e otimizações

Se o plano tiver acesso SSH ou **Terminal** no cPanel:

```bash
cd ~/crm-backend
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan event:cache
```

Sem acesso a terminal, a maioria dos hosts cPanel oferece um **"Setup PHP
App"**/terminal web limitado, ou você pode rodar as migrations uma única vez
localmente contra o banco de produção (definindo temporariamente as
credenciais de produção no seu `.env` local) — não é o ideal, mas funciona
quando SSH não está disponível.

## 5. Permissões de escrita

O Laravel precisa gravar em `storage/` e `bootstrap/cache/`:

```bash
chmod -R 775 storage bootstrap/cache
```

(Lembre do problema já visto em ambiente Windows/OneDrive na Fase 1 — em
Linux compartilhado o sintoma é diferente, mas a causa raiz é a mesma:
Laravel precisa conseguir escrever nessas duas pastas.)

## 6. Cron job (scheduler do Laravel)

Nosso comando `invoices:mark-overdue` roda diariamente através do scheduler
do Laravel (`routes/console.php`), que por sua vez depende de UM único cron
job, padrão oficial do Laravel para hospedagem compartilhada:

Em **cPanel → Cron Jobs**, adicione (rodando a cada minuto):

```
* * * * * cd /home/usuario/crm-backend && php artisan schedule:run >> /dev/null 2>&1
```

Não é necessário (nem recomendado, sem suporte a processos persistentes)
configurar `queue:work` — a fila roda em modo `sync` (execução imediata),
conforme decidido na Fase 1.

## 7. Build e deploy do frontend

O frontend é uma SPA estática — o build já embute a URL da API, então gere-o
**depois** de definir a variável de produção:

```bash
cd frontend
echo "VITE_API_URL=https://api.seudominio.com.br/api" > .env.production
npm run build
```

Envie o conteúdo da pasta `dist/` para o document root do domínio/subdomínio
do frontend (ex. `app.seudominio.com.br` ou o `public_html` principal).

Como é uma SPA com rotas do lado do cliente (React Router), adicione um
`.htaccess` na raiz do frontend para redirecionar todas as rotas para
`index.html`:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

## 8. HTTPS/SSL

Ative o **AutoSSL** (Let's Encrypt gratuito) no cPanel para os dois
domínios/subdomínios. Depois de ativo, confirme que `APP_URL` e
`FRONTEND_URL` no `.env` do backend usam `https://`, e que
`VITE_API_URL` do frontend também — nada na aplicação está hardcoded para
`http://`, mas essas variáveis de ambiente precisam refletir o protocolo
correto para CORS e para os links de recuperação de senha funcionarem.

## 9. Configurar o webhook do Mercado Pago

Quando as credenciais reais estiverem disponíveis (ver nota da Fase 4 sobre
`MERCADOPAGO_ACCESS_TOKEN`), configure no painel do Mercado Pago a URL de
notificação para:

```
https://api.seudominio.com.br/api/webhooks/mercadopago
```

## 10. Checklist pós-deploy

- [ ] `https://api.seudominio.com.br/api/health` retorna `{"status":"ok"}`
- [ ] Login funciona a partir do frontend publicado
- [ ] Cron job rodando (verifique `storage/logs/laravel.log` no dia seguinte,
      ou rode `php artisan invoices:mark-overdue` manualmente para conferir)
- [ ] Cadeado HTTPS válido nos dois domínios
- [ ] `APP_DEBUG=false` (nunca deixe `true` em produção — vaza stack traces)
- [ ] `.env` não está acessível publicamente (teste
      `https://api.seudominio.com.br/.env` — deve dar 403/404)
- [ ] Se o MultiPHP Manager do seu plano permitir, desative `expose_php` nas
      configurações de PHP do domínio, para não expor a versão do PHP no
      header `X-Powered-By`
