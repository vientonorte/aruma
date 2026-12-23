import { ButtonLink, Heading, Overline, Text } from "@/lib/design-system";
import { FlashCatalog } from "@/components/flash-catalog";
import { brandConfig } from "@/lib/brand.config";
import { basePriceLabel, flashConfig, formatAmount } from "@/lib/flash";
import { fill, getDictionary, localePath, type Locale } from "@/lib/i18n/dictionary";
import { withBasePath } from "@/lib/site-path";

/** Catálogo flash compartido por /flash/ (es) y /pt/flash/ (pt-BR). El HTML estático trae la primera página de tarjetas (ver FlashCatalog). */
export function FlashCatalogPage({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const f = t.flashCatalog;
  const email = brandConfig.contactEmail?.trim();
  const price = basePriceLabel(locale);
  const tiers = [...flashConfig.price.tiers].sort((a, b) => a.max_mm - b.max_mm);
  const reservaHref = withBasePath(localePath(locale, "/#reserva"));

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header>
        <Overline>{f.overline}</Overline>
        <h1 className="mt-2 text-[clamp(2rem,10vw,2.5rem)] font-bold leading-tight tracking-[-0.02em] sm:text-[3.5rem] lg:text-[4.5rem]">
          {f.heading}
        </h1>
        <Text size="sm" muted className="mt-3 max-w-2xl">
          {f.intro}
        </Text>
        <p className="mt-4 text-base font-semibold text-gris-texto">
          <span className="sr-only">{t.flash.priceSr}</span>
          {price}
        </p>
        <Text size="sm" muted className="mt-1 max-w-2xl">
          {f.priceNote}
        </Text>
        {tiers.length > 0 && (
          <div className="mt-3">
            <p className="text-sm font-semibold text-gris-texto">{f.tiersTitle}</p>
            <ul className="m-0 mt-1 list-none p-0 text-sm text-gris-texto">
              {tiers.map((tier) => (
                <li key={tier.max_mm}>
                  {fill(f.tierRow, { size: tier.max_mm, price: formatAmount(tier.price) })}
                </li>
              ))}
            </ul>
          </div>
        )}
        <Text size="sm" muted className="mt-1 max-w-2xl">
          {f.refNote}
        </Text>
      </header>

      <FlashCatalog locale={locale} email={email ?? ""} />

      <section aria-labelledby="flash-reserva-heading" className="rounded-2xl border border-line bg-surface/60 p-5 sm:p-8">
        <Heading as="h2" id="flash-reserva-heading" className="text-xl sm:text-2xl">
          {f.reserveHeading}
        </Heading>
        <div className="mt-4 flex flex-wrap gap-3">
          <ButtonLink href={reservaHref} variant="botanical" size="md">
            {f.reserveLink}
          </ButtonLink>
          <ButtonLink href={withBasePath(localePath(locale, "/"))} variant="ghost" size="md">
            {f.backHome}
          </ButtonLink>
        </div>
      </section>
    </main>
  );
}
