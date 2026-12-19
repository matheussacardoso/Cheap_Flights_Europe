import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

/**
 * The trip drawn as one line: origin dot and code, a terracotta line, destination code and pin.
 * It repeats the From and To boxes, so it is hidden from assistive technology.
 */
@Component({
  selector: 'app-route-line',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIcon],
  templateUrl: './route-line.html',
  styleUrl: './route-line.css',
  host: { 'aria-hidden': 'true' },
})
export class RouteLine {
  /** "CGN", or "CGN · NRN" for several departures. */
  readonly from = input.required<string>();
  /** "BCN", or a country name for "any airport in a country". */
  readonly to = input.required<string>();
}
