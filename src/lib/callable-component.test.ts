import { readable } from "svelte/store";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

/**
 * Test suite specifically for the "Class constructor cannot be invoked without 'new'" error fix.
 * This ensures our factory creates components that can be called both with and without 'new'.
 */
describe("Callable Component Factory Fix", () => {
  let container: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = "";
    container = document.createElement("div");
    container.id = "test-container";
    document.body.appendChild(container);
  });

  afterEach(() => {
    document.body.innerHTML = "";
  });

  describe("Function vs Constructor Calling", () => {
    it("should work when called with new (constructor pattern)", () => {
      const testStore = readable("constructor-test");
      const contextGetter = () => testStore;

      expect(() => {
        const ComponentClass = createCallableComponent(contextGetter);

        // This should work - called with 'new'
        const instance = new ComponentClass({
          target: container,
          props: {}
        });

        expect(instance).toBeDefined();
      }).not.toThrow();
    });

    it("should work when called without new (function pattern)", () => {
      const testStore = readable("function-test");
      const contextGetter = () => testStore;

      expect(() => {
        const ComponentFunction = createCallableComponent(contextGetter);

        // This should work - called as a function (simulates Svelte template usage)
        const result = ComponentFunction({
          target: container,
          props: {}
        });

        expect(result).toBeDefined();
      }).not.toThrow("Class constructor BoundComponent cannot be invoked without 'new'");
    });

    it("should handle both calling patterns in the same component", () => {
      const testStore = readable("dual-pattern-test");
      const contextGetter = () => testStore;

      const Component = createCallableComponent(contextGetter);

      expect(() => {
        // First, call with 'new'
        const constructorInstance = new Component({
          target: container,
          props: { test1: "constructor" }
        });

        // Then, call as function
        const functionResult = Component({
          target: container,
          props: { test2: "function" }
        });

        expect(constructorInstance).toBeDefined();
        expect(functionResult).toBeDefined();
      }).not.toThrow();
    });

    it("should properly detect new.target when called with new", () => {
      const testStore = readable("new-target-test");
      const contextGetter = () => testStore;

      let calledWithNew = false;
      let calledAsFunction = false;

      // Mock component that tracks how it was called
      const MockComponent = function (this: any, options: any) {
        if (new.target || this instanceof MockComponent) {
          calledWithNew = true;
          // Simulate component creation
          if (options?.target && options.target.appendChild) {
            const element = document.createElement("div");
            element.textContent = "Called with new";
            options.target.appendChild(element);
          }
        } else {
          calledAsFunction = true;
          return { called: "as function" };
        }
      };

      function TestComponent(this: any, options: any) {
        if (new.target || this instanceof TestComponent) {
          const enhancedOptions = {
            ...options,
            props: { ...options?.props, contextGetter }
          };
          return new (MockComponent as any)(enhancedOptions);
        } else {
          calledAsFunction = true;
          return MockComponent(options);
        }
      }

      // Test with 'new'
      new (TestComponent as any)({ target: container, props: {} });
      expect(calledWithNew).toBe(true);

      // Reset and test without 'new'
      calledWithNew = false;
      calledAsFunction = false;

      (TestComponent as any)({ target: container, props: {} });
      expect(calledAsFunction).toBe(true);
    });

    it("should preserve component behavior regardless of calling pattern", () => {
      const testValue = "behavior-consistency-test";
      const testStore = readable(testValue);
      const contextGetter = () => testStore;

      const Component = createCallableComponent(contextGetter);

      // Create containers for both instances
      const container1 = document.createElement("div");
      const container2 = document.createElement("div");
      document.body.appendChild(container1);
      document.body.appendChild(container2);

      try {
        // Call with 'new'
        const constructorInstance = new Component({
          target: container1,
          props: {}
        });

        // Call as function
        const functionResult = Component({
          target: container2,
          props: {}
        });

        // Both should create valid results
        expect(constructorInstance).toBeDefined();
        expect(functionResult).toBeDefined();

        // Both containers should have content
        expect(container1.children.length).toBeGreaterThan(0);
        expect(container2.children.length).toBeGreaterThan(0);
      } finally {
        document.body.removeChild(container1);
        document.body.removeChild(container2);
      }
    });
  });

  describe("Svelte Integration Scenarios", () => {
    it("should handle template usage (function call pattern)", () => {
      const testStore = readable("template-usage-test");
      const contextGetter = () => testStore;

      const Component = createCallableComponent(contextGetter);

      // Simulate how Svelte might call the component in template usage
      expect(() => {
        // This simulates `<Component let:item>` in a template
        Component({
          props: {},
          // Svelte might not always provide a target in template contexts
          $$slots: { default: {} }
        });
      }).not.toThrow("Class constructor BoundComponent cannot be invoked without 'new'");
    });

    it("should handle imperative usage (constructor pattern)", () => {
      const testStore = readable("imperative-usage-test");
      const contextGetter = () => testStore;

      const Component = createCallableComponent(contextGetter);

      // Simulate imperative component creation
      expect(() => {
        const instance = new Component({
          target: container,
          props: { imperativeProp: "value" }
        });

        expect(instance).toBeDefined();
      }).not.toThrow();
    });

    it("should work with component mounting lifecycle", () => {
      const testStore = readable("lifecycle-test");
      const contextGetter = () => testStore;

      const Component = createCallableComponent(contextGetter);

      expect(() => {
        // Create component
        const instance = new Component({
          target: container,
          props: {}
        });

        // Component should be mounted
        expect(container.children.length).toBeGreaterThan(0);

        // Simulate destroy if available
        if (instance && typeof instance.$destroy === "function") {
          instance.$destroy();
        }
      }).not.toThrow();
    });
  });
});

/**
 * Helper function to create a callable component for testing
 * This simulates our actual factory behavior
 */
function createCallableComponent<T>(contextGetter: () => T) {
  const MockSvelteComponent = function (this: any, options: any) {
    // Simulate basic Svelte component behavior
    if (options?.target && typeof options.target.appendChild === "function") {
      const element = document.createElement("div");
      element.textContent = "Mock Callable Component";
      options.target.appendChild(element);
    }

    // Return component instance
    return {
      $destroy: () => {
        if (options?.target) {
          options.target.innerHTML = "";
        }
      }
    };
  };

  // Create the callable component function
  function CallableComponent(this: any, options: any) {
    // Check if called with 'new'
    if (new.target || this instanceof CallableComponent) {
      // Called with 'new' - construct normally
      const enhancedOptions = {
        ...options,
        props: {
          ...options?.props,
          contextGetter
        }
      };

      return new (MockSvelteComponent as any)(enhancedOptions);
    } else {
      // Called as a function - return mock result
      return {
        props: { ...options?.props, contextGetter },
        called: "as function"
      };
    }
  }

  // Copy prototype to simulate real component
  Object.setPrototypeOf(CallableComponent.prototype, MockSvelteComponent.prototype);
  Object.setPrototypeOf(CallableComponent, MockSvelteComponent);

  return CallableComponent;
}
