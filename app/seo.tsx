import type { Metadata } from "next";
import {
  alternates, email, instagramUrl, languages, name, origin, pathFor,
  type Lang, type PagePath, type ServicePath,
} from "./site";

type Summary = { title: string; description: string };

const summaries: Record<PagePath, Record<Lang, Summary>> = {
  "/": {
    pt: {
      title: "Psicóloga clínica e terapia de casal",
      description: "Dra. Victoria A. Gómez, psicóloga clínica (CRP 01/19626). Psicoterapia para adultos, casais e famílias em Brasília e online em português e espanhol.",
    },
    es: {
      title: "Psicóloga clínica y terapia de pareja",
      description: "Dra. Victoria A. Gómez, psicóloga clínica (CRP 01/19626). Psicoterapia para adultos, parejas y familias en Brasilia y online en español y portugués.",
    },
  },
  "/terapia-de-casal": {
    pt: {
      title: "Terapia de casal em Brasília e online",
      description: "Terapia de casal com a Dra. Victoria A. Gómez em português e espanhol. Atendimento presencial em Brasília e online no Brasil e no exterior.",
    },
    es: {
      title: "Terapia de pareja en Brasilia y online",
      description: "Terapia de pareja con la Dra. Victoria A. Gómez en español y portugués. Atención presencial en Brasilia y online en Brasil y en el exterior.",
    },
  },
  "/brasileiros-no-exterior": {
    pt: {
      title: "Psicoterapia para brasileiros no exterior",
      description: "Psicoterapia online internacional para brasileiros no exterior e pessoas de língua espanhola. Atendimento em português e espanhol com a Dra. Victoria A. Gómez.",
    },
    es: {
      title: "Psicoterapia para brasileños en el exterior",
      description: "Psicoterapia online internacional para brasileños en el exterior e hispanohablantes. Atención en español y portugués con la Dra. Victoria A. Gómez.",
    },
  },
  "/intervencao-em-crise": {
    pt: {
      title: "Intervenção em crise",
      description: "Atendimento psicológico em situações de crise emocional e sofrimento intenso com a Dra. Victoria A. Gómez. Consultas em Brasília e online.",
    },
    es: {
      title: "Intervención en crisis",
      description: "Atención psicológica en situaciones de crisis emocional y sufrimiento intenso con la Dra. Victoria A. Gómez. Consultas en Brasilia y online.",
    },
  },
  "/saude-mental-no-trabalho": {
    pt: {
      title: "Saúde mental no trabalho",
      description: "Psicoterapia para profissionais e executivos. Atendimento para burnout, estresse no trabalho e sofrimento ocupacional em português e espanhol.",
    },
    es: {
      title: "Salud mental en el trabajo",
      description: "Psicoterapia para profesionales y ejecutivos. Atención para burnout, estrés laboral y sufrimiento en el trabajo en español y portugués.",
    },
  },
  "/supervisao-clinica": {
    pt: {
      title: "Supervisão clínica para psicólogos",
      description: "Supervisão clínica com a Dra. Victoria A. Gómez para psicólogos e profissionais em formação. Terapia de casal e família, casos complexos e intervenção em crise.",
    },
    es: {
      title: "Supervisión clínica para psicólogos",
      description: "Supervisión clínica con la Dra. Victoria A. Gómez para psicólogos y profesionales en formación. Terapia de pareja y familia, casos complejos e intervención en crisis.",
    },
  },
};

export function pageMetadata(path: PagePath, lang: Lang): Metadata {
  const summary = summaries[path][lang];
  const title = path === "/" ? `${name} | ${summary.title}` : `${summary.title} | ${name}`;
  const url = origin + pathFor(path, lang);
  const image = origin + (lang === "es" ? "/es" : "") + "/opengraph-image";
  const common = { title, description: summary.description };
  return {
    ...common,
    metadataBase: new URL(origin),
    verification: { google: "y4q-WHaE9YAdMCEd5EWa4BSRutyfBGToX8u5lFxl85k" },
    alternates: { canonical: url, languages: alternates(path) },
    openGraph: {
      ...common, type: "website", siteName: name, url,
      locale: lang === "pt" ? "pt_BR" : "es_ES",
      images: [{ url: image, width: 1200, height: 630, alt: name }],
    },
    twitter: { ...common, card: "summary_large_image", images: [{ url: image, alt: name }] },
  };
}

type SchemaProps = {
  lang: Lang;
  faqs: readonly { question: string; answer: string }[];
} & (
  | { path: "/"; education: readonly string[] }
  | { path: ServicePath; service: string }
);

export function StructuredData(props: SchemaProps) {
  const { lang, path, faqs } = props;
  const { title, description } = summaries[path][lang];
  const url = origin + pathFor(path, lang);
  const home = origin + pathFor("/", lang);
  const person = { "@id": origin + "/#person" };
  const website = { "@id": origin + "/#website" };
  const breadcrumb = { "@id": url + "#breadcrumb" };
  const service = { "@id": origin + path + "#service" };
  const graph = [
    {
      "@type": "WebSite", ...website, name, url: origin + "/",
      inLanguage: Object.values(languages), publisher: person,
    },
    {
      "@type": "Person", ...person, name, url: origin + "/",
      image: origin + "/victoria-hero.webp", email, sameAs: [instagramUrl],
      jobTitle: "Psicóloga Clínica", knowsLanguage: ["pt", "es"],
      identifier: { "@type": "PropertyValue", propertyID: "CRP", value: "01/19626" },
      ...(props.path === "/" && {
        alumniOf: ["Universidad Nacional de Córdoba", "Universidade de Brasília"].map(
          (name) => ({ "@type": "CollegeOrUniversity", name }),
        ),
        hasCredential: props.education.map((name) => ({
          "@type": "EducationalOccupationalCredential", name,
        })),
      }),
    },
    {
      "@type": path === "/" ? "ProfilePage" : "WebPage",
      "@id": url + "#page", url, name: path === "/" ? name : title, description,
      inLanguage: languages[lang], isPartOf: website,
      mainEntity: path === "/" ? person : service,
      ...(path !== "/" && { breadcrumb }),
      hasPart: {
        "@type": "WebPageElement", "@id": url + "#faq",
        name: lang === "pt" ? "Perguntas frequentes" : "Preguntas frecuentes",
        hasPart: faqs.map(({ question, answer }) => ({
          "@type": "Question", name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    },
    ...(props.path === "/" ? [] : [
      {
        "@type": "Service", ...service, name: props.service, serviceType: props.service,
        url, description, provider: person,
        availableChannel: {
          "@type": "ServiceChannel", serviceUrl: url + "#contato",
          availableLanguage: ["pt", "es"],
        },
      },
      {
        "@type": "BreadcrumbList", ...breadcrumb,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: lang === "pt" ? "Início" : "Inicio", item: home },
          { "@type": "ListItem", position: 2, name: props.service, item: url },
        ],
      },
    ]),
  ];
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
  return <script type="application/ld+json" dangerouslySetInnerHTML={{
    __html: json.replace(/</g, "\\u003c"),
  }} />;
}
