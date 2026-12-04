// The three sites that share the Latham Gateway building. Keep this list identical in
// Latham-Gateway, latham-senior-community and Kiki-Lazer: each footer links to the other two,
// each logo lives at public/family/ in every repo, and each site's structured data points at the building and its neighbours.
// When a site moves to a custom domain, change its url here, in all three repos.
export const FAMILY_BUILDING = {
  name: "Latham Gateway",
  street: "678 Troy Schenectady Road",
  city: "Latham",
  region: "NY",
  zip: "12110",
  url: "https://latham-gateway.vercel.app",
};

export const FAMILY_SITES = [
  {
    id: "gateway",
    name: "Latham Gateway",
    kind: "Medical & wellness building",
    blurb: "Family practice, specialists, dental and wellness care under one roof.",
    url: "https://latham-gateway.vercel.app",
    accent: "#0d4f4e",
    logo: "/family/latham-gateway.svg",
    logoWide: false, // a mark only: the name is set beside it
    tint: "#e6f0f0",
  },
  {
    id: "senior",
    name: "Latham Senior Community",
    kind: "Senior social club",
    blurb: "A daytime home where seniors connect, relax and enjoy good company.",
    url: "https://latham-senior-community-senior-community-center.up.railway.app",
    accent: "#2a62d6",
    logo: "/family/latham-senior-community.png",
    logoWide: true, // the wordmark already spells the name
    tint: "#e9eefb",
  },
  {
    id: "kiki",
    name: "Kiki's Laser Spa",
    kind: "Laser aesthetics",
    blurb: "Laser hair reduction, skin rejuvenation and calm, private care.",
    url: "https://kiki-lazer.vercel.app",
    accent: "#5b2a91",
    logo: "/family/kiki-laser-spa.png",
    logoWide: false,
    tint: "#f3ecf8",
  },
];

export const familyAddress = `${FAMILY_BUILDING.street}, ${FAMILY_BUILDING.city}, ${FAMILY_BUILDING.region} ${FAMILY_BUILDING.zip}`;
export const otherFamilySites = (selfId) => FAMILY_SITES.filter((s) => s.id !== selfId);
export const siteHost = (url) => new URL(url).host.replace(/^www\./, "");
