import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

/** One way of a trip, as the cell shows it. */
export interface LegView {
  /** "21:55 → 00:15", local to each end. */
  times: string;
  /** "2h 20m"; '' when unknown. */
  duration: string;
  minutes: number;
  /** "from Cologne", "to Cologne", "by bus". */
  place: string;
  /** Flight number, or "Direct" / "1 change · via Lyon". */
  detail: string;
  price: number;
}

/** A round trip by plane or by bus. */
export interface SideView {
  total: number;
  currency: string;
  outbound: LegView;
  inbound: LegView;
  /** The cheapest trip of the whole search, plane or bus. */
  isCheapest: boolean;
}

/** One side of a week card: the way of travel and its total, then each way with times. */
@Component({
  selector: 'app-round-trip-cell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe, MatIcon],
  templateUrl: './round-trip-cell.html',
  styleUrl: './round-trip-cell.css',
})
export class RoundTripCell {
  readonly side = input.required<SideView>();
  readonly mode = input.required<'flight' | 'bus'>();

  protected readonly label = computed(() => (this.mode() === 'flight' ? 'Ryanair' : 'Flixbus'));
  protected readonly icon = computed(() =>
    this.mode() === 'flight' ? 'flight' : 'directions_bus',
  );
}
