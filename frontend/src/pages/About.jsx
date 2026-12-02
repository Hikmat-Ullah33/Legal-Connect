import { Link } from "react-router-dom";

function About() {
  const values = [
    { icon: "⚖️", title: "Professional Excellence", description: "We aim to connect clients with qualified legal professionals who can provide reliable legal guidance." },
    { icon: "🤝", title: "Trust and Transparency", description: "We believe that trust, honest communication, and transparency are essential in every legal relationship." },
    { icon: "🔒", title: "Privacy and Security", description: "We value user privacy and aim to provide a secure platform for legal communication and account management." },
    { icon: "🌐", title: "Accessible Legal Services", description: "Our goal is to make discovering and connecting with legal professionals easier for everyone." },
  ];

  const services = [
    { icon: "👨‍👩‍👧", title: "Family Law", description: "Find legal assistance for family-related matters and disputes." },
    { icon: "⚖️", title: "Criminal Law", description: "Connect with lawyers experienced in criminal legal matters." },
    { icon: "🏠", title: "Property Law", description: "Explore legal assistance for property matters and disputes." },
    { icon: "🏢", title: "Corporate Law", description: "Find professional assistance for business and corporate matters." },
    { icon: "📄", title: "Civil Law", description: "Connect with lawyers for civil disputes and legal matters." },
    { icon: "💻", title: "Cyber Law", description: "Discover legal assistance for cybercrime and digital matters." },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B132B] px-6 py-24 text-center sm:py-32">
        <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-500/10 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-amber-500/10 blur-[100px]" />
        <div className="relative mx-auto max-w-4xl">
          <span className="inline-block rounded-full border border-amber-400/30 bg-amber-400/10 px-5 py-2 text-xs font-extrabold uppercase tracking-widest text-amber-400">About Legal Connect</span>
          <h1 className="mt-7 text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">
            Making Legal Assistance <span className="block text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-500">More Accessible</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-300">Legal Connect is a platform designed to help people discover professional lawyers and connect with legal services more easily.</p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link to="/lawyers" className="rounded-xl bg-amber-400 px-8 py-4 font-extrabold text-[#0B132B] shadow-lg shadow-amber-500/20 transition hover:-translate-y-1 hover:bg-amber-300">Find a Lawyer →</Link>
            <Link to="/register" className="rounded-xl border border-white/20 bg-white/5 px-8 py-4 font-bold text-white backdrop-blur-sm transition hover:bg-white/10">Join Legal Connect</Link>
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="mx-auto grid max-w-7xl items-center gap-16 px-6 py-24 md:grid-cols-2">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">Who We Are</span>
          <h2 className="mt-3 text-3xl font-extrabold leading-tight text-[#0B132B] sm:text-4xl">Connecting People With Legal Professionals</h2>
          <p className="mt-6 text-lg leading-8 text-slate-600">Finding the right lawyer can sometimes be difficult. People may struggle to identify legal professionals who understand their particular legal needs.</p>
          <p className="mt-4 text-lg leading-8 text-slate-600">Legal Connect aims to simplify this process through an online platform where clients can explore lawyer profiles, search by specialization, and request appointments.</p>
        </div>
        <div className="relative">
          <div className="rounded-[2rem] bg-[#0B132B] p-8 shadow-2xl sm:p-12">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-amber-400 text-5xl shadow-lg">⚖️</div>
            <h3 className="mt-8 text-3xl font-extrabold text-white">Legal Connect</h3>
            <p className="mt-4 text-lg leading-8 text-slate-300">A digital bridge between people seeking legal assistance and professional lawyers.</p>
            <div className="mt-8 h-1.5 w-24 rounded-full bg-amber-400" />
          </div>
          <div className="absolute -bottom-6 -right-6 -z-10 h-full w-full rounded-[2rem] border-2 border-amber-400/30" />
        </div>
      </section>

      {/* Values */}
      <section className="bg-white px-6 py-24 border-y border-slate-200/60">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">What Matters to Us</span>
            <h2 className="mt-3 text-3xl font-extrabold text-[#0B132B] sm:text-4xl">Our Core Values</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => (
              <div key={value.title} className="rounded-3xl border border-slate-100 bg-slate-50/50 p-8 shadow-sm transition duration-300 hover:-translate-y-2 hover:bg-white hover:shadow-xl">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">{value.icon}</div>
                <h3 className="mt-6 text-lg font-extrabold text-[#0B132B]">{value.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">Legal Categories</span>
            <h2 className="mt-3 text-3xl font-extrabold text-[#0B132B] sm:text-4xl">Areas of Legal Assistance</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <div key={service.title} className="group rounded-3xl border border-slate-200/60 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-amber-200 hover:shadow-xl">
                <span className="text-4xl">{service.icon}</span>
                <h3 className="mt-5 text-xl font-extrabold text-[#0B132B]">{service.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{service.description}</p>
                <Link to="/lawyers" className="mt-5 inline-block text-sm font-extrabold text-amber-600 transition hover:text-amber-700">Explore Lawyers →</Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;