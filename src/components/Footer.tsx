import { site } from "@/content/site";
import { Wordmark } from "./Wordmark";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-line bg-bg">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Wordmark />
          <p className="mt-4 max-w-xs text-sm text-muted">
            {site.brand.full} · {site.brand.location}. Sistemas que seguem o fluxo real da sua
            operação.
          </p>
        </div>

        <nav aria-label="Rodapé — navegação">
          <h3 className="eyebrow mb-3">Navegação</h3>
          <ul className="space-y-2">
            {site.nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="text-sm text-muted transition-colors hover:text-text">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="eyebrow mb-3">Contato & redes</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <a
                href={site.contact.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted transition-colors hover:text-accent"
              >
                WhatsApp
              </a>
            </li>
            <li>
              <a
                href={`mailto:${site.contact.email}`}
                className="text-muted transition-colors hover:text-accent"
              >
                {site.contact.email}
              </a>
            </li>
            <li>
              <a
                href={site.contact.linkedinCompany}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted transition-colors hover:text-accent"
              >
                LinkedIn da empresa
              </a>
            </li>
            <li>
              <a
                href={site.contact.linkedinPerson}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted transition-colors hover:text-accent"
              >
                LinkedIn do Ewerton
              </a>
            </li>
            <li>
              <a
                href={site.contact.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted transition-colors hover:text-accent"
              >
                Instagram
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-6 text-xs text-muted sm:flex-row">
          <span>
            © {year} {site.brand.full}
          </span>
          <span className="font-mono tracking-wider">{"// "}feito em Itajaí/SC</span>
        </div>
      </div>
    </footer>
  );
}
