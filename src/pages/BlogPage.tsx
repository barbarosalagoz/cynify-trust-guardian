import { Link } from "react-router-dom";
import { Calendar, ArrowRight, Tag } from "lucide-react";
import LandingNav from "@/components/landing/LandingNav";
import ComplianceFooter from "@/components/landing/ComplianceFooter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAutoLang } from "@/hooks/useAutoLang";
import { blogPosts } from "@/data/blogPosts";

const BlogPage = () => {
  const { lang, t } = useLanguage();
  useAutoLang();

  const dateLocale = lang === "tr" ? "tr-TR" : "en-US";

  return (
    <div className="min-h-screen flex flex-col">
      <LandingNav />
      <main className="flex-1 pt-28 md:pt-32 pb-16 md:pb-24">
        <div className="container max-w-6xl px-4">
          <header className="text-center mb-12 md:mb-16">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 text-primary px-3 py-1 text-xs font-semibold mb-4">
              <Tag className="h-3 w-3" />
              {t("blog.eyebrow")}
            </div>
            <h1 className="font-display text-3xl md:text-5xl font-bold text-foreground tracking-tight mb-4">
              {t("blog.title")}
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              {t("blog.description")}
            </p>
          </header>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogPosts.map((post) => {
              const date = new Date(post.publishedAt).toLocaleDateString(dateLocale, {
                year: "numeric",
                month: "short",
                day: "numeric",
              });
              return (
                <Card
                  key={post.slug}
                  id={post.slug}
                  className="group flex flex-col border-border/60 bg-card hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  <CardContent className="p-6 flex flex-col flex-1">
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 text-primary px-2.5 py-1 font-semibold">
                        {post.category[lang]}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" /> {date}
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-foreground leading-snug mb-2 group-hover:text-primary transition-colors">
                      {post.title[lang]}
                    </h2>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-5 flex-1">
                      {post.excerpt[lang]}
                    </p>
                    <div className="flex items-center justify-between pt-4 border-t border-border/50">
                      <span className="text-xs text-muted-foreground">
                        {post.readMinutes} {t("blog.minRead")}
                      </span>
                      <Button variant="ghost" size="sm" className="text-primary hover:text-primary -mr-2" asChild>
                        <Link to={`${lang === "tr" ? "/tr/blog" : "/blog"}#${post.slug}`}>
                          {t("blog.readMore")}
                          <ArrowRight className="ml-1 h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="mt-16 rounded-2xl border border-border/60 bg-muted/30 p-8 md:p-10 text-center">
            <h3 className="font-display text-xl md:text-2xl font-bold text-foreground mb-2">
              {t("blog.ctaTitle")}
            </h3>
            <p className="text-sm text-muted-foreground max-w-xl mx-auto mb-5">
              {t("blog.ctaDesc")}
            </p>
            <Button asChild size="lg">
              <Link to="/demo">{t("blog.ctaButton")}</Link>
            </Button>
          </div>
        </div>
      </main>
      <ComplianceFooter />
    </div>
  );
};

export default BlogPage;