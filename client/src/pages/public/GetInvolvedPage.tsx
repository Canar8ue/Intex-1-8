import { Link } from "react-router-dom";

export function GetInvolvedPage() {
  const paths = [
    {
      title: "Individual Donors & Institutional Funders",
      description: "Fund rural learning labs, rainwater catchments, or local enterprise startup grants with verified field tracking.",
      cta: "Start a donor or funder inquiry",
      to: "/contact?type=donor"
    },
    {
      title: "University Teams & Advisors",
      description: "Browse open engineering and business challenges with milestone-gated funding and direct field staff mentorship.",
      cta: "Apply via University Inquiry",
      to: "/contact?type=university"
    },
    {
      title: "Business & Equipment Partners",
      description: "Donate refurbished hardware, source timber or workshop goods, or mentor island enterprise managers.",
      cta: "Propose a business partnership",
      to: "/contact?type=business"
    }
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-8">
      <header className="border-b border-[#DCDFD9] pb-6">
        <h1 className="text-3xl font-bold text-[#141615] sm:text-4xl">Get Involved</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#4B5552]">
          Choose the partnership path that fits your organization. Each option pre-fills the contact
          form so your inquiry reaches the right SRCA coordinator.
        </p>
      </header>

      <div className="divide-y divide-[#DCDFD9] border-y border-[#DCDFD9]">
        {paths.map((item) => (
          <div
            key={item.title}
            className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center"
          >
            <div className="max-w-xl">
              <h2 className="text-xl font-bold text-[#141615]">{item.title}</h2>
              <p className="mt-1.5 text-sm text-[#4B5552]">{item.description}</p>
            </div>
            <Link
              to={item.to}
              className="shrink-0 rounded-md bg-[#0E5A58] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0A4341]"
            >
              {item.cta}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
