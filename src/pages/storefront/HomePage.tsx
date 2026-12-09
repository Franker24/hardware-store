import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { HeroPromo } from '../../features/store-home/HeroPromo';
import { ServiceMarqueeStrip } from '../../features/store-home/ServiceMarqueeStrip';
import {
  BrandRailSection,
  CategoryIndex,
  ExpandingFinalCta,
  FeaturedTabs,
  LocationBlock,
  OffersBand,
  QuoteHowItWorks,
  ScrubManifestoBand,
} from '../../features/store-home/StorefrontHomeSections';
import { useSettingsStore } from '../../stores/settingsStore';

export default function HomePage() {
  const displayName = useSettingsStore((s) => s.settings?.displayName ?? 'Ferretería PUNTO FIRME');

  useDocumentTitle({
    title: `${displayName} (demo) — Herramientas y presupuesto por WhatsApp`,
    description: 'Tienda de demostración interactiva de PUNTO FIRME con datos ficticios.',
    noindex: true,
  });

  return (
    <>
      <HeroPromo />
      <ServiceMarqueeStrip />
      <CategoryIndex />
      <FeaturedTabs />
      <OffersBand />
      <ScrubManifestoBand />
      <BrandRailSection />
      <QuoteHowItWorks />
      <LocationBlock />
      <ExpandingFinalCta />
    </>
  );
}

