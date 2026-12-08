import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  Award,
  CheckCircle2,
  ChevronRight,
  Clock,
  Lightbulb,
} from "lucide-react";
import { useLanguage, type TKey } from "../i18n/LanguageContext";
import { MAX_POINTS, useSession } from "../state/SessionContext";
import { FACT_KEYS, FACT_ROTATE_MS, LAB_ORDER } from "../data/labData";
import { LabArt } from "../components/visuals/LabArt";
import { Button } from "../components/ui/Button";
import type { LabId } from "../types";

export function HomePage() {
  const { t } = useLanguage();
  const { visitor } = useSession();
  const labsRef = useRef<HTMLElement>(null);
  const name = visitor?.name.split(" ")[0];

  return (
    <>
      <section className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 md:pt-20">
        <div className="max-w-2xl animate-fade-up">
          <p className="inline-flex rounded-full border border-gold/40 bg-surface-base/50 px-4 py-1.5 text-sm text-gold backdrop-blur">
            {name ? t("home.greeting", { name }) : t("home.greetingAnon")}
          </p>
          <h1
            className="mt-5 bg-gradient-to-r from-gold-soft via-white to-sky-300 bg-clip-text pb-1 text-4xl font-bold leading-tight text-transparent sm:text-5xl lg:text-6xl"
            data-testid="home-title"
          >
            {t("hero.headline")}
          </h1>
          <p className="mt-4 text-lg text-ink-muted sm:text-xl">
            {t("hero.sub")}
          </p>
          <Button
            className="mt-8 px-8 text-lg"
            icon={<ArrowDown className="h-5 w-5" aria-hidden />}
            onClick={() =>
              labsRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              })
            }
          >
            {t("hero.cta")}
          </Button>
        </div>
      </section>

      <section
        ref={labsRef}
        className="mx-auto max-w-7xl scroll-mt-20 px-4 sm:px-6"
        aria-labelledby="labs-title"
      >
        <h2 id="labs-title" className="mb-5 text-2xl font-bold">
          {t("labsSection.title")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {LAB_ORDER.map((lab) => (
            <LabCard key={lab} lab={lab} />
          ))}
        </div>
      </section>

      <AchievementsBanner />
      <FactsStrip />
    </>
  );
}

function LabCard({ lab }: { lab: LabId }) {
  const { t } = useLanguage();
  const { goTo, completedLabs } = useSession();
  const done = completedLabs.has(lab);
  const featured = lab === "pcr";
  const k = (suffix: string) => `labs.${lab}.${suffix}` as TKey;

  return (
    <article
      className={`relative flex flex-col rounded-card border p-5 transition ${
        featured
          ? "border-gold bg-surface-lab/90 shadow-xl shadow-black/30"
          : "border-gold/25 bg-surface-raised/80"
      } overflow-hidden !p-0 backdrop-blur-md`}
    >
      <LabArt lab={lab} className="block h-28 w-full" />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <span className="sci text-3xl font-bold text-gold/80">
            {t(k("number"))}
          </span>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${featured ? "bg-gold text-ink-onLight" : "bg-white/5 text-ink-muted"}`}
          >
            {t(k("level"))}
          </span>
        </div>
        <h3 className="mt-3 text-xl font-bold">{t(k("title"))}</h3>
        <p className="text-sm text-ink-muted">{t(k("subtitle"))}</p>
        <p className="mt-3 text-lg font-medium text-gold-soft">
          {t(k("challenge"))}
        </p>
        {featured && (
          <p className="sci mt-2 font-mono text-sm text-ink-primary/90">
            1 → 1,073,741,824
          </p>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="inline-flex items-center gap-1.5 text-sm text-ink-muted">
            <Clock className="h-4 w-4" aria-hidden />
            <span className="sci">{t(k("duration"))}</span>{" "}
            {t("labsSection.minutes")}
          </span>
          {done && (
            <span className="inline-flex items-center gap-1 text-sm font-bold text-feedback-ok">
              <CheckCircle2 className="h-4 w-4" aria-hidden />
              {t("labsSection.done")}
            </span>
          )}
        </div>
        <Button
          variant={featured ? "primary" : "secondary"}
          className="mt-4 w-full"
          onClick={() => goTo(lab)}
          icon={
            <ChevronRight className="h-5 w-5 rtl:-scale-x-100" aria-hidden />
          }
        >
          {done ? t("labsSection.again") : t("labsSection.enter")}
        </Button>
      </div>
    </article>
  );
}

function AchievementsBanner() {
  const { t } = useLanguage();
  const { goTo, completedLabs } = useSession();
  return (
    <section className="mx-auto mt-10 max-w-7xl px-4 sm:px-6">
      <div className="flex flex-col items-start gap-4 rounded-card border border-gold/40 bg-gradient-to-r from-surface-lab/80 to-surface-raised/70 p-5 backdrop-blur-md sm:flex-row sm:items-center sm:p-6">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-gold/15">
          <Award className="h-8 w-8 text-gold" aria-hidden />
        </span>
        <div className="flex-1">
          <h2 className="text-xl font-bold">{t("home.bannerTitle")}</h2>
          <p className="text-ink-muted">
            {t("home.bannerBody", { max: MAX_POINTS })}
          </p>
        </div>
        <Button
          variant={completedLabs.size ? "primary" : "secondary"}
          onClick={() => goTo("results")}
          icon={
            <ChevronRight className="h-5 w-5 rtl:-scale-x-100" aria-hidden />
          }
        >
          {t("home.bannerCta")}
        </Button>
      </div>
    </section>
  );
}

function FactsStrip() {
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % FACT_KEYS.length),
      FACT_ROTATE_MS,
    );
    return () => window.clearInterval(id);
  }, [cycle]);

  const next = () => {
    setIndex((i) => (i + 1) % FACT_KEYS.length);
    setCycle((c) => c + 1);
  };

  return (
    <section
      className="mx-auto mt-10 max-w-7xl px-4 sm:px-6"
      aria-live="polite"
    >
      <div className="flex flex-col gap-4 rounded-card border border-gold/25 bg-surface-raised/75 p-5 backdrop-blur-md sm:flex-row sm:items-center">
        <div className="flex items-center gap-3 sm:w-44 sm:shrink-0">
          <Lightbulb className="h-6 w-6 shrink-0 text-gold" aria-hidden />
          <h2 className="font-bold text-gold">{t("facts.title")}</h2>
        </div>
        <p key={index} className="flex-1 animate-fade-up text-lg">
          {t(`facts.items.${FACT_KEYS[index]}` as TKey)}
        </p>
        <div className="flex items-center gap-3">
          <span className="sci text-sm text-ink-muted">
            {index + 1}/{FACT_KEYS.length}
          </span>
          <Button
            variant="secondary"
            onClick={next}
            icon={
              <ChevronRight className="h-5 w-5 rtl:-scale-x-100" aria-hidden />
            }
          >
            {t("facts.next")}
          </Button>
        </div>
      </div>
    </section>
  );
}
