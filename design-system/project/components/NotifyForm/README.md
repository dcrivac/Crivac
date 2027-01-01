One email field and a button, for people who want to hear when an app is ready.

Provide `appName`, and `onSend`, which gets the address and returns whether it was sent. The site sends through Web3Forms; nothing here sends by itself.

- Use it on the page of an app in development, under a `SectionHeading` that says "Hear When It's Ready". Hold it to 392px, centred.
- It is a `FormField`, a full-width `solid` button and a `FormStatus`, `space-4` apart.
- A wrong address shows its error under the field and moves the cursor there. Pressing twice sends once.
- When it fails, the address stays in the field.
- Once sent, the message stays until the address changes. Pressing again does nothing.
- Ask for nothing but the address.
