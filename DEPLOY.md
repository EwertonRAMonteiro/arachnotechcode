# Deploy — arachnotechcode.tech

Site 100% estático. Repositório: `EwertonRAMonteiro/arachnotechcode`.

> **Estado atual do domínio:** já está na Cloudflare, com SSL válido, respondendo `404`
> (porque ainda não há destino configurado). Por isso o caminho recomendado é
> **Cloudflare Pages** — o domínio já mora lá.

---

## Caminho principal — Cloudflare Pages

### 1. Enviar o código
```bash
cd C:\Users\Rubi\Documents\marketing-robo\projetos\arachno\site
git push
```

### 2. Criar o projeto no Cloudflare
1. Acesse **dash.cloudflare.com** → menu lateral **Workers & Pages**
2. **Create** → aba **Pages** → **Connect to Git**
3. Autorize o GitHub e escolha o repositório **`arachnotechcode`**
4. Branch de produção: **`main`**

### 3. Configurações de build

| Campo | Valor |
|---|---|
| Framework preset | `Vite` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | *(deixe vazio — a raiz do repo já é o site)* |

O arquivo `.node-version` fixa o Node 22 no build (o Vite 8 pede 20.19+ ou 22.12+).

5. **Save and Deploy** → o primeiro build leva ~1–2 min.
   Ao final você recebe uma URL `*.pages.dev` para conferir.

### 4. Apontar o domínio
1. No projeto → aba **Custom domains** → **Set up a custom domain**
2. Digite `arachnotechcode.tech` → **Continue** → **Activate domain**
3. Repita para `www.arachnotechcode.tech`

Como a zona já está na Cloudflare, o registro DNS é ajustado **automaticamente** e o
certificado é emitido em poucos minutos. O `404` atual desaparece assim que o domínio
for ativado no projeto.

### 5. Redirecionar www → raiz (opcional)
**Rules** → **Redirect Rules** → **Create rule**:
- Se: `Hostname` **equals** `www.arachnotechcode.tech`
- Então: **Dynamic redirect** → `concat("https://arachnotechcode.tech", http.request.uri.path)` → **301**

> O `<link rel="canonical">` do site já aponta para a raiz, então o SEO não duplica
> mesmo sem essa regra.

### Atualizar o site depois
```bash
git add . && git commit -m "ajustes" && git push
```
A Cloudflare rebuilda e publica sozinha a cada push na `main`.

---

## Conferência pós-deploy

```bash
curl -I https://arachnotechcode.tech
```
Esperado: `HTTP/2 200` (hoje retorna `404`).

- [ ] `https://arachnotechcode.tech` abre o site, sem aviso de segurança
- [ ] `/robots.txt` e `/sitemap.xml` respondem
- [ ] O carrossel carrega as imagens dos posts
- [ ] Link compartilhado no WhatsApp/LinkedIn mostra a og-image

---

## Alternativa — VPS + EasyPanel

Os arquivos `Dockerfile`, `nginx.conf` e `nginx-security.conf` estão prontos e testados
(imagem builda e serve corretamente). Guarde-os caso queira migrar para o VPS depois.

1. Aponte um registro **A** para o IP do VPS, em modo **DNS only** (nuvem cinza).
   ⚠️ Com o proxy ligado (nuvem laranja), o Let's Encrypt do EasyPanel **falha** —
   o desafio HTTP-01 não chega ao servidor de origem.
2. EasyPanel → **+ Service** → **App** → fonte **GitHub** → build por **Dockerfile**
3. Aba **Domains** → adicionar o domínio na porta **80** com **Let's Encrypt**
4. Depois de emitido o certificado, se quiser religar o proxy da Cloudflare,
   use o modo SSL **Full (strict)**.

---

## Arquivos do deploy

| Arquivo | Papel |
|---|---|
| `.node-version` | Fixa Node 22 no build da Cloudflare |
| `Dockerfile` | Build (Node 22) + runtime (Nginx alpine) — só para o caminho VPS |
| `nginx.conf` / `nginx-security.conf` | Gzip, cache, fallback SPA e headers de segurança — só para o VPS |
| `dist/` | Saída do build (não versionada) |
| `design/` | Fontes editáveis (`og-image.svg`) — não vai para o ar |
