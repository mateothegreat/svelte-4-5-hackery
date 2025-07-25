import type { ComponentConstructorOptions, SvelteComponent } from "svelte";

/**
 * Both constructor and function call patterns for Svelte components.
 */
export interface ManualIsomorphicComponent<Props extends Record<string, unknown> = Record<string, unknown>, Events extends Record<string, unknown> = Record<string, unknown>, Slots extends Record<string, unknown> = Record<string, unknown>, Exports extends Record<string, unknown> = Record<string, unknown>, Bindings extends string = string> {
  new (options: ComponentConstructorOptions<Props>): SvelteComponent<Props, Events, Slots>;
  (
    internal: unknown,
    props: Props & {
      $$events?: Events;
      $$slots?: Slots;
    }
  ): Exports & {
    $set?: unknown;
    $on?: unknown;
  };
  z_$$bindings?: Bindings;
}
