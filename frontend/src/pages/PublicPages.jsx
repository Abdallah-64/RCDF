import { useEffect, useState } from 'react';
import { Check, Flag, MapPin, ShieldCheck, Users, Eye } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { get, send } from '../services/api';
import { ServiceCard } from '../components/ContentCards';
import { Footer, Header } from '../components/PublicChrome';
import { Loading, Notice } from '../components/States';
import { resolveMapEmbedUrl, getGoogleMapsExternalUrl } from '../utils/mapUtils';

export const defaultPartners = [
  { name: 'UNDP', imageUrl: '/partners/undp.svg', websiteUrl: 'https://www.undp.org' },
  { name: 'UNICEF', imageUrl: '/partners/unicef.svg', websiteUrl: 'https://www.unicef.org' },
  { name: 'World Bank Group', imageUrl: '/partners/worldbank.svg', websiteUrl: 'https://www.worldbank.org' },
  { name: 'WHO', imageUrl: '/partners/who.svg', websiteUrl: 'https://www.who.int' },
  { name: 'USAID', imageUrl: '/partners/usaid.svg', websiteUrl: 'https://www.usaid.gov' },
  { name: 'European Union', imageUrl: '/partners/eu.svg', websiteUrl: 'https://european-union.europa.eu' }
];

const defaultAbout = {
  mission: 'To support vulnerable people and strengthen communities through respectful, practical, and sustainable action.',
  vision: 'A future where every person has the opportunity, dignity, and support to thrive.',
  story: 'Our story begins with a simple belief: lasting change is strongest when communities lead it.',
  values: ['Dignity in every interaction', 'Community-led solutions', 'Accountability and trust', 'Practical, lasting impact'],
  team: [],
  workLocationName: 'wadajir- District',
  workLocationAddress: 'Mogadishu, Somalia',
  workLocationDescription: 'Active community support and field operations across Wadajir District, providing sustainable local development initiatives.',
  workMapUrl: 'https://www.openstreetmap.org/export/embed.html?bbox=45.270%2C1.995%2C45.340%2C2.040&layer=mapnik&marker=2.018%2C45.305',
  partnersTitle: 'TRUSTED BY LEADING DEVELOPMENT ORGANIZATIONS',
  partnersDescription: 'Proudly collaborating with national and international development partners to bring lasting community transformation.',
  partners: defaultPartners
};

function usePublicData() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    Promise.all([
      get('/settings').catch(() => ({})),
      get('/pages/about').catch(() => ({ content: defaultAbout })),
      get('/statistics').catch(() => []),
      get('/services').catch(() => [])
    ])
      .then(([settings, about, statistics, services]) => {
        const aboutContent = (about && (about.content || about)) || {};
        const partners = (aboutContent.partners && aboutContent.partners.length > 0) ? aboutContent.partners : defaultPartners;
        setData({
          settings: settings || {},
          about: {
            ...defaultAbout,
            ...aboutContent,
            partners,
            partnersTitle: aboutContent.partnersTitle || defaultAbout.partnersTitle,
            partnersDescription: aboutContent.partnersDescription !== undefined ? aboutContent.partnersDescription : defaultAbout.partnersDescription
          },
          statistics: Array.isArray(statistics) ? statistics : [],
          services: Array.isArray(services) ? services.filter(item => item.status === 'published') : []
        });
      })
      .catch(() => setError('We could not load this content right now.'));
  }, []);
  return { data, error };
}
function Layout({ children }) { const { data, error } = usePublicData(); if (error) return <><Header /><div className="shell py-12"><Notice error>{error}</Notice></div></>; if (!data) return <Loading />; return <><Header />{children(data)}<Footer settings={data.settings} /></>; }

function TeamCard({ member }) {
  return <article className="overflow-hidden rounded-xl border border-[#c4c6ce] bg-white shadow-[0_4px_20px_rgba(15,23,42,.08)]">{member.imageUrl ? <img className="aspect-square w-full object-cover" src={member.imageUrl} alt={member.name || 'RCDF team member'} /> : <div className="grid aspect-square place-items-center bg-[#e9e8ea] text-[#1b6d24]"><Users size={46} /></div>}<div className="p-5 text-center"><h3 className="text-lg font-semibold text-[#000f22]">{member.name || 'Team member'}</h3><p className="mt-1 text-xs font-bold uppercase tracking-wider text-green">{member.role}</p></div></article>;
}

