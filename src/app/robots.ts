import type { MetadataRoute } from 'next';
import { SALON_INFO } from '@/data/salon';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    ...(SALON_INFO.siteUrl
      ? { sitemap: `${SALON_INFO.siteUrl}/sitemap.xml` }
      : {}),
  };
}
