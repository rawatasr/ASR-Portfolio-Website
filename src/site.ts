// Details used in more than one place.
export const site = {
  name: 'Arvind Rawat',
  title: 'Arvind Rawat, UI/UX & Graphic Designer in Chandigarh',
  description:
    'UI/UX and graphic designer with 5+ years of experience in mobile apps, web apps, websites and branding.',
  linkedin: 'https://www.linkedin.com/in/arvind-rawat-6ab13720a',
  behance: 'https://www.behance.net/asrarvind',
  email: 'rawatasr01@gmail.com',
  phone: '+91 90562-78405',
  phoneHref: 'tel:+919056278405',
  location: 'Chandigarh, India',
};

/** Adds the GitHub Pages folder to an internal link. Use it for every internal link. */
export const url = (path = '') =>
  `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
