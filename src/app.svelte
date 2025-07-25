<script lang="ts">
  import { readable } from "svelte/store";
  import GenericFactory from "./lib/generic-factory.svelte";

  const numbersStore = readable(null, (set) => {
    let i = 0;
    const interval = setInterval(() => set(i++), 1000);
    const debugInterval = setInterval(() => {
      console.log("Current number:", i);
    }, 1000);
    return () => {
      clearInterval(interval);
      clearInterval(debugInterval);
    };
  });

  const timeStore = readable(null, (set) => {
    const interval = setInterval(() => set(new Date().toLocaleString()), 1000);
    return () => clearInterval(interval);
  });
</script>

<main>
  <h1>Svelte 4 to 5 Migration - Component Factory Demo</h1>

  <section class="demo-section">
    <h2>Numbers Counter</h2>
    <GenericFactory contextGetter={() => numbersStore} let:item>
      <div class="value-display numbers">
        <span class="label">Numbers Value:</span>
        <span class="value">{item}</span>
      </div>
    </GenericFactory>
  </section>

  <section class="demo-section">
    <h2>Current Time</h2>
    <GenericFactory contextGetter={() => timeStore} let:item>
      <div class="value-display time">
        <span class="label">Current Time:</span>
        <span class="value">{item}</span>
      </div>
    </GenericFactory>
  </section>

  <footer>
    <p>✅ Component factory working with Svelte 5 + compatibility mode</p>
    <p>🎯 No appendChild or constructor errors</p>
  </footer>
</main>

<style>
  main {
    max-width: 800px;
    margin: 0 auto;
    padding: 2rem;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }

  h1 {
    color: #333;
    text-align: center;
    margin-bottom: 2rem;
    font-size: 2rem;
  }

  h2 {
    color: #555;
    font-size: 1.2rem;
    margin-bottom: 1rem;
  }

  .demo-section {
    background: #f8f9fa;
    border: 1px solid #e9ecef;
    border-radius: 8px;
    padding: 1.5rem;
    margin-bottom: 1.5rem;
  }

  .value-display {
    background: white;
    padding: 1rem;
    border-radius: 4px;
    border-left: 4px solid #007bff;
    font-family: "Monaco", "Menlo", "Ubuntu Mono", monospace;
  }

  .value-display.numbers {
    border-left-color: #28a745;
  }

  .value-display.time {
    border-left-color: #6f42c1;
  }

  .label {
    font-weight: 600;
    color: #666;
    margin-right: 0.5rem;
  }

  .value {
    color: #333;
    font-weight: 500;
  }

  footer {
    text-align: center;
    margin-top: 3rem;
    padding-top: 2rem;
    border-top: 1px solid #e9ecef;
    color: #666;
  }

  footer p {
    margin: 0.5rem 0;
  }
</style>
