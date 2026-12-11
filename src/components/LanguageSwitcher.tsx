"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { localizedPath, switchLocalePath } from "@/i18n/navigation";
import { languageMenuLocales, localeLabels, type Locale } from "@/i18n/locales";
import { useLocale } from "@/context/LocaleContext";
import { shouldRedirectToPublishedEnglishQueuePost } from "@/content/blog/queue-redirects";

function languageTarget(pathname: string, locale: Locale): string {
  if (/^\/ru\/privacy\/?$/.test(pathname) && locale !== "ru") return localizedPath(locale, "/contact");
  if (/^\/(?:ru|en)\/(?:lvt-flooring\/?$|products\/)/.test(pathname) && locale !== "ru" && locale !== "en") {
    return localizedPath(locale, "/spc-flooring");
  }
  const match = pathname.match(/^\/([^/]+)\/blog\/([^/]+)\/?$/);
  if (!match) return switchLocalePath(pathname, locale);

  const [, currentLocale, slug] = match;
  if ((currentLocale === "ru") !== (locale === "ru")) return localizedPath(locale, "/blog");
  if (currentLocale === "en" && shouldRedirectToPublishedEnglishQueuePost(slug)) {
    return locale === "en" ? pathname : localizedPath(locale, "/blog");
  }

  return switchLocalePath(pathname, locale);
}

function crossesRussianBoundary(current: Locale, next: Locale) {
  // Start a new document so analytics loaded in another locale don't carry over.
  return (current === "ru") !== (next === "ru");
}

export function LanguageSwitcher() {
  const pathname = usePathname();
  const router = useRouter();
  const { locale } = useLocale();

  return (
    <label className="relative shrink-0">
      <span className="sr-only">{locale === "ru" ? "Язык" : "Language"}</span>
      <select
        value={locale}
        onChange={(e) => {
          const next = e.target.value as Locale;
          const target = languageTarget(pathname, next);
          if (crossesRussianBoundary(locale, next)) window.location.assign(target);
          else router.push(target);
        }}
        className="max-w-[9.5rem] cursor-pointer appearance-none rounded border border-white/20 bg-white/10 py-1.5 pl-2 pr-7 text-xs font-semibold text-white backdrop-blur-sm focus:border-accent focus:outline-none"
        aria-label={locale === "ru" ? "Выбрать язык" : "Select language"}
      >
        {Array.from(new Set([...languageMenuLocales, locale])).map((loc) => (
          <option key={loc} value={loc} className="bg-industrial-dark text-white">
            {localeLabels[loc].short} - {localeLabels[loc].nativeName}
          </option>
        ))}
      </select>
      <span
        className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-industrial-light"
        aria-hidden
      >
        v
      </span>
    </label>
  );
}

export function LanguageLinks({ className = "" }: { className?: string }) {
  const pathname = usePathname();
  const { locale } = useLocale();

  return (
    <ul className={"grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4 " + className}>
      {languageMenuLocales.map((loc) => {
        const href = languageTarget(pathname, loc);
        const className = locale === loc ? "text-sm font-semibold text-accent" : "text-sm text-industrial-light transition-colors hover:text-white";
        const name = localeLabels[loc].nativeName;
        return <li key={loc}>{crossesRussianBoundary(locale, loc)
          ? <a href={href} className={className}>{name}</a> : <Link href={href} className={className}>{name}</Link>}</li>;
      })}
    </ul>
  );
}
