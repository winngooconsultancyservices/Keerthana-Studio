/**
 * Centralized Studio Configuration & Editable Placeholders.
 * Update the contact details below with your actual business information.
 */
export const STUDIO_CONFIG = {
  brandName: 'Keerthana Photography',
  shortName: 'Keerthana',
  brandSubtitle: 'Photography Studio',
  tagline: 'Turning Moments Into Memories.',
  copyrightYear: new Date().getFullYear(),

  // Editable Contact Placeholders (replace with real studio info before launch)
  contact: {
    phoneDisplay: '[Your Phone Number]',
    phoneHref: '#',
    emailDisplay: '[studio@yourdomain.com]',
    emailHref: 'mailto:studio@yourdomain.com',
    addressDisplay: '[Your Studio Address, City, State]',
    instagramHandle: '@yourstudiohandle',
    instagramUrl: 'https://instagram.com/',
    whatsappNumber: '', // e.g., '919876543210' (country code + number without +)
    whatsappDefaultText:
      'Hello Keerthana Photography! I would love to enquire about booking a photography session.',
  },
};

export function getWhatsAppUrl() {
  const { whatsappNumber, whatsappDefaultText } = STUDIO_CONFIG.contact;
  const encoded = encodeURIComponent(whatsappDefaultText);
  if (whatsappNumber) {
    return `https://wa.me/${whatsappNumber}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}
