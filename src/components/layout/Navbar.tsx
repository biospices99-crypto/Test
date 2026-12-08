import { useState } from "react";
import {
  Dna,
  House,
  Languages,
  Maximize,
  RotateCcw,
  Trophy,
} from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";
import { LAB_IDS, useSession } from "../../state/SessionContext";
import { Button } from "../ui/Button";
import { Dialog } from "../ui/Dialog";
import { useKiosk } from "./KioskGuard";

export function Navbar() {
  const { t, toggleLang } = useLanguage();
  const { screen, goTo, completedLabs, resetSession } = useSession();
  const { kiosk } = useKiosk();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(() =>
    Boolean(document.fullscreenElement),
  );

  const navItem = (active: boolean) =>
    `inline-flex min-h-touch min-w-touch items-center justify-center gap-2 rounded-full px-3 sm:px-4 transition ${
      active ? "bg-gold/15 text-gold" : "text-ink-primary hover:bg-white/5"
    }`;

  return (
    <header className="sticky top-0 z-30 print:hidden border-b border-gold/20 bg-surface-base/60 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2 sm:px-6">
        <button
          type="button"
          onClick={() => goTo(screen === "welcome" ? "welcome" : "home")}
          className="me-auto flex min-h-touch items-center gap-3 rounded-full pe-2 text-start"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold/40 bg-surface-raised">
            <Dna className="h-6 w-6 text-gold" aria-hidden />
          </span>
          <span className="hidden flex-col leading-tight sm:flex">
            <span className="text-lg font-bold ltr:tracking-wide">
              {t("meta.title")}
            </span>
            <span className="text-xs text-ink-muted">{t("meta.tagline")}</span>
          </span>
        </button>

        {screen !== "welcome" && screen !== "admin" && (
          <>
            <button
              type="button"
              onClick={() => goTo("home")}
              className={navItem(screen === "home")}
              aria-label={t("nav.home")}
            >
              <House className="h-5 w-5" aria-hidden />
              <span className="hidden md:inline">{t("nav.home")}</span>
            </button>

            <button
              type="button"
              onClick={() => goTo("results")}
              className={navItem(screen === "results")}
              aria-label={t("nav.results")}
            >
              <Trophy className="h-5 w-5" aria-hidden />
              <span className="hidden md:inline">{t("nav.results")}</span>
              <span className="sci rounded-full bg-surface-raised px-2 text-sm text-gold">
                {completedLabs.size}/{LAB_IDS.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className={navItem(false)}
              aria-label={t("nav.restart")}
            >
              <RotateCcw className="h-5 w-5" aria-hidden />
              <span className="hidden lg:inline">{t("nav.restart")}</span>
            </button>
          </>
        )}

        {kiosk && document.fullscreenEnabled && !fullscreen && (
          <button
            type="button"
            onClick={() =>
              document.documentElement.requestFullscreen().then(
                () => setFullscreen(true),
                () => undefined,
              )
            }
            className={navItem(false)}
            aria-label={t("nav.fullscreen")}
          >
            <Maximize className="h-5 w-5" aria-hidden />
          </button>
        )}

        <button
          type="button"
          onClick={toggleLang}
          aria-label={t("nav.languageLabel")}
          className="inline-flex min-h-touch min-w-touch items-center gap-2 rounded-full border border-gold/50 px-4 font-bold text-gold transition hover:bg-gold/10"
        >
          <Languages className="h-5 w-5" aria-hidden />
          <span lang={t("nav.language") === "EN" ? "en" : "ar"}>
            {t("nav.language")}
          </span>
        </button>
      </nav>

      <Dialog
        open={confirmOpen}
        title={t("restartDialog.title")}
        onClose={() => setConfirmOpen(false)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              {t("restartDialog.cancel")}
            </Button>
            <Button
              onClick={() => {
                setConfirmOpen(false);
                resetSession();
              }}
            >
              {t("restartDialog.confirm")}
            </Button>
          </>
        }
      >
        {t("restartDialog.body")}
      </Dialog>
    </header>
  );
}
