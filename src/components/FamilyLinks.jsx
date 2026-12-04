import React from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { familyAddress, otherFamilySites } from '../data/family';

const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(familyAddress)}`;

/** The neighbour's logo on its own tinted plate: a wordmark alone, or a mark with the name beside it. */
function LogoPlate({ site }) {
  return (
    <div
      className="flex h-[132px] items-center justify-center rounded-[22px] px-6 transition-transform duration-500 group-hover:scale-[1.015]"
      style={{ background: site.tint }}
    >
      {site.logoWide ? (
        <img src={site.logo} alt={site.name} className="h-[74px] w-auto max-w-full object-contain" loading="lazy" />
      ) : (
        <span className="flex items-center gap-3">
          <img src={site.logo} alt="" className="h-[58px] w-[58px] object-contain" loading="lazy" />
          <span className="text-[1.45rem] font-semibold tracking-[-0.03em]" style={{ color: site.accent }}>{site.name}</span>
        </span>
      )}
    </div>
  );
}

/** "Also inside Latham Gateway": links to the sister sites that share the building. */
export default function FamilyLinks() {
  const sites = otherFamilySites('gateway');

  return (
    <section aria-labelledby="family-heading" className="px-5 pb-16 pt-12 font-inter md:px-8 md:pb-24" style={{ background: 'linear-gradient(180deg, #ffffff 0%, #eef3f2 100%)' }}>
      <div className="mx-auto max-w-[1100px]">
        <div className="mb-9 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[0.75rem] font-semibold uppercase tracking-[0.18em] text-brand-teal">Under one roof</p>
            <h2 id="family-heading" className="mt-3 text-[2rem] font-medium tracking-[-0.04em] text-brand-text-main md:text-[2.6rem]">
              Also inside Latham Gateway
            </h2>
            <p className="mt-2 max-w-[46ch] text-[1rem] leading-7 text-[#6b7280]">
              Two more places in our building, each with its own website.
            </p>
          </div>
          <a
            href={mapsHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 self-start rounded-full border border-[#dbe7e5] bg-white px-4 py-2 text-[0.9rem] text-[#4b5563] transition-colors hover:border-brand-teal hover:text-brand-teal md:self-auto"
          >
            <MapPin size={16} className="text-brand-teal" aria-hidden="true" />
            {familyAddress}
          </a>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {sites.map((s) => (
            <a
              key={s.id}
              href={s.url}
              className="group flex flex-col rounded-[28px] border border-[#dbe7e5] bg-white p-3 shadow-[0_10px_30px_rgba(17,75,83,0.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_44px_rgba(17,75,83,0.12)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-teal"
            >
              <LogoPlate site={s} />
              <div className="flex flex-1 flex-col px-4 pb-3 pt-5 md:px-5">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.16em]" style={{ color: s.accent }}>{s.kind}</p>
                <p className="mt-2 text-[1.02rem] leading-7 text-[#4b5563]">{s.blurb}</p>
                <div className="mt-6 flex items-center justify-between border-t border-[#eef2f1] pt-4">
                  <span className="text-[0.88rem] font-medium text-brand-teal">Visit website</span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-teal-light text-brand-teal transition-colors duration-300 group-hover:bg-brand-teal group-hover:text-white">
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
