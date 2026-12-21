export const SERVICES_DATA = [
  {
    id: 'wedding',
    number: '01',
    title: 'Wedding Photography',
    description:
      'Timeless editorial coverage of every ritual, vow, and heartfelt celebration from morning preparations to the final farewell.',
    image: '/images/wedding.jpg',
    alt: 'Joyful bride and groom during a golden hour wedding ceremony',
  },
  {
    id: 'pre-wedding',
    number: '02',
    title: 'Pre-Wedding Photography',
    description:
      'Artfully directed outdoor and heritage sessions crafted around your unique love story before the big day arrives.',
    image: '/images/pre-wedding.jpg',
    alt: 'Couple walking hand-in-hand through a sunlit heritage courtyard',
  },
  {
    id: 'couple',
    number: '03',
    title: 'Couple Photography',
    description:
      'Intimate, natural portraits that celebrate authentic chemistry, quiet tenderness, and timeless architectural elegance together.',
    image: '/images/outdoor-couple.jpg',
    alt: 'Romantic couple silhouetted beneath historic stone arches at sunset',
  },
  {
    id: 'portrait',
    number: '04',
    title: 'Portrait Photography',
    description:
      'Expressive fine-art and lifestyle portraits sculpted with natural light to reveal genuine personality and poise.',
    image: '/images/portrait.jpg',
    alt: 'Editorial fine-art portrait lit by soft natural window light',
  },
  {
    id: 'birthday',
    number: '05',
    title: 'Birthday Photography',
    description:
      'Vibrant, joyful storytelling capturing glowing candles, warm hugs, and every milestone celebration with loved ones.',
    image: '/images/birthday.jpg',
    alt: 'Warm birthday celebration with glowing candles and joyful laughter',
  },
  {
    id: 'event',
    number: '06',
    title: 'Event Photography',
    description:
      'Refined documentary coverage for private galas, receptions, anniversaries, and cultural gatherings of every scale.',
    image: '/images/event.jpg',
    alt: 'Candlelit evening celebration venue illuminated by warm string lights',
  },
  {
    id: 'candid',
    number: '07',
    title: 'Candid Photography',
    description:
      'Unposed, genuine documentary frames preserving fleeting glances, spontaneous laughter, and authentic unscripted emotion.',
    image: '/images/couple.jpg',
    alt: 'Unposed candid laughter shared in warm late-afternoon coastal light',
  },
  {
    id: 'outdoor',
    number: '08',
    title: 'Outdoor Photography',
    description:
      'Sun-drenched natural-light sessions set against scenic landscapes, meadows, and architectural vistas at golden hour.',
    image: '/images/outdoor.jpg',
    alt: 'Golden hour outdoor lifestyle portrait overlooking sunlit hills',
  },
];

export const SERVICE_NAMES = SERVICES_DATA.map((service) => service.title);
