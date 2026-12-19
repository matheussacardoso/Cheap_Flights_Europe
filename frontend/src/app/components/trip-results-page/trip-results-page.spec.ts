import { ViewportScroller } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BusTripResponse } from '../../services/bus-http-client';
import { FlightResponse, TripResponse } from '../../services/flight-http-client';
import { SearchResults } from '../../services/search-results';
import { TripSelection } from '../../services/trip-selection';
import { AIRPORTS } from '../../testing/network-fixtures';
import { TripResultsPage } from './trip-results-page';

function flight(origin: string, destination: string, time: string, price: number): FlightResponse {
  return {
    flightNumber: 'FR 1234',
    origin,
    destination,
    departureTime: time,
    price,
    currency: 'EUR',
  };
}

const TRIPS: TripResponse[] = [
  {
    totalPrice: 59.98,
    outbound: flight('OPO', 'MAD', '2026-12-10T10:00:00', 29.99),
    inbound: flight('MAD', 'OPO', '2026-12-14T18:30:00', 29.99),
  },
  {
    totalPrice: 120,
    outbound: flight('OPO', 'MAD', '2026-12-03T10:00:00', 60),
    inbound: flight('MAD', 'OPO', '2026-12-07T18:30:00', 60),
  },
];

describe('TripResultsPage', () => {
  let scrollToAnchor: ReturnType<typeof vi.fn>;

  async function render(trips: TripResponse[]): Promise<HTMLElement> {
    scrollToAnchor = vi.fn();
    TestBed.configureTestingModule({
      imports: [TripResultsPage],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        // jsdom doesn't implement scrolling.
        { provide: ViewportScroller, useValue: { scrollToAnchor } },
      ],
    });
    TestBed.inject(SearchResults).setTrips(trips);
    TestBed.inject(TripSelection).airports.set(AIRPORTS);
    const fixture = TestBed.createComponent(TripResultsPage);
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  it('shows a card per week with its dates and marks the cheapest', async () => {
    const element = await render(TRIPS);
    const rows = element.querySelectorAll('.week');

    expect(rows.length).toBe(2);
    expect(rows[0].classList).toContain('is-cheapest');
    expect(rows[0].textContent).toContain('Thu 10 Dec');
    expect(rows[0].textContent).toContain('Mon 14 Dec');
    expect(rows[0].textContent).toContain('MAD Airport (MAD)');
    expect(rows[0].textContent).toContain('€59.98');
    expect(rows[0].textContent).toContain('Cheapest');
    expect(rows[1].textContent).not.toContain('Cheapest');
    // Cards are cheapest first, but each is named by its place in the period.
    expect(rows[0].querySelector('h2')?.textContent).toContain('Week 2');
    expect(rows[1].querySelector('h2')?.textContent).toContain('Week 1');
  });

  it('shows the weeks in date order on the road, and a flag leads to its card', async () => {
    const element = await render(TRIPS);
    const stops = [...element.querySelectorAll<HTMLButtonElement>('app-week-road button')];

    const names = stops.map((stop) =>
      stop.querySelector('.visually-hidden')?.textContent?.replace(/\s+/g, ' ').trim(),
    );
    expect(names).toEqual([
      'Week 1, Thu 3 Dec, from €120.00',
      'Week 2, Thu 10 Dec, from €59.98, cheapest',
    ]);
    expect(stops[1].classList).toContain('is-cheapest');

    stops[1].click();
    const card = element.querySelector('.week.is-cheapest');
    expect(scrollToAnchor).toHaveBeenCalledWith(card?.id);
    expect(document.activeElement).toBe(card);
  });

  it('draws no road for a single week', async () => {
    const element = await render([TRIPS[0]]);
    expect(element.querySelector('.week')).not.toBeNull();
    expect(element.querySelector('app-week-road')).toBeNull();
  });

  describe('with buses', () => {
    function ride(departure: string, arrival: string, price: number, via: string[] = []) {
      return {
        origin: 'city-porto',
        destination: 'city-madrid',
        departureTime: departure,
        arrivalTime: arrival,
        price,
        currency: 'EUR',
        transfers: via.length,
        via,
      };
    }

    // 10 Dec: the plane (€59.98) wins; 3 Dec: the bus (€50) wins; 17 Dec: only a bus.
    const BUS_TRIPS: BusTripResponse[] = [
      {
        totalPrice: 80,
        outbound: ride('2026-12-10T08:00:00+00:00', '2026-12-10T17:00:00+01:00', 40, ['Salamanca']),
        inbound: ride('2026-12-14T08:00:00+01:00', '2026-12-14T16:00:00+00:00', 40),
      },
      {
        totalPrice: 50,
        outbound: ride('2026-12-03T08:00:00+00:00', '2026-12-03T17:00:00+01:00', 25),
        inbound: ride('2026-12-07T08:00:00+01:00', '2026-12-07T16:00:00+00:00', 25),
      },
      {
        totalPrice: 70,
        outbound: ride('2026-12-17T08:00:00+00:00', '2026-12-17T17:00:00+01:00', 35),
        inbound: ride('2026-12-21T08:00:00+01:00', '2026-12-21T16:00:00+00:00', 35),
      },
    ];

    async function renderCompared(busTrips = BUS_TRIPS): Promise<HTMLElement> {
      TestBed.configureTestingModule({
        imports: [TripResultsPage],
        providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
      });
      const trip = TestBed.inject(TripSelection);
      trip.airports.set(AIRPORTS);
      trip.origins.set(['OPO']);
      trip.destination.set('MAD');
      const results = TestBed.inject(SearchResults);
      results.setTrips(TRIPS);
      results.setBusTrips(busTrips);
      const fixture = TestBed.createComponent(TripResultsPage);
      await fixture.whenStable();
      return fixture.nativeElement;
    }

    it('puts plane and bus side by side, week by week, and says which is cheaper', async () => {
      const element = await renderCompared();
      // Spaces normalised, as the browser shows them.
      const rows = [...element.querySelectorAll('.week')].map((row) =>
        (row.textContent ?? '').replace(/\s+/g, ' '),
      );

      expect(element.querySelector('h1')?.textContent).toBe('Plane or bus?');
      expect(element.querySelector('.summary-text')?.textContent).toBe(
        'Ryanair is cheaper in 1 week, Flixbus in 1 week.',
      );
      // Cheapest first: the 3 Dec bus (€50), then 10 Dec (plane €59.98), then the 17 Dec bus.
      expect(rows[0]).toContain('Thu 3 Dec');
      expect(rows[0]).toContain('Bus cheaper by €70.00');
      expect(rows[0]).toContain('Cheapest');
      expect(rows[1]).toContain('Plane cheaper by €20.02');
      expect(rows[1]).toContain('1 change · via Salamanca');
      // Bus times stay local; 08:00 in Porto to 17:00 in Madrid is 8 hours.
      expect(rows[1]).toContain('08:00 → 17:00 · 8h by bus');
      expect(rows[2]).toContain('No flight');
      expect(rows[2]).toContain('Only by bus');
    });

    it('names the only winner instead of saying "0 weeks"', async () => {
      // Only 3 Dec has both, and the bus wins it; 17 Dec has a bus only.
      const element = await renderCompared([BUS_TRIPS[1], BUS_TRIPS[2]]);

      expect(element.querySelector('.summary-text')?.textContent).toBe(
        'Flixbus is cheaper in the one week with both options.',
      );
    });
  });

  it('says why buses were not compared', async () => {
    TestBed.configureTestingModule({
      imports: [TripResultsPage],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    TestBed.inject(SearchResults).setTrips(TRIPS);
    TestBed.inject(SearchResults).setBusTrips([], "Flixbus doesn't go to Palma: flights only.");
    const fixture = TestBed.createComponent(TripResultsPage);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('.bus-note')?.textContent).toContain(
      "Flixbus doesn't go to Palma",
    );
    expect(element.querySelector('.weeks')?.textContent).not.toContain('Flixbus');
  });

  it('explains when nothing was found', async () => {
    const element = await render([]);
    expect(element.querySelector('.weeks')).toBeNull();
    expect(element.textContent).toContain('No round trips found');
  });
});
