TanStack Form brings the same type-safe philosophy found across the TanStack ecosystem to form handling. It provides a headless, framework-agnostic approach to form state management with first-class TypeScript support, async validation, and fine-grained reactivity.

## Why Another Form Library?

The React form library landscape is crowded: React Hook Form, Formik, Final Form, and more. TanStack Form differentiates itself with:

- **Deep TypeScript integration**: Field names, values, and errors are all inferred from your form's type.
- **Headless design**: No UI opinions — you render your own inputs.
- **Async validation**: First-class support for server-side validation.
- **Fine-grained subscriptions**: Components only re-render when the specific fields they use change.
- **Framework-agnostic core**: Works with React, Vue, Solid, Angular, and Lit.

## Installation

```bash
npm install @tanstack/react-form
```

## Creating a Basic Form

```tsx
import { useForm } from "@tanstack/react-form";

function SignupForm() {
  const form = useForm({
    defaultValues: {
      username: "",
      email: "",
      password: "",
    },
    onSubmit: async ({ value }) => {
      await createAccount(value);
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <form.Field
        name="username"
        children={(field) => (
          <div>
            <label htmlFor={field.name}>Username</label>
            <input
              id={field.name}
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
            />
            {field.state.meta.errors.length > 0 && (
              <p className="error">{field.state.meta.errors.join(", ")}</p>
            )}
          </div>
        )}
      />

      <form.Field
        name="email"
        children={(field) => (
          <div>
            <label htmlFor={field.name}>Email</label>
            <input
              id={field.name}
              type="email"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
            />
          </div>
        )}
      />

      <form.Field
        name="password"
        children={(field) => (
          <div>
            <label htmlFor={field.name}>Password</label>
            <input
              id={field.name}
              type="password"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
            />
          </div>
        )}
      />

      <button type="submit" disabled={form.state.isSubmitting}>
        {form.state.isSubmitting ? "Creating Account..." : "Sign Up"}
      </button>
    </form>
  );
}
```

## Field Validation

Validation can run at different times: on change, on blur, or on submit.

```tsx
<form.Field
  name="username"
  validators={{
    onChange: ({ value }) => {
      if (value.length < 3) return "Username must be at least 3 characters";
      if (!/^[a-zA-Z0-9_]+$/.test(value))
        return "Only letters, numbers, and underscores";
      return undefined;
    },
    onBlur: ({ value }) => {
      if (value.length < 3) return "Username must be at least 3 characters";
      return undefined;
    },
  }}
  children={(field) => (
    <div>
      <input
        value={field.state.value}
        onChange={(e) => field.handleChange(e.target.value)}
        onBlur={field.handleBlur}
      />
      {field.state.meta.errors.map((error) => (
        <p key={error} className="error">
          {error}
        </p>
      ))}
    </div>
  )}
/>
```

## Async Validation

TanStack Form has built-in support for async validators — perfect for checking username availability or validating against a server:

```tsx
<form.Field
  name="username"
  validators={{
    onChangeAsync: async ({ value }) => {
      // Debounced by default
      const available = await checkUsernameAvailability(value);
      if (!available) return "Username is already taken";
      return undefined;
    },
    onChangeAsyncDebounceMs: 500,
  }}
  children={(field) => (
    <div>
      <input
        value={field.state.value}
        onChange={(e) => field.handleChange(e.target.value)}
      />
      {field.state.meta.isValidating && <span>Checking...</span>}
      {field.state.meta.errors.map((error) => (
        <p key={error} className="error">
          {error}
        </p>
      ))}
    </div>
  )}
/>
```

## Schema Validation with Zod

You can use Zod (or Valibot) for validation by installing the adapter:

```bash
npm install @tanstack/zod-form-adapter
```

```tsx
import { zodValidator } from '@tanstack/zod-form-adapter'
import { z } from 'zod'

const form = useForm({
  defaultValues: { email: '', password: '' },
  validatorAdapter: zodValidator(),
  onSubmit: async ({ value }) => { /* ... */ },
})

<form.Field
  name="email"
  validators={{
    onChange: z.string().email('Invalid email address'),
  }}
  children={(field) => (/* ... */)}
/>
```

## Nested Fields and Arrays

TanStack Form handles complex nested structures:

```tsx
const form = useForm({
  defaultValues: {
    name: '',
    addresses: [
      { street: '', city: '', zip: '' },
    ],
  },
  onSubmit: async ({ value }) => { /* ... */ },
})

// Accessing nested fields
<form.Field
  name="addresses[0].street"
  children={(field) => (
    <input
      value={field.state.value}
      onChange={(e) => field.handleChange(e.target.value)}
    />
  )}
/>
```

### Dynamic Array Fields

```tsx
<form.Field
  name="addresses"
  mode="array"
  children={(field) => (
    <div>
      {field.state.value.map((_, index) => (
        <div key={index}>
          <form.Field
            name={`addresses[${index}].street`}
            children={(subField) => (
              <input
                value={subField.state.value}
                onChange={(e) => subField.handleChange(e.target.value)}
              />
            )}
          />
          <button onClick={() => field.removeValue(index)}>Remove</button>
        </div>
      ))}
      <button
        onClick={() => field.pushValue({ street: "", city: "", zip: "" })}
      >
        Add Address
      </button>
    </div>
  )}
/>
```

## Form State

The form instance provides rich state information:

```tsx
const {
  isSubmitting, // Submission in progress
  isValid, // All fields pass validation
  isDirty, // Any field has been modified
  isTouched, // Any field has been focused
  canSubmit, // Form is valid and not currently submitting
  submissionAttempts, // Number of submit attempts
} = form.state;
```

## Comparison with Other Libraries

| Feature           | TanStack Form   | React Hook Form | Formik     |
| ----------------- | --------------- | --------------- | ---------- |
| TypeScript        | First-class     | Good            | Basic      |
| Async validation  | Built-in        | Plugin          | Manual     |
| Re-render control | Fine-grained    | Uncontrolled    | All fields |
| Bundle size       | ~12KB           | ~9KB            | ~13KB      |
| Framework support | Multi-framework | React only      | React only |

TanStack Form shines when you need deep type safety, async validation, or multi-framework support. For simpler forms where TypeScript inference matters less, React Hook Form remains an excellent choice.

> This post is AI generated and only serves as an example. Please consult the official docs.
