import { Link } from "react-router-dom";

const services = [
  { title: "Family Law", description: "Get professional assistance with divorce, child custody and family disputes.", icon: "👨‍👩‍👧" },
  { title: "Criminal Law", description: "Find legal representation for criminal defense and related legal matters.", icon: "⚖️" },
  { title: "Property Law", description: "Get expert assistance with property disputes, ownership and land matters.", icon: "🏛️" },
  { title: "Business Law", description: "Legal guidance for contracts, businesses and corporate matters.", icon: "💼" },
  { title: "Civil Law", description: "Professional assistance with civil cases, claims and legal disputes.", icon: "📜" },
  { title: "Legal Consultation", description: "Connect with experienced lawyers and discuss your legal concerns.", icon: "🤝" },
];

function Home() {
  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-800 selection:bg-amber-200 selection:text-amber-900">
      
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#0B132B] pb-32 pt-24 lg:pt-32">
        {/* Abstract Background */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 h-[500px] w-[500px] rounded-full bg-amber-500/10 blur-[120px]" />
          <div className="absolute top-20 -left-20 h-[400px] w-[400px] rounded-full bg-blue-500/10 blur-[100px]" />
        </div>

        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-16 px-6 md:grid-cols-2">
          <div className="text-center md:text-left">
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-xs font-bold tracking-widest text-amber-400 backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
              YOUR TRUSTED LEGAL PARTNER
            </span>

            <h1 className="text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">
              Justice Begins With <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-500">
                The Right Lawyer.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
              Connect with experienced legal professionals, explore specialized legal services, and find trusted assistance for your legal matters.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row justify-center md:justify-start">
              <Link to="/lawyers" className="rounded-xl bg-amber-400 px-8 py-4 text-center font-extrabold text-[#0B132B] shadow-lg shadow-amber-500/20 transition hover:-translate-y-1 hover:bg-amber-300">
                Find a Lawyer →
              </Link>
              <Link to="/about" className="rounded-xl border border-white/20 bg-white/5 px-8 py-4 text-center font-bold text-white backdrop-blur-sm transition hover:bg-white/10">
                Learn About Us
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap justify-center md:justify-start gap-8 border-t border-white/10 pt-8">
              {[{ label: "Trusted", sub: "Legal Connections" }, { label: "Simple", sub: "Online Access" }, { label: "Secure", sub: "User Experience" }].map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl font-extrabold text-amber-400">{stat.label}</p>
                  <p className="mt-1 text-sm font-medium text-slate-400">{stat.sub}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Hero Visual (Glass Card) */}
          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -inset-4 rounded-[3rem] bg-gradient-to-tr from-amber-400/20 to-blue-500/20 blur-2xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl">
              <div className="rounded-2xl bg-[#0B132B]/80 p-8 border border-white/5">
                <div className="mb-8 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold tracking-widest text-amber-500">LEGAL CONNECT</p>
                    <h2 className="mt-2 text-2xl font-extrabold text-white">Your Legal Journey</h2>
                  </div>
                  <span className="text-4xl drop-shadow-lg">⚖️</span>
                </div>

                <div className="space-y-3">
                  {["Explore Legal Services", "Discover Experienced Lawyers", "Request a Consultation", "Manage Your Appointments"].map((title, index) => (
                    <div key={title} className="flex items-center gap-4 rounded-xl border border-white/5 bg-white/5 p-4 transition hover:bg-white/10">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-400 text-sm font-extrabold text-[#0B132B]">
                        0{index + 1}
                      </span>
                      <p className="font-semibold text-white">{title}</p>
                    </div>
                  ))}
                </div>

                <Link to="/lawyers" className="mt-8 block rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-5 py-4 text-center font-extrabold text-[#0B132B] shadow-lg shadow-amber-500/20 transition hover:scale-[1.02]">
                  Start Your Search →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section id="services" className="relative z-20 mx-auto max-w-7xl px-6 -mt-16 pb-24">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <p className="mb-3 text-xs font-extrabold uppercase tracking-widest text-amber-600">Our Legal Services</p>
          <h2 className="text-3xl font-extrabold text-[#0B132B] sm:text-4xl">Legal Solutions for Every Need</h2>
          <p className="mt-5 text-lg leading-8 text-slate-500">Explore different areas of law and connect with legal professionals who can help you understand your options.</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <article key={service.title} className="group relative rounded-3xl border border-slate-200/60 bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:border-amber-200 flex flex-col">
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 text-3xl shadow-inner transition group-hover:bg-amber-50 group-hover:scale-110">
                {service.icon}
              </div>
              <h3 className="text-xl font-bold text-[#0B132B]">{service.title}</h3>
              <p className="mt-3 flex-1 leading-7 text-slate-500">{service.description}</p>
              <Link to="/lawyers" className="mt-6 inline-flex items-center gap-2 font-bold text-amber-600 transition hover:gap-3">
                Find a Lawyer <span>→</span>
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="bg-white px-6 py-24 border-y border-slate-200/60">
        <div className="mx-auto grid max-w-7xl items-center gap-16 md:grid-cols-2">
          <div>
            <p className="mb-3 text-xs font-extrabold uppercase tracking-widest text-amber-600">Why Legal Connect</p>
            <h2 className="text-3xl font-extrabold leading-tight text-[#0B132B] sm:text-4xl">Making Legal Assistance Easier and More Accessible</h2>
            <p className="mt-6 text-lg leading-8 text-slate-600">Legal Connect helps clients discover lawyers, request appointments, and manage their legal interactions through one convenient digital platform.</p>
            <Link to="/about" className="mt-8 inline-flex rounded-xl bg-[#0B132B] px-8 py-4 font-bold text-white shadow-lg transition hover:-translate-y-1 hover:bg-slate-900">
              Discover Legal Connect →
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {[
              { icon: "🔎", title: "Easy Discovery", text: "Search lawyers by specialization and location." },
              { icon: "👨‍⚖️", title: "Lawyer Profiles", text: "Explore professional profiles and experience." },
              { icon: "📅", title: "Appointments", text: "Request and manage legal appointments." },
              { icon: "🔐", title: "Secure Access", text: "Role-based access for clients and lawyers." },
            ].map((item) => (
              <div key={item.title} className="rounded-3xl border border-slate-100 bg-slate-50/50 p-7 shadow-sm transition hover:bg-white hover:shadow-md">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl shadow-sm">{item.icon}</div>
                <h3 className="mt-5 font-extrabold text-[#0B132B]">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#0B132B] px-6 py-16 text-white">
        <div className="mx-auto grid max-w-7xl gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Link to="/" className="text-2xl font-extrabold tracking-tight">Legal <span className="text-amber-400">Connect</span></Link>
            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">Connecting clients with legal professionals through a convenient and accessible digital platform.</p>
          </div>
          <div>
            <h3 className="mb-5 text-sm font-extrabold uppercase tracking-widest text-amber-500">Quick Links</h3>
            <div className="flex flex-col gap-3 text-sm font-medium text-slate-300">
              <Link className="hover:text-amber-400 transition" to="/">Home</Link>
              <Link className="hover:text-amber-400 transition" to="/lawyers">Find Lawyers</Link>
              <Link className="hover:text-amber-400 transition" to="/about">About Us</Link>
            </div>
          </div>
          <div>
            <h3 className="mb-5 text-sm font-extrabold uppercase tracking-widest text-amber-500">Account</h3>
            <div className="flex flex-col gap-3 text-sm font-medium text-slate-300">
              <Link className="hover:text-amber-400 transition" to="/login">Login</Link>
              <Link className="hover:text-amber-400 transition" to="/register">Register</Link>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-16 max-w-7xl border-t border-white/10 pt-8 text-center text-xs font-semibold tracking-wider text-slate-500">
          © 2026 LEGAL CONNECT. ALL RIGHTS RESERVED.
        </div>
      </footer>
    </div>
  );
}

export default Home;