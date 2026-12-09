import {
  FaFacebookF,
  FaInstagram,
  FaWhatsapp,
  FaYoutube,
} from 'react-icons/fa6';
import { LuArrowUpRight, LuMail, LuMapPin, LuPhone } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { Container } from '../../components/layout/Container';
import { BrandLogo } from '../../components/ui/BrandLogo';
import { useStorePaths } from '../../hooks/useStorePaths';
import { buildWhatsAppUrl } from '../../services/whatsapp';
import { useCatalogStore } from '../../stores/catalogStore';
import { useSettingsStore } from '../../stores/settingsStore';

export function StorefrontFooter() {
  const paths = useStorePaths();
  const categories = useCatalogStore((s) => s.categories);
  const settings = useSettingsStore((s) => s.settings);

  const activeCategories = categories.filter((c) => c.active).slice(0, 8);

  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsapp,
    `Hola ${settings?.displayName ?? 'Ferretería PUNTO FIRME'}, quiero realizar una consulta comercial.`
  );

  const instagramUrl = settings?.social?.instagram ?? 'https://instagram.com/puntofirme.demo';
  const facebookUrl = settings?.social?.facebook ?? 'https://facebook.com/puntofirme.demo';
  const youtubeUrl = 'https://youtube.com';

  return (
    <footer className="bg-[#09090B] text-[#FFFFFF] border-t-4 border-[#FFC900]">
      <Container className="pt-12 sm:pt-16 pb-24 md:pb-10">
        {/* Bloque superior: Marca + Redes + Navegación moderna */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Columna 1: Logo + Propuesta + Redes Sociales */}
          <div className="lg:col-span-4 space-y-5">
            <Link
              to={paths.home}
              aria-label="Volver al inicio"
              className="inline-block focus-visible:outline-2 focus-visible:outline-[#FFC900] rounded-lg"
            >
              <BrandLogo variant="footer" />
            </Link>

            <p className="text-sm text-[#A1A1AA] max-w-sm leading-relaxed">
              {settings?.tagline ?? 'Las herramientas correctas. Para cada proyecto.'}{' '}
              Stock de obra, taller e industria con atención directa y presupuestos ordenados.
            </p>

            {/* Íconos de redes y canales directos */}
            <div className="space-y-2.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FFC900] font-bold">
                Canales y redes
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  title="Escribir por WhatsApp"
                  className="w-11 h-11 rounded-lg bg-[#16A34A] text-[#FFFFFF] inline-flex items-center justify-center hover:scale-105 transition-transform"
                >
                  <FaWhatsapp size={20} aria-hidden="true" />
                </a>

                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  title="Seguinos en Instagram"
                  className="w-11 h-11 rounded-lg bg-[#18181B] border border-white/15 text-[#FFFFFF] inline-flex items-center justify-center hover:bg-[#FFC900] hover:text-[#111111] hover:border-[#FFC900] transition-colors"
                >
                  <FaInstagram size={18} aria-hidden="true" />
                </a>

                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  title="Seguinos en Facebook"
                  className="w-11 h-11 rounded-lg bg-[#18181B] border border-white/15 text-[#FFFFFF] inline-flex items-center justify-center hover:bg-[#FFC900] hover:text-[#111111] hover:border-[#FFC900] transition-colors"
                >
                  <FaFacebookF size={17} aria-hidden="true" />
                </a>

                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  title="Canal de demostraciones"
                  className="w-11 h-11 rounded-lg bg-[#18181B] border border-white/15 text-[#FFFFFF] inline-flex items-center justify-center hover:bg-[#FFC900] hover:text-[#111111] hover:border-[#FFC900] transition-colors"
                >
                  <FaYoutube size={18} aria-hidden="true" />
                </a>

                {settings?.email && (
                  <a
                    href={`mailto:${settings.email}`}
                    aria-label="Correo electrónico"
                    title={settings.email}
                    className="w-11 h-11 rounded-lg bg-[#18181B] border border-white/15 text-[#FFFFFF] inline-flex items-center justify-center hover:bg-[#FFC900] hover:text-[#111111] hover:border-[#FFC900] transition-colors"
                  >
                    <LuMail size={18} aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Columna 2: Rubros principales */}
          <div className="lg:col-span-3">
            <h2 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#FFC900] mb-4">
              Categorías
            </h2>
            <ul className="space-y-2.5 text-sm text-[#D4D4D8]">
              {activeCategories.map((c) => (
                <li key={c.id}>
                  <Link
                    to={paths.category(c.slug)}
                    className="hover:text-[#FFC900] transition-colors line-clamp-1"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Columna 3: Accesos tienda */}
          <div className="lg:col-span-2">
            <h2 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#FFC900] mb-4">
              Tienda
            </h2>
            <ul className="space-y-2.5 text-sm text-[#D4D4D8]">
              <li>
                <Link to={paths.home} className="hover:text-[#FFC900] transition-colors">
                  Inicio
                </Link>
              </li>
              <li>
                <Link to={paths.products} className="hover:text-[#FFC900] transition-colors">
                  Catálogo completo
                </Link>
              </li>
              <li>
                <Link to={paths.offers} className="hover:text-[#FFC900] transition-colors">
                  Ofertas vigentes
                </Link>
              </li>
              <li>
                <Link to={paths.brands} className="hover:text-[#FFC900] transition-colors">
                  Marcas
                </Link>
              </li>
              <li>
                <Link to={paths.quote} className="hover:text-[#FFC900] transition-colors">
                  Mi presupuesto
                </Link>
              </li>
              <li>
                <Link to={paths.location} className="hover:text-[#FFC900] transition-colors">
                  Dónde estamos
                </Link>
              </li>
              <li>
                <Link
                  to={paths.admin}
                  className="inline-flex items-center gap-1 text-[#FFC900] hover:underline underline-offset-4"
                >
                  <span>Panel admin</span>
                  <LuArrowUpRight size={13} aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna 4: Mostrador y contacto */}
          <div className="lg:col-span-3 space-y-4">
            <h2 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#FFC900]">
              Mostrador y contacto
            </h2>

            <ul className="space-y-3 text-sm text-[#D4D4D8]">
              <li className="flex items-start gap-2.5">
                <LuMapPin size={16} className="text-[#FFC900] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {settings?.address ?? 'Av. Rivadavia 4250'}
                  {settings?.city ? ` · ${settings.city}` : ''}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <LuPhone size={15} className="text-[#FFC900] shrink-0" aria-hidden="true" />
                <span className="font-mono text-xs sm:text-sm tabular-nums">
                  {settings?.phone ?? '(011) 4000-0000'}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <LuMail size={15} className="text-[#FFC900] shrink-0" aria-hidden="true" />
                <span className="font-mono text-xs truncate">
                  {settings?.email ?? 'consultas@puntofirme-demo.example'}
                </span>
              </li>
            </ul>

            <Link
              to={paths.quote}
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-md bg-[#FFC900] text-[#111111] text-xs font-black uppercase tracking-wide hover:bg-[#FFFFFF] transition-colors w-full sm:w-auto"
            >
              <span>Armar presupuesto online</span>
              <LuArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Pie legal inferior */}
        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#A1A1AA]">
          <p>
            © {new Date().getFullYear()} {settings?.displayName ?? 'Ferretería PUNTO FIRME'} · Tienda demostrativa interactiva.
          </p>
          <p className="font-mono text-[11px] text-[#71717A]">Argentina · ARS</p>
        </div>
      </Container>
    </footer>
  );
}
