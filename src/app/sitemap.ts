import type { MetadataRoute } from 'next';
import { SALON_INFO } from '@/data/salon';

export default function sitemap(): MetadataRoute.Sitemap {
  if (!SALON_INFO.siteUrl) {
    return [
      {
        url: '/',
        lastModified: new Date(),
        changeFrequency: 'monthly',
        priority: 1,
      },
    ];
  }

  return [
    {
      url: SALON_INFO.siteUrl,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
  ];
}
