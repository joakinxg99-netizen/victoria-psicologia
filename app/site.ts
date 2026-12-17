export const origin = "https://www.dravictoriagomez.com.br";
export const name = "Dra. Victoria A. Gómez";
export const email = "victoria.ayelen.gomez@gmail.com";
export const whatsappUrl = "https://wa.me/556192868268";
export const instagramUrl = "https://www.instagram.com/victoriagomezpsicologa/";

export const languages = { pt: "pt-BR", es: "es" } as const;
export type Lang = keyof typeof languages;

// Portuguese paths are the stable keys for both versions.
export const spanishPaths = {
  "/": "/es",
  "/terapia-de-casal": "/es/terapia-de-pareja",
  "/brasileiros-no-exterior": "/es/brasilenos-en-el-exterior",
  "/intervencao-em-crise": "/es/intervencion-en-crisis",
  "/saude-mental-no-trabalho": "/es/salud-mental-en-el-trabajo",
  "/supervisao-clinica": "/es/supervision-clinica",
} as const;
export type PagePath = keyof typeof spanishPaths;
export type ServicePath = Exclude<PagePath, "/">;

export function pathFor(path: PagePath, lang: Lang) {
  return lang === "pt" ? path : spanishPaths[path];
}

export function alternates(path: PagePath) {
  return {
    "pt-BR": origin + path,
    es: origin + spanishPaths[path],
    "x-default": origin + path,
  };
}

export function contactEmail(lang: Lang) {
  const subject = lang === "pt" ? "Contato pelo site" : "Contacto desde el sitio web";
  return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
}
