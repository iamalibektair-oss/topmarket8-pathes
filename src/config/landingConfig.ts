export interface VideoClipConfig {
  id: 'essence' | 'flexibility' | 'fit';
  posterUrl: string;
  videoUrl: string;
  duration: string;
}

export const LANDING_CONFIG = {
  BRAND_NAME: 'TopMarket8',
  INSTAGRAM_HANDLE: '@top_market_8',
  INSTAGRAM_URL: 'https://www.instagram.com/top_market_8/',
  KASPI_MOBZIO_URL: 'https://ks86lywq.mobz.market/iy03q',
  META_PIXEL_ID: '1847205099739528',
  PRODUCT_NAME_RU: 'HOUMAI — Гидрогелевые патчи для глаз (60 шт.)',
  PRODUCT_NAME_KZ: 'HOUMAI — Көз айналасына арналған гидрогель патчи (60 дана)',
  PRICE_KZT: '3 590 ₸',
  PRICE_NUMERIC: 3590,
  CURRENCY: 'KZT',
  CONTENT_NAME: 'HOUMAI Gold Eye Mask',
  PRODUCT_IMAGE_URL: '/assets/aistudio/____________________________f8aabeb0_2K_f67c4262.jpg',
  TEXTURE_IMAGE_URL: '/assets/aistudio/________________80c53151_2K_e4dca064.jpg',
  FINAL_CARD_IMAGE_URL: '/assets/aistudio/________7c3d5061_2K_91e00360.jpg',
  BEFORE_IMAGE_URL: '/src/assets/images/under_eye_before_v2_1796124174580.jpg',
  AFTER_IMAGE_URL: '/src/assets/images/under_eye_after_v2_1796124174459.jpg',
  VIDEO_CLIPS: [
    {
      id: 'essence',
      posterUrl: '/assets/aistudio/________________80c53151_2K_e4dca064.jpg',
      videoUrl: '',
      duration: '0:04',
    },
    {
      id: 'flexibility',
      posterUrl: '/src/assets/images/patches_texture_macro_1796123616715.jpg',
      videoUrl: '',
      duration: '0:05',
    },
    {
      id: 'fit',
      posterUrl: '/src/assets/images/under_eye_after_v2_1796124174459.jpg',
      videoUrl: '',
      duration: '0:06',
    },
  ] as readonly VideoClipConfig[],
  TRACKING_KEYS: [
    'fbclid',
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_content',
    'utm_term',
  ] as const,
} as const;
