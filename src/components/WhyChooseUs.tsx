import {
  Layers,
  Users,
  Lightbulb,
  SlidersHorizontal,
  Award,
  Cpu,
  HeartHandshake,
} from 'lucide-react';
import { WHY_CHOOSE_US } from '../data/content';
import { useReveal } from '../hooks/useReveal';

function renderIcon(iconKey: (typeof WHY_CHOOSE_US)[number]['iconKey']) {
  const cls = 'w-5 h-5';
  switch (iconKey) {
    case 'layers':
      return <Layers className={cls} />;
    case 'users':
      return <Users className={cls} />;
    case 'lightbulb':
      return <Lightbulb className={cls} />;
    case 'sliders':
      return <SlidersHorizontal className={cls} />;
    case 'award':
      return <Award className={cls} />;
    case 'cpu':
      return <Cpu className={cls} />;
    case 'heartHandshake':
      return <HeartHandshake className={cls} />;
  }
}

export function WhyChooseUs() {
  const { ref, visible } = useReveal<HTMLElement>();

  return (
    <section
      id="why-choose-us"
      ref={ref}
      className={`py-20 md:py-28 bg-white reveal-section ${visible ? 'is-visible' : ''}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#2052B5] mb-3">Why Choose Us</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#10234F] tracking-tight">
              A Disciplined Partner Focused on Real Business Progress
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#14213D]/75 max-w-md leading-relaxed">
            Every engagement combines clear communication, modern tooling, and structured execution
            tailored to your industry.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {WHY_CHOOSE_US.map((item, idx) => (
            <div
              key={item.title}
              className={`rounded-2xl border border-[#10234F]/10 p-6 transition-all duration-200 hover:border-[#2052B5]/35 hover:shadow-md hover:shadow-[#10234F]/5 ${
                idx === 0 ? 'lg:col-span-2 bg-[#10234F] text-white border-[#10234F]' : 'bg-white'
              }`}
            >
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center mb-5 ${
                  idx === 0
                    ? 'bg-[#2052B5] text-white'
                    : 'bg-[#F2F6FD] text-[#2052B5]'
                }`}
              >
                {renderIcon(item.iconKey)}
              </div>
              <h3
                className={`font-display text-lg font-bold mb-2 ${
                  idx === 0 ? 'text-white' : 'text-[#10234F]'
                }`}
              >
                {item.title}
              </h3>
              <p
                className={`text-sm leading-relaxed ${
                  idx === 0 ? 'text-white/80 max-w-lg' : 'text-[#14213D]/75'
                }`}
              >
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
