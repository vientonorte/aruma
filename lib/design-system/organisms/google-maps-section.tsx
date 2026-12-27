/**
 * ARUMA v2 — Ubicación del estudio con Google Maps embed
 */

'use client';

import React, { useState } from 'react';
import { MapPin, Navigation } from 'lucide-react';
import { Card } from '../atoms/card';
import { Heading, Text, Overline } from '../atoms/typography';
import { useBrandConfig } from '@/lib/use-brand-config';
import { useI18n } from '@/lib/i18n/context';
import { fill, translateArea } from '@/lib/i18n/dictionary';
import { formatBusinessHours } from '@/lib/business-hours';

export function GoogleMapsSection() {
  const [showMap, setShowMap] = useState(false);
  const config = useBrandConfig();
  const { location } = config;
  const { locale, t } = useI18n();
  const area = translateArea(location.area, locale);
  const businessHours = formatBusinessHours(config.businessHoursRules, config.timezone, locale);
  const hasEmbed = Boolean(location.mapsEmbedUrl) && config.google.maps;

  return (
    <section id="ubicacion" aria-labelledby="ubicacion-heading">
      <div className="mb-8 text-center">
        <Overline>{t.maps.overline}</Overline>
        <Heading as="h2" id="ubicacion-heading" className="mt-2 text-2xl sm:text-3xl">
          {t.maps.heading}
        </Heading>
        <Text size="sm" muted className="mx-auto mt-2 max-w-md">
          {fill(t.maps.zone, { area })}
        </Text>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card variant="default" className="flex flex-col justify-center">
          <div className="flex items-start gap-3">
            <MapPin className="mt-1 h-6 w-6 shrink-0 text-botanical" aria-hidden="true" />
            <div>
              <Heading as="h3" className="text-lg">
                {area}
              </Heading>
              {location.addressLine && (
                <Text size="sm" muted className="mt-1">
                  {location.addressLine}
                </Text>
              )}
              <Text size="sm" muted className="mt-3">
                {businessHours}
              </Text>
            </div>
          </div>

          {hasEmbed && (
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location.area)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-botanical transition-colors hover:text-botanical-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus rounded px-1"
            >
              <Navigation className="h-4 w-4" aria-hidden="true" />
              {t.maps.openMaps}
            </a>
          )}
        </Card>

        {hasEmbed ? (
          <Card variant="default" className="overflow-hidden p-0">
            <div className="relative aspect-[4/3] w-full sm:aspect-video">
              {showMap ? (
                <iframe
                  title={fill(t.maps.iframeTitle, { area })}
                  src={location.mapsEmbedUrl}
                  className="absolute inset-0 h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setShowMap(true)}
                  className="absolute inset-0 m-auto h-fit w-fit rounded border border-botanical px-4 py-2 text-sm font-medium text-botanical focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  {t.maps.showMap}
                </button>
              )}
            </div>
          </Card>
        ) : (
          <Card variant="outlined" className="flex items-center justify-center text-center">
            <Text size="sm" muted>
              {t.maps.soon}
            </Text>
          </Card>
        )}
      </div>
    </section>
  );
}