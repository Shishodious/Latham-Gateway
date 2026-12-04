import React from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { familyAddress, otherFamilySites } from '../data/family';

/** "Also inside Latham Gateway": links to the sister sites that share the building. */
export default function FamilyLinks() {
  const sites = otherFamilySites('gateway');

  return (
    <section aria-labelledby="family-heading" className="px-5 pb-16 pt-10 font-inter md:px-8 md:pb-20" style={{ background: 'linear-gradient(180deg, #ffffff 0%, #eef3f2 100%)' }}>
      <div className="mx-auto max-w-[1100px]">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[0.75rem] font-semibold uppercase tracking-[0.18em] text-brand-teal">Under one roof</p>
            <h2 id="family-heading" className="mt-3 text-[2rem] font-medium tracking-[-0.04em] text-brand-text-main md:text-[2.6rem]">
              Also inside Latham Gateway
            </h2>
          </div>
          <p className="flex items-center gap-2 text-[0.95rem] text-[#6b7280]">
            <MapPin size={16} className="text-brand-teal" aria-hidden="true" />
            {familyAddress}
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {sites.map((s) => (
            <a
              key={s.id}
              href={s.url}
              className="group relative flex flex-col gap-8 overflow-hidden rounded-[28px] border border-[#dbe7e5] bg-white p-7 shadow-[0_10px_30px_rgba(17,75,83,0.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(17,75,83,0.12)] md:p-8"
            >
              <span
                className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full opacity-[0.08] transition-opacity duration-300 group-hover:opacity-[0.14]"
                style={{ background: s.accent }}
                aria-hidden="true"
              />
              <div className="flex items-center justify-between">
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-2xl text-[0.95rem] font-semibold tracking-[0.02em] text-white"
                  style={{ background: s.accent }}
                  aria-hidden="true"
                >
                  {s.monogram}
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#dbe7e5] text-brand-teal transition-colors duration-300 group-hover:border-transparent group-hover:bg-brand-teal group-hover:text-white">
                  <ArrowUpRight size={18} aria-hidden="true" />
                </span>
              </div>
              <div>
                <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em]" style={{ color: s.accent }}>{s.kind}</p>
                <h3 className="mt-2 text-[1.6rem] font-medium tracking-[-0.03em] text-brand-text-main">{s.name}</h3>
                <p className="mt-2 max-w-[34ch] text-[0.98rem] leading-7 text-[#6b7280]">{s.blurb}</p>
              </div>
              <span className="text-[0.88rem] font-medium text-brand-teal">
                Visit the website <span className="sr-only">of {s.name}</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
