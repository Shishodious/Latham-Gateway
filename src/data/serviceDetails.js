// Long-form copy for each service's own page (/services/:slug).
// Cards on /services come from Sanity; they are matched here by the slug of their title,
// so a renamed card in Sanity needs its key updated below.

export function serviceSlug(title = '') {
  return title
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const SERVICE_DETAILS = {
  'family-practice':
    'Our family practice is your first stop for everyday health, for every member of the household. From newborn check-ups and school physicals to managing long-term conditions like blood pressure, diabetes and cholesterol, our providers get to know you over time, so care feels continuous rather than rushed. Visits cover preventive screenings, sick appointments, routine lab work and referrals to specialists when you need them, all coordinated from one place so your history is always in view.',

  gastroenterology:
    'Our gastroenterology service looks after the digestive system, from the stomach and intestines to the liver and pancreas. Whether you are dealing with ongoing heartburn, bloating, abdominal pain, changes in bowel habits or a condition such as IBS, Crohn\'s disease or reflux, our team starts with a careful consultation and modern diagnostics to find the cause. From there we build a treatment plan that may combine medication, nutrition guidance and follow-up monitoring, along with preventive screenings that help keep you well over the long term.',

  'iv-hydration-therapy':
    'IV hydration therapy delivers fluids, electrolytes and vitamins directly into the bloodstream, so your body can absorb them quickly and fully. It is a popular choice for recovering from illness, travel or intense exercise, supporting immunity, or simply restoring energy when you feel run down. Each session takes place in a calm, comfortable lounge under clinical supervision, and every infusion is chosen after a short health review so it suits your needs.',

  'cosmetics-and-aesthetics':
    'Our aesthetics service offers medical-grade treatments that refresh your appearance while keeping results natural. Options include injectables to soften lines, skin rejuvenation treatments to improve tone and texture, and personalized skincare plans, all performed by trained clinicians in a clinical setting. Every treatment begins with a consultation to understand your goals, explain what to expect and agree a plan that fits your skin, your schedule and your comfort level.',

  'weight-loss-programs':
    'Our medically supervised weight loss programs combine clinical expertise with practical, day-to-day support. We begin with a full assessment of your health, history and goals, then build a structured plan that can include nutrition guidance, activity recommendations and, where appropriate, prescription options. Regular check-ins let us track progress, adjust the plan and keep you motivated, with a focus on changes you can sustain long after the program ends.',

  'dental-care':
    'Our dental team provides complete care for healthy, confident smiles at every age. Services range from routine cleanings, exams and X-rays to fillings, crowns and other restorative work, as well as cosmetic options such as whitening. We take time to explain your options clearly, keep visits as comfortable as possible and help you build a care routine that prevents problems before they start.',

  'vaccination-center':
    'Our vaccination center keeps you and your family protected throughout the year. We offer routine childhood immunizations, adult boosters, annual flu shots and other seasonal vaccines, along with vaccines required for school, work or travel. Appointments are quick and straightforward, and our staff will review your records, answer questions and provide documentation whenever you need proof of vaccination.',

  'immigration-medical-exams':
    'We provide immigration medical exams performed by a USCIS-designated civil surgeon, a required step for many applicants seeking permanent residence. The exam includes a review of your medical history and vaccination records, a physical examination and the required screenings and lab tests. Once complete, we prepare the official Form I-693 in a sealed envelope, ready for your application, and guide you through any vaccines you may still need.',

  'dot-physicals':
    'Our DOT physicals meet the Department of Transportation requirements for commercial motor vehicle drivers. The exam is carried out by a certified medical examiner and checks vision, hearing, blood pressure, urinalysis and overall fitness to drive safely. We keep the process efficient so you can get back on the road, and provide your Medical Examiner\'s Certificate with compliant reporting when you pass.',

  'travel-health-guidance':
    'Planning an international trip? Our travel health service helps you stay healthy before, during and after your journey. During a pre-travel consultation we review your destination, itinerary and health history, then recommend any vaccines or preventive medications you may need, such as protection against malaria or traveler\'s diarrhea. You will leave with practical advice on food and water safety, insect protection and what to do if you fall ill abroad.',
};
