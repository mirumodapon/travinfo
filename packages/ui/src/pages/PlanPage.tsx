import { useState } from 'react';
import { Block, NavTitle, Navbar, Page } from 'framework7-react';
import type { Router } from 'framework7/types';
import type { Plan, PlanDetail } from '@travinfo/core';
import { BackToList } from '../components/BackToList.js';
import { ContentLicense } from '../components/ContentLicense.js';
import { SettingsLink } from '../components/SettingsLink.js';
import { DayPicker } from '../components/DayPicker.js';
import { StopCards } from '../components/StopCards.js';
import { destinationNames } from '../format.js';
import { BookletPlaces, usePlaces, usePlan, useSite } from '../site.js';
import { NotFoundPage } from './NotFoundPage.js';
import { useT } from '../i18n/I18nProvider.js';

export function PlanPage({ f7route }: { f7route: Router.Route }) {
  const found = usePlan(f7route.params['slug']);
  if (!found) return <NotFoundPage />;
  return (
    <BookletPlaces detail={found.detail}>
      <PlanView plan={found.plan} detail={found.detail} />
    </BookletPlaces>
  );
}

function PlanView({ plan, detail }: { plan: Plan; detail: PlanDetail }) {
  const { paths } = useSite();
  const placeIndex = usePlaces();
  const t = useT();
  const [selected, setSelected] = useState(1);
  const day = detail.days.find((candidate) => candidate.number === selected);
  const where = destinationNames(plan, placeIndex, t);

  return (
    <Page name="plan">
      <Navbar>
        <BackToList />
        <NavTitle>{plan.title}</NavTitle>
        <SettingsLink href={paths.settings} />
      </Navbar>
      <Block className="itinerary itinerary--plan">
        <header className="plan-intro">
          <p className="plan-intro__length">
            {t.booklet.planSummary(plan.days, where)}
          </p>
          {plan.summary && <p className="plan-intro__summary">{plan.summary}</p>}
        </header>
        <DayPicker total={plan.days} selected={selected} onSelect={setSelected} />
        <section className="day" aria-label={t.date.dayNumber(selected)}>
          {day?.title && <h2 className="day__title">{day.title}</h2>}
          {(day?.stops.length ?? 0) > 0 && <p className="day__count">{t.stop.count(day?.stops.length ?? 0)}</p>}
          <StopCards day={day} placeHref={(place) => paths.planPlace(plan.slug, place)} />
          {day?.html && <div className="prose day__notes" dangerouslySetInnerHTML={{ __html: day.html }} />}
        </section>
      </Block>
      <ContentLicense license={plan.license} />
    </Page>
  );
}
