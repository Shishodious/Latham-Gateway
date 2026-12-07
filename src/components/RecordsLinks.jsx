import React from 'react';
import { ArrowUpRight } from 'lucide-react';

// Swap each url for the practice's own patient portal link when available.
const RECORD_SITES = [
  {
    name: 'MEDENT',
    kind: 'Medical records',
    blurb: 'Check your medical history and results.',
    url: 'https://www.medent.com',
    mark: '/records/medent.png', // symbol only: the name stays beside it
  },
  {
    name: 'Dentrix',
    kind: 'Dental records',
    blurb: 'Check your dental history and results.',
    url: 'https://www.dentrix.com',
    logo: '/records/dentrix.svg', // wordmark: replaces the name
  },
];

export default function RecordsLinks() {
  return (
    <section id="records" aria-labelledby="records-heading" className="relative z-10 max-w-[1200px] mx-auto px-[5%] pb-20 text-left">
      <h2 id="records-heading" className="text-[2rem] font-medium mb-3 tracking-tight">Your Patient Records</h2>
      <p className="text-brand-text-muted text-base leading-relaxed mb-10 max-w-[600px]">
        View your medical history and results through our records providers.
      </p>
      <div className="grid gap-5 md:grid-cols-2">
        {RECORD_SITES.map(({ name, kind, blurb, url, logo, mark }) => (
          <a
            key={name}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-4 bg-white rounded-3xl p-5 sm:p-6 shadow-[0_4px_12px_rgba(0,0,0,0.05)] hover:shadow-[0_10px_30px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-teal"
          >
            {mark && <img src={mark} alt="" className="h-14 w-14 shrink-0 object-contain" />}
            <span className="flex-1">
              {logo ? (
                <img src={logo} alt={name} className="mb-2 h-7 w-auto max-w-full object-contain" />
              ) : (
                <span className="block text-[1.2rem] font-medium">{name}</span>
              )}
              <span className="block text-[0.9rem] font-medium text-brand-teal">{kind}</span>
              <span className="block mt-1 text-[0.9rem] text-brand-text-muted">{blurb}</span>
            </span>
            <ArrowUpRight size={20} className="shrink-0 text-brand-teal" aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  );
}
