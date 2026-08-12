// Posts do carrossel "Quem faz acontecer".
// As imagens ficam em public/posts/ (WebP otimizado, 860x1152).
// Para trocar um post: substitua o arquivo e ajuste title/text/tag aqui.

export const postsContent = {
  eyebrow: "No meu feed",
  title: "O que eu ando publicando",
  subtitle:
    "Bastidor técnico, método e os sistemas que estou construindo — direto do LinkedIn e do Instagram.",
  cta: "Ver no LinkedIn",
  items: [
    {
      src: "/posts/01-fluxo.webp",
      tag: "Método",
      title: "O sistema nasce do seu fluxo",
      text: "Antes de escrever código, eu desenho como a sua operação realmente funciona.",
    },
    {
      src: "/posts/02-integracoes.webp",
      tag: "Integrações",
      title: "Sistemas isolados, agora integrados",
      text: "APIs, sistemas legados, WhatsApp, bancos e serviços do governo — ligados com segurança.",
    },
    {
      src: "/posts/03-full-stack.webp",
      tag: "Full-stack",
      title: "Do banco de dados à tela",
      text: "Modelagem, backend, interface e infraestrutura. Quem desenha é quem constrói.",
    },
    {
      src: "/posts/04-ponta-a-ponta.webp",
      tag: "Ponta a ponta",
      title: "Do relatório ao pagamento",
      text: "Relatórios, contas a pagar, nota fiscal e transferência em massa — na mesma plataforma.",
    },
    {
      src: "/posts/05-follow-up.webp",
      tag: "Bastidor",
      title: "Follow-up não é dom. É agenda.",
      text: "3 lições de um ano construindo um CRM completo, do zero, para um grupo do setor de saúde.",
    },
    {
      src: "/posts/06-aggios.webp",
      tag: "Aggios",
      title: "Você perde licitações que nem sabe que existem",
      text: "O Aggios monitora os editais por você. O robô vasculha; a decisão de participar é sua.",
    },
    {
      src: "/posts/07-agente-ia.webp",
      tag: "IA aplicada",
      title: "Esses posts foram feitos por um agente de IA",
      text: "Eu escrevo e escolho a foto. O agente diagrama as peças de cada rede sozinho — e eu construí ele.",
    },
  ],
} as const;
