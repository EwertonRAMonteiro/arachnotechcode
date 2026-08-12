# Deploy — arachnotechcode.tech (VPS + EasyPanel)

O site é estático. O `Dockerfile` faz o build (Node) e serve com Nginx na porta **80**.

---

## Antes de tudo: DNS

No painel onde o domínio `.tech` está registrado, crie/ajuste:

| Tipo | Nome | Valor |
|---|---|---|
| A | `@` | `IP_DO_SEU_VPS` |
| A | `www` | `IP_DO_SEU_VPS` |

> Verifique a propagação antes de emitir o SSL:
> `nslookup arachnotechcode.tech`
> O IP retornado precisa ser o do VPS. Se não for, o Let's Encrypt falha.

⚠️ Hoje o domínio responde com **certificado autoassinado** — é o Traefik do EasyPanel
respondendo sem um certificado emitido para esse domínio. Assim que o domínio estiver
cadastrado no serviço (passo 3) e o DNS apontando certo, o EasyPanel emite o
Let's Encrypt e o aviso some.

---

## Caminho A — GitHub (recomendado: deploy automático a cada push)

### 1. Subir o código
```bash
cd C:\Users\Rubi\Documents\marketing-robo\projetos\arachno\site
git init
git add .
git commit -m "Site ArachnoTechCode"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/arachno-site.git
git push -u origin main
```
(Pode ser repositório **privado** — o EasyPanel conecta via GitHub App.)

### 2. Criar o serviço no EasyPanel
1. **Project** → `arachno` (ou o que já existir) → **+ Service** → **App**
2. Nome: `site`
3. Aba **Source**: `GitHub` → escolha o repositório → branch `main`
4. Aba **Build**: método **Dockerfile** (o arquivo já está na raiz)
5. **Deploy**

### 3. Domínio + SSL
1. No serviço `site` → aba **Domains** → **Add Domain**
2. Host: `arachnotechcode.tech` · Port: **80** · **HTTPS: ligado** · Certificado: **Let's Encrypt**
3. Adicione também `www.arachnotechcode.tech` (mesmo esquema)
4. Salve e aguarde ~1 min. O EasyPanel emite o certificado sozinho.

### 4. Redirecionar www → raiz
No EasyPanel, ao adicionar o domínio `www`, marque a opção de **redirect** para o domínio
principal (ou deixe os dois servindo — o `<link rel="canonical">` do site já aponta para a
raiz, então o SEO não duplica).

### Atualizar o site depois
```bash
git add . && git commit -m "ajustes" && git push
```
O EasyPanel rebuilda sozinho (se *Auto Deploy* estiver ligado).

---

## Caminho B — Sem GitHub (upload manual do build)

Use se preferir não versionar agora.

### 1. Gerar o build local
```bash
npm run build
```
Isso cria a pasta `dist/` (~950 KB).

### 2. Enviar para o VPS
```bash
scp -r dist/* root@IP_DO_VPS:/etc/easypanel/projects/arachno/site/volumes/html/
```
(ajuste o caminho conforme o volume que você montar no passo 3)

### 3. Serviço no EasyPanel
1. **+ Service** → **App** → nome `site`
2. Aba **Source**: `Docker Image` → `nginx:alpine`
3. Aba **Mounts** → **Add Mount** → tipo **Bind**:
   - Host path: `/etc/easypanel/projects/arachno/site/volumes/html`
   - Container path: `/usr/share/nginx/html`
4. Domínio + SSL igual ao passo 3 do Caminho A.

> Nesse caminho, cada atualização exige refazer o `npm run build` e o `scp`.

---

## Conferência pós-deploy

```bash
curl -I https://arachnotechcode.tech
```
Esperado: `HTTP/2 200` e **nenhum** aviso de certificado.

Checklist rápido:
- [ ] `https://arachnotechcode.tech` abre sem aviso de segurança
- [ ] `http://` redireciona para `https://`
- [ ] `https://arachnotechcode.tech/robots.txt` responde
- [ ] `https://arachnotechcode.tech/sitemap.xml` responde
- [ ] Carrossel de posts carrega as imagens
- [ ] Compartilhar o link no WhatsApp/LinkedIn mostra a imagem de preview (og-image)

---

## Estrutura de arquivos do deploy

| Arquivo | Papel |
|---|---|
| `Dockerfile` | Build (Node 20) + runtime (Nginx alpine) |
| `nginx.conf` | Gzip, cache de assets, fallback SPA, headers de segurança |
| `.dockerignore` | Evita copiar `node_modules`/`dist` para a imagem |
| `dist/` | Saída do build (não versionada) |
| `design/` | Fontes editáveis (ex.: `og-image.svg`) — **não** vai para o ar |
