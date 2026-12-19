import { CurrencyPipe, DOCUMENT, DatePipe, ViewportScroller } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';

/** One week of the search period: a flag on the road. */
export interface WeekStop {
  /** "Week 3": its place in the period, in date order. */
  label: string;
  /** Outbound date (YYYY-MM-DD). */
  date: string;
  /** The week's lowest price, plane or bus. */
  price: number;
  currency: string;
  isCheapest: boolean;
  /** Id of the week's card on the page. */
  anchor: string;
}

/** Width of one stop in the road's drawing units; the drawing stretches to the real width. */
const STOP_UNITS = 100;
const ROAD_HEIGHT = 24;

/**
 * The search period as a winding road with one flag per week, in date order, and the week's
 * lowest price under it. The cheapest week's flag is terracotta. A flag scrolls to its week card.
 */
@Component({
  selector: 'app-week-road',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe, DatePipe, MatIcon],
  templateUrl: './week-road.html',
  styleUrl: './week-road.css',
})
export class WeekRoad {
  private readonly document = inject(DOCUMENT);
  private readonly viewportScroller = inject(ViewportScroller);

  readonly stops = input.required<WeekStop[]>();

  private readonly scroll = viewChild.required<ElementRef<HTMLElement>>('scroll');

  constructor() {
    // On narrow screens the road scrolls sideways: start with the cheapest week in view.
    afterNextRender(() => {
      const container = this.scroll().nativeElement;
      const cheapest = container.querySelector<HTMLElement>('.stop.is-cheapest');
      if (cheapest && container.scrollWidth > container.clientWidth) {
        container.scrollLeft =
          cheapest.offsetLeft - (container.clientWidth - cheapest.offsetWidth) / 2;
      }
    });
  }

  protected readonly viewBox = computed(
    () => `0 0 ${this.stops().length * STOP_UNITS} ${ROAD_HEIGHT}`,
  );

  /** Level under each flag, bending up and down between them. */
  protected readonly road = computed(() => {
    const count = this.stops().length;
    const middle = ROAD_HEIGHT / 2;
    const half = STOP_UNITS / 2;
    const bends = Array.from({ length: Math.max(count - 1, 0) }, (_, i) => {
      const bend = i % 2 ? ROAD_HEIGHT / 8 : (ROAD_HEIGHT * 7) / 8;
      return `Q ${(i + 1) * STOP_UNITS} ${bend} ${(i + 1) * STOP_UNITS + half} ${middle}`;
    });
    return [
      `M 0 ${middle} L ${half} ${middle}`,
      ...bends,
      `L ${count * STOP_UNITS} ${middle}`,
    ].join(' ');
  });

  protected select(stop: WeekStop): void {
    this.viewportScroller.scrollToAnchor(stop.anchor);
    // Keyboard and screen reader users land on the card too, not only the eyes.
    this.document.getElementById(stop.anchor)?.focus({ preventScroll: true });
  }
}
