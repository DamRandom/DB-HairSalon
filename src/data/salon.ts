export interface SalonService {
  id: string;
  title: string;
  price: string;
  desc: string;
}

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  sizes: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  text: string;
  rating: number;
}

export const SALON_INFO = {
  name: 'DB Hair Salon',
  tagline: 'Donde el estilo se une con el arte.',
  city: 'Tampa',
  region: 'FL',
  locationDisplay: 'Tampa, Florida',
  phoneDisplay: '+1 941-250-2208',
  phoneHref: 'tel:+19412502208',
  whatsappNumber: '19412502208',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || '',
  hours: [
    { label: 'Lun – Vie', time: '9am – 8pm' },
    { label: 'Sáb', time: '10am – 6pm' },
    { label: 'Dom', time: 'Cerrado' },
  ],
  social: [
    { name: 'Instagram', url: 'https://www.instagram.com/barreradalianny/' },
    { name: 'Facebook', url: 'https://www.facebook.com/dalianny.barrera.7' },
    { name: 'TikTok', url: 'https://www.tiktok.com/@daliannybarrera' },
  ],
} as const;

export const NAV_LINKS = [
  { label: 'Nosotros', href: '#about' },
  { label: 'Servicios', href: '#services' },
  { label: 'Galería', href: '#gallery' },
  { label: 'Contacto', href: '#contact' },
] as const;

export const FOOTER_NAV_LINKS = [
  { label: 'Inicio', href: '#home' },
  { label: 'Nosotros', href: '#about' },
  { label: 'Servicios', href: '#services' },
  { label: 'Galería', href: '#gallery' },
  { label: 'Contacto', href: '#contact' },
] as const;

export const SERVICES: SalonService[] = [
  {
    id: 'cortes-de-cabello',
    title: 'Cortes de Cabello',
    price: 'Consulta',
    desc: 'Cortes personalizados que se adaptan a tu estilo, tipo de cabello y preferencias.',
  },
  {
    id: 'balayage',
    title: 'Balayage',
    price: 'Consulta',
    desc: 'Técnica de iluminación personalizada para lograr un resultado natural, luminoso y sofisticado.',
  },
  {
    id: 'highlights',
    title: 'Highlights',
    price: 'Consulta',
    desc: 'Mechas cuidadosamente diseñadas para aportar dimensión, luminosidad y profundidad al cabello.',
  },
  {
    id: 'coloracion',
    title: 'Coloración',
    price: 'Consulta',
    desc: 'Color personalizado con técnicas profesionales para realzar tu estilo y mantener un acabado uniforme.',
  },
  {
    id: 'alisado-capilar',
    title: 'Alisado Capilar',
    price: 'Consulta',
    desc: 'Tratamientos profesionales para lograr un cabello más suave, manejable y con un acabado liso.',
  },
  {
    id: 'tratamientos-capilares',
    title: 'Tratamientos Capilares',
    price: 'Consulta',
    desc: 'Tratamientos de hidratación, botox y reparación para mejorar la apariencia, suavidad y vitalidad del cabello.',
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gallery-1',
    src: '/images/1.webp',
    alt: 'Corte y estilizado profesional en DB Hair Salon',
    caption: 'Estilizado de precisión y acabado luminoso',
    sizes: '(max-width: 768px) 100vw, 40vw',
  },
  {
    id: 'gallery-2',
    src: '/images/2.webp',
    alt: 'Tratamiento de coloración e iluminación capilar en DB Hair Salon',
    caption: 'Coloración personalizada y dimensión natural',
    sizes: '(max-width: 768px) 50vw, 27vw',
  },
  {
    id: 'gallery-3',
    src: '/images/3.webp',
    alt: 'Peinado y acabado profesional en DB Hair Salon',
    caption: 'Acabado editorial y cuidado capilar premium',
    sizes: '(max-width: 768px) 50vw, 33vw',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'review-sarah',
    name: 'Sarah J.',
    text: 'Absolutamente me encanta mi nuevo color. El equipo es increíblemente talentoso y la experiencia en el salón es diferente a cualquier otra cosa en Tampa.',
    rating: 5,
  },
  {
    id: 'review-emily',
    name: 'Emily R.',
    text: 'El mejor corte de cabello que he tenido. Realmente escuchan y superan lo que imaginabas.',
    rating: 5,
  },
  {
    id: 'review-jessica',
    name: 'Jessica M.',
    text: 'El ambiente es lujoso y muy relajante. Me siento como una persona completamente nueva cada vez que salgo.',
    rating: 5,
  },
];

export function buildWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${SALON_INFO.whatsappNumber}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function openWhatsApp(message?: string): void {
  window.open(buildWhatsAppUrl(message), '_blank', 'noopener,noreferrer');
}
