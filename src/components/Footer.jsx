import React, { useState, useEffect } from 'react';
import { ShieldPlus } from 'lucide-react';
import PushpinTearFooter from './ui/pushpin-tear-footer';
import FamilyLinks from './FamilyLinks';
import trace from '../data/heroTrace.json';
import { client } from '../sanityClient';

const FOOTER_QUERY = `*[_type == "footerSection"][0]{
  cta{ heading, subtext, inquireLabel, inquireHref, contactLabel, contactHref },
  navLinks[]{ label, href },
  copyrightText
}`;

// ─── Fallback (renders instantly — no flash) ──────────────────────────────────
const FALLBACK = {
  cta: {
    heading:      'Rent Space at Latham Gateway',
    subtext:      'Join our collaborative healthcare community. Premium, adaptable spaces on the top floor are available for specialized practitioners looking to grow their practice.',
    inquireLabel: 'Inquire About Space',
    inquireHref:  '/rentals#inquiry',
    contactLabel: 'Contact Us',
    contactHref:  '/contact',
  },
  navLinks: [
    { label: 'Services',     href: '/services'         },
    { label: 'Rent / Lease', href: '/rentals'           },
    { label: 'Our Floors',   href: '/floor-breakdown'   },
    { label: 'Contact',      href: '/contact'           },
  ],
  copyrightText: '© 2026 Latham Gateway. All Rights Reserved.',
};

/** The hero's building sketch, printed on the paper under the torn sheet. */
function BuildingSketch() {
  const paths = [
    ...trace.lines.map(([x1, y1, x2, y2]) => `M${x1} ${y1}L${x2} ${y2}`),
    ...trace.curves.map((pts) => `M${pts.map((p) => p.join(' ')).join('L')}`),
  ];
  return (
    <svg viewBox="325 405 990 298" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {paths.map((d, i) => (
        <path key={i} d={d} pathLength="1" style={{ '--d': `${Math.round((i / paths.length) * 1400)}ms` }} />
      ))}
    </svg>
  );
}

export default function Footer() {
  const [data, setData] = useState(FALLBACK);

  useEffect(() => {
    client
      .fetch(FOOTER_QUERY)
      .then((result) => { if (result) setData(result); })
      .catch(console.error);
  }, []);

  const cta       = data.cta       || FALLBACK.cta;
  const navLinks  = data.navLinks?.length ? data.navLinks : FALLBACK.navLinks;
  const copyright = data.copyrightText   || FALLBACK.copyrightText;
  const find = (href, label) => navLinks.find((l) => l.href === href) || { label, href };

  return (
    <>
    <FamilyLinks />
    <PushpinTearFooter
      name="Latham Gateway"
      logo={<ShieldPlus size={22} strokeWidth={2} className="fill-white/20" />}
      address={{ label: '678 Troy Schenectady Road, Latham, NY', href: 'https://www.google.com/maps/search/?api=1&query=678+Troy+Schenectady+Road+Latham+NY+12110' }}
      email="hello@lathamgateway.com"
      cta={{
        status: 'Top-floor suites available',
        heading: cta.heading,
        subtext: cta.subtext,
        primary: { label: cta.inquireLabel, href: cta.inquireHref },
        secondary: { label: cta.contactLabel, href: cta.contactHref },
      }}
      columns={[
        {
          title: 'Care',
          links: [
            find('/services', 'Services'),
            { label: 'Patient Portal', href: '/patient' },
            find('/floor-breakdown', 'Our Floors'),
          ],
          cta: { label: 'visit.', href: '/services' },
        },
        {
          title: 'Space',
          links: [
            find('/rentals', 'Rent / Lease'),
            find('/floor-breakdown', 'Floor Breakdown'),
            find('/contact', 'Contact'),
          ],
          cta: { label: 'lease.', href: cta.inquireHref },
        },
      ]}
      legalLinks={navLinks}
      copyright={copyright}
      credit="A sanctuary for healing"
      paperArt={<BuildingSketch />}
      sheet="#0d4f4e"
      paper="#eef3f2"
      paperInk="#0f5150"
      artInk="#026362"
      pinColor="#b44f19"
      seed={11}
    />
    </>
  );
}
