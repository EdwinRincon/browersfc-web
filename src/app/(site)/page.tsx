import { Section } from "@/components/layout/section";
import { Container } from "@/components/layout/container";
import { LatestArticles } from "@/features/articles/article-list";
import { HomeHero } from "@/features/matches/home-hero";
import { MatchColumns } from "@/features/matches/match-columns";
import { SquadPreview } from "@/features/squad/squad";

/** The page is the same for everybody, so it is served without running any code. */
export const ensureStatic = "navigation";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <Container className="py-12 sm:py-20">
        <MatchColumns limit={3} />
      </Container>
      <Section title="Plantilla" more={{ href: "/team", label: "Ver todo el equipo" }} tinted>
        <SquadPreview limit={6} />
      </Section>
      <Section title="Noticias" more={{ href: "/articles", label: "Ver todas las noticias" }}>
        <LatestArticles limit={4} />
      </Section>
    </>
  );
}
