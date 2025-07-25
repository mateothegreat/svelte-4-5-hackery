# Svelte 4 -> 5 Compatibility

Sandbox for testing Svelte 4 -> 5 compatibility strategies.
![](2025-07-25-10-21-10.png)

## Enable Svelte 4 Compatibility

Add the following to your `svelte.config.ts` file:

```ts
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";

export default {
  preprocess: [vitePreprocess({})],
  compilerOptions: {
    compatibility: {
      componentApi: 4
    }
  }
};
```

Given we had `return new SelfConstructor(transformedOptions);` Svelte tries to mount a component in template usage, it expects the underlying component to handle the mounting internally, but we're trying to pass through options that are not valid.

The problem is that when Svelte renders `<Numbers let:item>` in the template, it's calling the component constructor, but our factory is trying to instantiate the underlying Svelte component with potentially invalid options.

The key point here is that in Svelte 5 with Svelte 4 compatibility mode, we should not try to manually instantiate the component in template usage. Instead, we need to return a component that Svelte can mount naturally.
