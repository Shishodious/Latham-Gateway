import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Droplets,
  Plane,
  Stethoscope,
  Syringe,
  Truck,
  UserRound,
  UtensilsCrossed,
  Weight,
} from 'lucide-react';
import { client, urlFor } from '../sanityClient';
import { SERVICE_DETAILS, serviceSlug } from '../data/serviceDetails';

const ICON_MAP = {
  Activity,
  Droplets,
  Plane,
  Stethoscope,
  Syringe,
  Truck,
  UserRound,
  UtensilsCrossed,
  Weight,
};

const CARDS_QUERY = `*[_type == "servicesPage"][0].serviceCards[]{ title, description, icon, image }`;

function DynamicIcon({ name, size = 22 }) {
  const Icon = ICON_MAP[name] || Activity;
  return <Icon size={size} strokeWidth={2.1} />;
}

export default function ServiceDetail() {
  const { slug } = useParams();
  const [cards, setCards] = useState(null);

  useEffect(() => {
    client.fetch(CARDS_QUERY).then((r) => setCards(r || [])).catch(() => setCards([]));
  }, []);

  const service = cards?.find((c) => serviceSlug(c.title) === slug);
  const details = SERVICE_DETAILS[slug];
  const others = (cards || []).filter((c) => serviceSlug(c.title) !== slug);

  // Loading
  if (cards === null) {
    return <main className="min-h-screen bg-gradient-to-b from-[#f0f4f4] to-white" />;
  }

  // Unknown service
  if (!service) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-[#f0f4f4] to-white font-inter text-brand-text-main px-5 pt-44 pb-24 text-center">
        <h1 className="text-[2.4rem] md:text-[3.2rem] font-medium tracking-[-0.04em]">Service not found</h1>
        <p className="mt-4 text-[#6b7280]">We couldn't find that service. It may have moved or been renamed.</p>
        <Link
          to="/services"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand-teal px-7 py-3 text-[0.92rem] font-semibold text-white hover:bg-brand-teal-dark transition-colors"
        >
          <ArrowLeft size={16} /> All services
        </Link>
      </main>
    );
  }

  const imageSrc = service.image ? urlFor(service.image).width(1400).url() : '/images/IMG_4822.jpeg';

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#f0f4f4] via-[#e6f0f0] via-[700px] to-white font-inter text-brand-text-main">
      <section className="px-5 pb-20 pt-32 md:px-8 md:pb-24 md:pt-40">
        <div className="mx-auto max-w-[1100px]">
          <Link
            to="/services"
            className="mb-8 inline-flex items-center gap-2 text-[0.9rem] font-medium text-brand-teal hover:text-brand-teal-dark transition-colors"
          >
            <ArrowLeft size={16} /> All services
          </Link>

          <div className="grid gap-10 md:grid-cols-[1.05fr_0.95fr] md:items-center">
            <div>
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e8f2f0] text-brand-teal">
                <DynamicIcon name={service.icon} />
              </div>
              <h1 className="text-[2.6rem] md:text-[4rem] font-medium leading-[1] tracking-[-0.05em]">
                {service.title}
              </h1>
              <p className="mt-5 text-[1.08rem] md:text-[1.15rem] leading-8 text-brand-teal font-medium">
                {service.description}
              </p>
              {details && (
                <p className="mt-5 text-[1rem] md:text-[1.05rem] leading-8 text-[#5b6472]">{details}</p>
              )}
              <div className="mt-9 flex flex-wrap gap-4">
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center rounded-full bg-brand-teal px-7 py-3 text-[0.92rem] font-semibold text-white transition-colors hover:bg-brand-teal-dark"
                >
                  Book Appointment
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center rounded-full border border-[#c7d8d4] bg-white/70 px-7 py-3 text-[0.92rem] font-semibold text-brand-teal transition-colors hover:bg-white"
                >
                  Ask a Question
                </Link>
              </div>
            </div>

            <div className="overflow-hidden rounded-[28px] border border-[#e8e2dc] bg-white shadow-[0_16px_40px_rgba(17,75,83,0.10)]">
              <img src={imageSrc} alt={service.title} className="h-[300px] md:h-[440px] w-full object-cover" />
            </div>
          </div>

          {others.length > 0 && (
            <div className="mt-20 md:mt-24">
              <h2 className="mb-6 text-[1.5rem] md:text-[1.9rem] font-medium tracking-[-0.03em]">Explore other services</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {others.map((c) => (
                  <Link
                    key={c.title}
                    to={`/services/${serviceSlug(c.title)}`}
                    className="group flex items-center gap-3 rounded-[18px] border border-[#e8e2dc] bg-white px-4 py-3.5 shadow-[0_8px_24px_rgba(17,75,83,0.04)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(17,75,83,0.10)]"
                  >
                    <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-[#e8f2f0] text-brand-teal">
                      <DynamicIcon name={c.icon} size={18} />
                    </span>
                    <span className="flex-1 text-[0.98rem] font-medium">{c.title}</span>
                    <ArrowRight size={16} className="text-brand-teal opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
