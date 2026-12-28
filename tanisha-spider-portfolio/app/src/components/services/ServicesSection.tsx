import React from 'react';
import { Globe, Layers, ShoppingBag, Code2, Plug, Wrench } from 'lucide-react';
import { SERVICES, type ServiceItem } from '../../data/services';

function renderIcon(name: ServiceItem['icon']) {
  const props = { size: 22, 'aria-hidden': true as const };
  switch (name) {
    case 'globe': return <Globe {...props} />;
    case 'layers': return <Layers {...props} />;
    case 'shoppingBag': return <ShoppingBag {...props} />;
    case 'code': return <Code2 {...props} />;
    case 'plug': return <Plug {...props} />;
    case 'wrench': return <Wrench {...props} />;
  }
}

export default function ServicesSection() {
  return (
    <section id="services" className="section">
      <div className="container">
        <div className="section-header reveal-up">
          <span className="section-tag">◇ Services</span>
          <h2 className="section-title">How we can build together.</h2>
          <p className="section-lead">
            Freelance development, funnels, CRM systems and white-label overflow support for businesses and agencies worldwide.
          </p>
        </div>

        <div className="services-grid">
          {SERVICES.map((service) => (
            <article key={service.id} className="service-card voxel-card reveal-up">
              <span className="service-icon">{renderIcon(service.icon)}</span>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