export function About() {
  const [searchParams] = useSearchParams();
  const selectedWorkSection = searchParams.get('section');
  return <Layout>{({ about, statistics }) => {
    const workSections = { accountability: ['Accountability', about.accountability], services: ['Services', about.services], approach: ['Approach', about.approach] };
    const selected = workSections[selectedWorkSection];
    if (selectedWorkSection === 'story') return <main className="page-entrance bg-white"><section className="shell py-16 sm:py-24"><a className="text-sm font-bold text-green hover:underline" href="/about">Back to About RCDF</a><p className="mt-10 eyebrow">Our story</p><h1 className="page-title mt-3 text-4xl font-bold tracking-tight text-[#000f22] sm:text-5xl">A partnership for lasting change.</h1><div className="mt-8 h-px w-20 bg-green" /><p className="reading-text mt-8 whitespace-pre-line text-lg leading-8 text-[#43474d]">{about.story}</p></section></main>;
    if (selected) return <main className="page-entrance bg-white"><section className="shell py-16 sm:py-24"><a className="text-sm font-bold text-green hover:underline" href="/about">Back to About RCDF</a><p className="mt-10 eyebrow">How we work</p><h1 className="page-title mt-3 text-4xl font-bold tracking-tight text-[#000f22] sm:text-5xl">{selected[0]}</h1><div className="mt-8 h-px w-20 bg-green" /><p className="reading-text mt-8 whitespace-pre-line text-lg leading-8 text-[#43474d]">{selected[1]}</p></section></main>;
    const partners = (about.partners && about.partners.length > 0) ? about.partners : defaultPartners;
    return <main className="page-entrance">
    <section className="relative flex min-h-[500px] items-center overflow-hidden bg-[#e3e2e5]"><div className="absolute inset-0 bg-cover bg-center opacity-35 mix-blend-multiply" style={{ backgroundImage: `url('${about.heroImageUrl || 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1800&q=80'}')` }} /><div className="absolute inset-0 bg-gradient-to-t from-[#faf9fb] via-[#faf9fb]/85 to-transparent" /><div className="shell relative z-10 py-20 text-center"><h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">{(!about.heroTitle || about.heroTitle.trim() === 'About RCDF') ? (<><span className="text-[#002b5b]">About </span><span className="text-green">RCDF</span></>) : about.heroTitle.includes('RCDF') ? (<><span className="text-[#002b5b]">{about.heroTitle.split('RCDF')[0]}</span><span className="text-green">RCDF</span><span className="text-[#002b5b]">{about.heroTitle.split('RCDF').slice(1).join('RCDF')}</span></>) : (<span className="text-[#002b5b]">{about.heroTitle}</span>)}</h1><p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-[#43474d]">{about.introduction}</p></div>
    </section>
    <section className="shell py-16 sm:py-24"><div className="grid gap-6 md:grid-cols-12"><article className="flex flex-col justify-center rounded-xl border border-[#c4c6ce] bg-[#f5f3f6] p-8 md:col-span-5"><p className="eyebrow">Our story</p><h2 className="text-3xl font-bold text-[#000f22]">A partnership for lasting change.</h2><p className="mt-5 line-clamp-4 leading-7 text-[#43474d]">{about.story}</p><a className="mt-6 inline-flex w-fit rounded-lg border border-[#002b5b] px-4 py-2 text-sm font-bold text-[#002b5b] hover:bg-[#002b5b] hover:text-white" href="/about?section=story" target="_blank" rel="noopener noreferrer">Read more</a></article><div className="min-h-80 overflow-hidden rounded-xl border border-[#c4c6ce] bg-cover bg-center md:col-span-7" style={{ backgroundImage: `url('${about.storyImageUrl || 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80'}')` }} /></div></section>
    <section className="shell grid gap-6 md:grid-cols-2"><article className="relative overflow-hidden rounded-xl border border-[#c4c6ce] bg-white p-8 shadow-[0_4px_20px_rgba(15,23,42,.08)]"><span className="grid h-14 w-14 place-items-center rounded-full bg-[#d2e4ff] text-[#000f22]"><Flag size={27} /></span><h2 className="mt-6 text-2xl font-bold text-[#000f22]">Our Mission</h2><p className="mt-4 leading-7 text-[#43474d]">{about.mission}</p></article><article className="relative overflow-hidden rounded-xl border border-[#c4c6ce] bg-white p-8 shadow-[0_4px_20px_rgba(15,23,42,.08)]"><span className="grid h-14 w-14 place-items-center rounded-full bg-[#a0f399] text-[#1b6d24]"><Eye size={27} /></span><h2 className="mt-6 text-2xl font-bold text-[#000f22]">Our Vision</h2><p className="mt-4 leading-7 text-[#43474d]">{about.vision}</p></article></section>
    <section className="shell py-8 sm:py-12"><div className="rounded-xl border border-[#c4c6ce] bg-white p-6 sm:p-8"><div className="mx-auto max-w-2xl text-center"><p className="eyebrow mb-1">What guides us</p><h2 className="text-2xl font-bold text-[#000f22] sm:text-3xl">Core Values</h2></div><div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{about.values?.map((value) => <article className="flex flex-col items-center justify-center rounded-lg border border-[#c4c6ce] bg-[#faf9fb] p-4 text-center transition hover:border-green" key={value}><ShieldCheck className="text-green" size={24} /><h3 className="mt-2 text-sm font-semibold text-[#000f22]">{value}</h3></article>)}</div></div></section>
    <section className="bg-[#f5f3f6] py-16 sm:py-24"><div className="shell"><div className="text-center"><p className="eyebrow">How we work</p><h2 className="text-3xl font-bold text-[#000f22]">Accountability, services, and approach</h2></div><div className="mt-9 grid gap-6 md:grid-cols-3">{[['Accountability', about.accountability, 'accountability'], ['Services', about.services, 'services'], ['Approach', about.approach, 'approach']].filter(([, text]) => text).map(([title, text, key]) => <article className="rounded-xl bg-white p-7 shadow-[0_4px_20px_rgba(15,23,42,.08)]" key={title}><h3 className="text-xl font-bold text-[#000f22]">{title}</h3><p className="mt-4 line-clamp-4 leading-7 text-[#43474d]">{text}</p><a className="mt-6 inline-flex rounded-lg border border-[#002b5b] px-4 py-2 text-sm font-bold text-[#002b5b] hover:bg-[#002b5b] hover:text-white" href={`/about?section=${key}`} target="_blank" rel="noopener noreferrer">Read more</a></article>)}</div></div></section>
    {about.team?.length > 0 && <section className="shell py-16 sm:py-24"><div className="text-center"><p className="eyebrow">Leadership</p><h2 className="text-3xl font-bold text-[#000f22]">Our Team</h2></div><div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{about.team.map((member, index) => <TeamCard member={member} key={`${member.name}-${index}`} />)}</div></section>}
    <section className="bg-[#f5f3f6] py-16 sm:py-24">
      <div className="shell grid gap-8 lg:grid-cols-2">
        <article className="flex flex-col justify-between rounded-xl bg-[#0a2540] p-8 text-white shadow-[0_4px_20px_rgba(15,23,42,.08)]">
          <div>
            <p className="text-sm font-bold uppercase tracking-[.18em] text-green-200">Where we work</p>
            <h2 className="mt-4 text-3xl font-bold">{about.workLocationName || 'wadajir- District'}</h2>
            <p className="mt-6 flex items-start gap-3 leading-7 text-slate-200">
              <MapPin className="mt-1 shrink-0 text-green-200" size={20} />
              {about.workLocationAddress || 'Mogadishu, Somalia'}
            </p>
            <p className="mt-4 leading-7 text-slate-200">
              {about.workLocationDescription || 'Active community support and field operations across Wadajir District, providing sustainable local development initiatives.'}
            </p>
          </div>
          <div className="mt-8 pt-4 border-t border-white/10">
            <a
              href={getGoogleMapsExternalUrl(about.workMapUrl, about.workLocationAddress, about.workLocationName)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-green px-5 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-sm hover:bg-[#1b6d24] transition"
            >
              <MapPin size={16} /> Open in Google Maps ↗
            </a>
          </div>
        </article>
        <div className="min-h-80 overflow-hidden rounded-xl border border-[#c4c6ce] bg-white shadow-sm">
          <iframe
            className="h-full min-h-80 w-full border-0"
            src={resolveMapEmbedUrl(about.workMapUrl, about.workLocationAddress, about.workLocationName)}
            title="RCDF service area map"
            loading="lazy"
          />
        </div>
      </div>
    </section>
    <section className="shell py-16 sm:py-24"><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{statistics.map((stat) => <div className="rounded-xl border border-[#c4c6ce] bg-white p-6 text-center" key={stat._id}><p className="text-3xl font-bold text-green">{stat.value}</p><p className="mt-2 text-sm text-[#43474d]">{stat.label}</p></div>)}</div></section>
    {/* LAST SECTION: Trusted by Leading Development Organizations */}
    {partners.length > 0 && (
      <section className="border-t border-[#c4c6ce] bg-white py-16 sm:py-24">
        <div className="shell text-center">
          <p className="eyebrow">Partnerships</p>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#000f22] sm:text-3xl lg:text-4xl">
            {about.partnersTitle || 'TRUSTED BY LEADING DEVELOPMENT ORGANIZATIONS'}
          </h2>
          {about.partnersDescription && (
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[#43474d] sm:text-base">
              {about.partnersDescription}
            </p>
          )}
          <div className="mt-12 grid grid-cols-2 items-center justify-center gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {partners.map((partner, index) => (
              <div
                key={`${partner.name}-${index}`}
                className="group flex flex-col items-center justify-center rounded-2xl border border-[#c4c6ce]/70 bg-[#faf9fb] p-6 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#002b5b]/30 hover:bg-white hover:shadow-md"
              >
                {partner.imageUrl ? (
                  <div className="flex h-16 w-full items-center justify-center">
                    <img
                      className="max-h-14 w-auto max-w-[140px] object-contain transition duration-300"
                      src={partner.imageUrl}
                      alt={partner.name || 'Partner organization'}
                    />
                  </div>
                ) : (
                  <div className="grid h-14 w-14 place-items-center rounded-xl bg-slate-200 font-bold text-[#002b5b]">
                    {partner.name?.slice(0, 2).toUpperCase() || 'ORG'}
                  </div>
                )}
                <p className="mt-3 text-sm font-bold text-[#000f22] transition group-hover:text-green">
                  {partner.name}
                </p>
                {partner.websiteUrl && (
                  <a
                    href={partner.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center text-xs font-semibold text-[#1b6d24] hover:underline"
                  >
                    Visit website ↗
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    )}
  </main>;
  }}</Layout>;
}

export function Collection() {
  return (
    <Layout>
      {({ services }) => {
        const publishedServices = (services || []).filter((item) => item.status === 'published');
        return (
          <main className="page-entrance">
            <section className="section bg-mist">
              <div className="shell">
                <h1 className="page-title text-4xl font-extrabold">Services</h1>
              </div>
            </section>
            <section className="section">
              <div className="shell">
                {publishedServices.length > 0 ? (
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {publishedServices.map((item) => (
                      <ServiceCard key={item._id} item={item} />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
                    <p className="text-xl font-bold text-slate-800">No Services Currently Available</p>
                    <p className="mt-2 text-sm text-slate-500">Please check back soon for our latest published programs.</p>
                  </div>
                )}
              </div>
            </section>
          </main>
        );
      }}
    </Layout>
  );
}

export function Detail() {
  const { slug } = useParams();
  const [item, setItem] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    get(`/services/${slug}`)
      .then((data) => {
        if (!data || data.status !== 'published') {
          setNotFound(true);
        } else {
          setItem(data);
        }
      })
      .catch(() => setNotFound(true));
  }, [slug]);

  if (notFound) {
    return (
      <>
        <Header />
        <main className="page-entrance section bg-mist">
          <div className="shell py-20 text-center">
            <h1 className="page-title text-3xl font-extrabold text-[#000f22]">Service Not Available</h1>
            <p className="mt-3 text-slate-600">This service is either in draft mode or no longer public.</p>
            <Link to="/services" className="mt-6 inline-flex rounded-lg bg-[#002b5b] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#001d3d]">
              Back to services
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!item) return <Loading />;
  return (
    <>
      <Header />
      <main className="page-entrance section bg-mist">
        <div className="shell grid gap-8 md:grid-cols-2 items-start">
          <div>
            <p className="eyebrow">Service</p>
            <h1 className="page-title text-4xl font-extrabold text-[#000f22]">{item.title}</h1>
            <p className="reading-text mt-6 leading-8 text-slate-700 whitespace-pre-line">{item.description}</p>
          </div>
          {item.imageUrl && (
            <img className="h-80 w-full rounded-2xl object-cover shadow-[0_10px_30px_rgba(15,23,42,.12)]" src={item.imageUrl} alt={item.title} />
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
export function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [status, setStatus] = useState('');   // '' | 'sending' | 'success' | 'wakeup' | string(error)
  const [sending, setSending] = useState(false);

  const isNetworkError = (err) =>
    !err.response && (err.code === 'ERR_NETWORK' || err.code === 'ECONNABORTED' || err.message?.toLowerCase().includes('network'));

  const extractError = (err) => {
    const data = err.response?.data;
    const fieldErrors = data?.errors?.fieldErrors;
    const details = fieldErrors
      ? Object.entries(fieldErrors)
          .flatMap(([, msgs]) => msgs || [])
          .join(' ')
      : null;
    return details || data?.message || (err.response?.status === 500 ? 'The server encountered an error. Please ensure the backend is running and connected.' : null);
  };

  const submit = async (event) => {
    if (event) event.preventDefault();
    setSending(true);
    setStatus('sending');
    try {
      await send('post', '/contact', form);
      setStatus('success');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      if (isNetworkError(err)) {
        setStatus('wakeup');
      } else {
        const msg = extractError(err);
        setStatus(msg || 'error');
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <Layout>
      {({ settings }) => (
        <main className="page-entrance">
          <section className="section bg-mist">
            <div className="shell">
              <p className="eyebrow">Contact RCDF</p>
              <h1 className="page-title text-4xl font-extrabold">Let's connect.</h1>
            </div>
          </section>

          <section className="section">
            <div className="shell grid gap-12 md:grid-cols-2">
              <aside>
                <h2 className="text-2xl font-bold">Contact information</h2>
                <p className="mt-5 text-muted">For partnership, program, or general enquiries, please reach out.</p>
                {settings.email && <p className="mt-6 text-sm"><b>Email</b><br />{settings.email}</p>}
                {settings.phone && <p className="mt-4 text-sm"><b>Phone</b><br />{settings.phone}</p>}
                {settings.address && <p className="mt-4 text-sm"><b>Address</b><br />{settings.address}</p>}
              </aside>

              <form className="card p-7" onSubmit={submit}>
                <div className="grid gap-4 sm:grid-cols-2">
                  {[['name', 'Name'], ['email', 'Email'], ['phone', 'Phone (optional)'], ['subject', 'Subject']].map(([key, label]) => (
                    <label className="label" key={key}>
                      {label}
                      <input
                        className="field"
                        required={key !== 'phone'}
                        type={key === 'email' ? 'email' : 'text'}
                        value={form[key]}
                        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                      />
                    </label>
                  ))}
                </div>

                <label className="label mt-4 block">
                  Message
                  <textarea
                    className="field"
                    rows="6"
                    required
                    minLength={10}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  />
                </label>

                {/* Status messages */}
                {status === 'success' && (
                  <div className="mt-4">
                    <Notice>✅ Thank you! Your message has been sent. We will get back to you soon.</Notice>
                  </div>
                )}

                {status === 'wakeup' && (
                  <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                    <p className="font-bold">⏳ Server is starting up…</p>
                    <p className="mt-1 text-xs leading-5">Our server was asleep (free hosting). Please wait 30–60 seconds and try again.</p>
                    <button
                      type="button"
                      className="btn btn-primary mt-3 w-full text-sm"
                      onClick={submit}
                      disabled={sending}
                    >
                      {sending ? 'Sending…' : 'Try Again'}
                    </button>
                  </div>
                )}

                {status && status !== 'success' && status !== 'wakeup' && status !== 'sending' && (
                  <div className="mt-4">
                    <Notice error>
                      ⚠️ {status === 'error' ? 'Something went wrong. Please try again.' : status}
                    </Notice>
                  </div>
                )}

                {status !== 'success' && (
                  <button
                    className="btn btn-primary mt-5 w-full"
                    disabled={sending || status === 'wakeup'}
                  >
                    {sending ? 'Sending…' : 'Send message'}
                  </button>
                )}
              </form>
            </div>
          </section>
        </main>
      )}
    </Layout>
  );
}
