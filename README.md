# ArachnoTechCode — Site institucional

Site estático (Vite + React + TypeScript + Tailwind + Motion) para
**ArachnoTechCode Soluções em Software** — Itajaí/SC.

Produção: **https://arachnotechcode.tech**

## Rodar localmente

```bash
npm install
npm run dev      # http://localhost:5180
```

## Build de produção

```bash
npm run build    # gera a pasta dist/ (arquivos estáticos)
npm run preview  # serve o build localmente para conferir
```

O diretório de saída para deploy é **`dist/`**.

## Onde editar o conteúdo

Todos os textos ficam em `src/content/` — dá pra editar sem tocar em componente:

| Arquivo | O que controla |
|---|---|
| `site.ts` | Marca, contatos (WhatsApp, e-mail, redes), navegação, Hero, Problema, CTA |
| `method.ts` | Os 5 passos do Método (01–05) |
| `solutions.ts` | Cards de Soluções (título, texto, ícone) |
| `cases.ts` | Os 3 cases e suas etapas/legendas |
| `products.ts` | Produtos (Oxcidria, Aggios) e o bloco "Quem faz acontecer" |

- **Cores da marca:** `tailwind.config.ts` e `src/index.css` (variáveis `--bg`, `--surface`, `--accent`...).
- **Logo/aranha:** `src/components/SpiderLogo.tsx` (SVG inline). Favicon em `public/favicon.svg`.

## Estrutura

```
src/
├── content/      textos editáveis
├── components/   Header, Footer, SpiderLogo, FlowDiagram, Reveal, WhatsAppButton...
├── sections/     Hero, Problem, Method, Solutions, Cases, Products, CTA
├── lib/motion.ts presets de animação (spring, stagger, viewport)
├── App.tsx       composição das seções
└── index.css     tema + tokens
public/           favicon.svg · aranha.png · og-image.png/.svg · robots.txt · sitemap.xml
```

## Ícones de contato / links a conferir

Em `src/content/site.ts`, confirme antes de publicar:
- `whatsapp` → `https://wa.me/5547997828357`
- `email` → `ewertonra.monteiro@gmail.com`
- `linkedinCompany`, `linkedinPerson`, `instagram` → **ajuste as URLs reais** (estão com o slug provável).

## Acessibilidade e performance

- HTML semântico, foco visível, `prefers-reduced-motion` respeitado (animações somem).
- Fontes com `display=swap`; SVG inline em vez de imagens pesadas.
- Sem backend, sem coleta de dados, sem formulário — contato é link direto.

## Deploy (SSL válido automático)

O domínio hoje responde com **certificado autoassinado** — o host precisa emitir SSL válido
(os três abaixo fazem de graça). Escolha um:

### Cloudflare Pages (recomendado — combina com seu fluxo)
1. `npm run build`.
2. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Upload assets**
   (ou conecte o repositório Git).
3. Build command: `npm run build` · Output directory: `dist`.
4. Em **Custom domains**, adicione `arachnotechcode.tech` e `www.arachnotechcode.tech`.
   O Cloudflare emite o SSL automaticamente.
5. Redirecionamento `www` → raiz: crie uma **Redirect Rule** (ou Bulk Redirect) de
   `www.arachnotechcode.tech/*` para `https://arachnotechcode.tech/$1` (301).
6. **Always Use HTTPS**: SSL/TLS → Edge Certificates → ligar *Always Use HTTPS*.

### Netlify
- Arraste a pasta `dist/` em app.netlify.com, ou conecte o Git (build `npm run build`, publish `dist`).
- Domains → adicionar `arachnotechcode.tech` → SSL automático (Let's Encrypt).

### Vercel
- `vercel --prod` (framework Vite detectado; output `dist`).
- Settings → Domains → adicionar o domínio → SSL automático.

### VPS próprio (Nginx + Let's Encrypt)
Se for servir do seu VPS em vez de um host gerenciado:
```nginx
server {
  server_name arachnotechcode.tech www.arachnotechcode.tech;
  root /var/www/arachno/dist;
  index index.html;
  location / { try_files $uri $uri/ /index.html; }
}
```
Depois: `sudo certbot --nginx -d arachnotechcode.tech -d www.arachnotechcode.tech` para o SSL válido,
e um `server` extra redirecionando `www` → raiz e `http` → `https`.

> Dica: a forma mais simples e sem manutenção é **Cloudflare Pages** servindo o `dist/`,
> mantendo o VPS só para o que precisa de backend.

Passo a passo detalhado do deploy: veja [DEPLOY.md](DEPLOY.md).
