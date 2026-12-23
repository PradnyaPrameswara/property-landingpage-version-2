/**
 * Studio contact details, used by every page and by the form.
 * They come from the original template. The owner must confirm them before launch.
 */
export const studio = {
  street: "Kanaalstraat 116",
  postcode: "1054XM",
  city: "Amsterdam",
  email: "info@vonfalk.nl",
  phone: "+31 6 40125678",
} as const;

export const studioAddress = `${studio.street}, ${studio.postcode} ${studio.city}`;
export const studioPhoneHref = "tel:" + studio.phone.replaceAll(" ", "");
