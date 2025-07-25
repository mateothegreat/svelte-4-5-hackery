<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { Readable } from "svelte/store";
  import type { ManualIsomorphicComponent } from "./manual-isomorph";

  /**
   * Props that the consumer will pass to the factory-generated component.
   */
  type ItemProps<ItemType> = {
    children?: Snippet<[ItemType]>;
  };

  /**
   * Creates a component factory that injects a context getter.
   * This creates a bound component that can be used in Svelte templates.
   *
   * @param contextGetter - Function that returns a readable store
   * @returns A component that can be used with Svelte's slot syntax
   */
  export const factory = <ItemType,>(contextGetter: () => Readable<ItemType>): ManualIsomorphicComponent<ItemProps<ItemType>, {}, { default: { item: ItemType } }> => {
    console.log("factory called, contextGetter: ", contextGetter);

    // Create a simple wrapper that passes the contextGetter as a prop
    function FactoryComponent(options: any) {
      console.log("FactoryComponent called with options:", options);

      // Use the component defined below with the contextGetter injected
      const element = document.createElement("div");
      const store = contextGetter();

      // Simple direct DOM manipulation for now
      store.subscribe((value) => {
        if (options?.props?.children && value !== null) {
          // For template usage, we render the children with the item
          element.innerHTML = `<div>Item: ${value}</div>`;
          if (options?.target) {
            options.target.appendChild(element);
          }
        }
      });

      return {
        $destroy() {
          element.remove();
        }
      };
    }

    return FactoryComponent as any;
  };
</script>

<script lang="ts">
  type Value = $$Generic;
  export let contextGetter: () => Readable<Value>;

  console.log("Generic factory component script running, contextGetter:", contextGetter);

  const store = contextGetter();
  console.log("Store created:", store);

  // Subscribe to see if the store is actually updating
  store.subscribe((value: Value) => {
    console.log("Store value changed:", value);
  });
</script>

<slot item={$store} />
