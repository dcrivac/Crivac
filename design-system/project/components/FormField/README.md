A labelled text field with its error message.

Provide `label`, and any input props such as `type`, `placeholder`, `disabled` or a `react-hook-form` registration. `multiline` gives a text area. Pass `error` as a full sentence to show it.

- Labels are Title Case: "First Name".
- Errors say what to do: "Subject must be at least 5 characters".
- Placeholders are examples, never the only instruction. They are `color-gray-400`, 7.1:1 on a field.
- Stack fields with `space-6`; put short pairs side by side with `space-4`.
- The border is `white-a40`, 3.8:1. With focus it turns `color-emerald-500` and gains `focus-ring`.
