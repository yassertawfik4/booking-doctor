const trustStats = [
  { value: "500+", label: "Specialists" },
  { value: "12k+", label: "Happy Patients" },
  { value: "4.9/5", label: "Patient Rating" },
];

export default function TrustStats() {
  return (
    <section id="platform-trust" aria-label="Mokamel in numbers" className="bg-surface py-16">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 text-center sm:grid-cols-3">
        {trustStats.map((stat) => (
          <div key={stat.label}>
            <p className="text-3xl font-bold text-brand sm:text-4xl">
              {stat.value}
            </p>
            <p className="mt-2 text-sm text-body">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
