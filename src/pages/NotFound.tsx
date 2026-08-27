import { useLocation } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";

const copy = {
  tr: { title: "Sayfa bulunamadı", body: "Aradığınız sayfa taşınmış veya hiç var olmamış olabilir.", link: "Ana sayfaya dön" },
  en: { title: "Page not found", body: "The page you are looking for has moved or never existed.", link: "Return to home" },
  fr: { title: "Page introuvable", body: "La page que vous cherchez a été déplacée ou n'a jamais existé.", link: "Retour à l'accueil" },
} as const;

const NotFound = () => {
  const location = useLocation();
  // Intentionally no console logging in production builds.
  void location;
  const { lang } = useLanguage();
  const t = copy[lang] ?? copy.en;

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <div className="px-6 text-center">
        <h1 className="mb-4 text-4xl font-bold">404</h1>
        <p className="mb-2 text-xl text-foreground">{t.title}</p>
        <p className="mb-4 text-sm text-muted-foreground">{t.body}</p>
        <a href="/" className="text-primary underline hover:text-primary/90">
          {t.link}
        </a>
      </div>
    </div>
  );
};

export default NotFound;
