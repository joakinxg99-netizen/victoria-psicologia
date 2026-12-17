import { pathFor, type Lang, type PagePath } from "./site";

export function WhatsAppIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <path d="M16.01 3.2A12.72 12.72 0 0 0 5.08 22.43L3.6 28.8l6.53-1.55A12.7 12.7 0 1 0 16.01 3.2Zm0 2.33a10.37 10.37 0 0 1 8.84 15.8 10.34 10.34 0 0 1-13.9 3.77l-.43-.25-3.87.92.88-3.78-.28-.45A10.38 10.38 0 0 1 16 5.53Zm-4.07 4.9c-.22 0-.58.08-.88.42-.3.35-1.15 1.13-1.15 2.75s1.18 3.18 1.34 3.4c.17.22 2.28 3.65 5.62 4.97 2.78 1.1 3.35.88 3.95.82.6-.05 1.95-.8 2.22-1.57.28-.77.28-1.42.2-1.57-.08-.14-.3-.23-.63-.4-.33-.16-1.95-.96-2.25-1.07-.3-.11-.52-.16-.74.17-.22.33-.85 1.07-1.05 1.29-.2.22-.38.25-.71.08-.33-.16-1.4-.51-2.66-1.64-.98-.88-1.65-1.96-1.84-2.29-.2-.33-.02-.51.15-.67.15-.15.33-.38.5-.58.16-.2.22-.33.33-.55.11-.22.05-.41-.03-.58-.08-.16-.72-1.79-1.02-2.43-.25-.55-.52-.56-.76-.57h-.59Z" />
    </svg>
  );
}

export function InstagramIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="3.7" />
      <path d="M17.4 6.6h.01" />
    </svg>
  );
}

export function LanguageToggle({
  className = "",
  lang,
  path,
}: {
  className?: string;
  lang: Lang;
  path: PagePath;
}) {
  return (
    <div
      role="group"
      aria-label={lang === "pt" ? "Selecionar idioma" : "Seleccionar idioma"}
      className={`inline-flex items-center rounded-full border border-[#e1d3c1] bg-white/46 p-1 text-[0.68rem] font-semibold tracking-[0.18em] text-[#7a6654] shadow-[0_10px_26px_rgba(86,62,40,0.045)] backdrop-blur-xl ${className}`}
    >
      <a
        href={pathFor(path, "pt")}
        hrefLang="pt-BR"
        lang="pt-BR"
        aria-label="Português"
        aria-current={lang === "pt" ? "page" : undefined}
        className={`rounded-full px-3 py-2 transition-colors duration-300 ${
          lang === "pt"
            ? "bg-[#3f332b] text-white shadow-[0_8px_18px_rgba(63,51,43,0.12)]"
            : "hover:bg-white/72 hover:text-[#3f332b]"
        }`}
      >
        PT
      </a>
      <span aria-hidden="true" className="px-1 text-[#c4ad95]">|</span>
      <a
        href={pathFor(path, "es")}
        hrefLang="es"
        lang="es"
        aria-label="Español"
        aria-current={lang === "es" ? "page" : undefined}
        className={`rounded-full px-3 py-2 transition-colors duration-300 ${
          lang === "es"
            ? "bg-[#3f332b] text-white shadow-[0_8px_18px_rgba(63,51,43,0.12)]"
            : "hover:bg-white/72 hover:text-[#3f332b]"
        }`}
      >
        ES
      </a>
    </div>
  );
}
