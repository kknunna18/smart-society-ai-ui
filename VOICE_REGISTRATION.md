# Voice-enabled Smart Society Assistant

The assistant chat supports browser speech recognition and typed messages in the same conversation.

## Voice input
- Use a secure context (HTTPS or localhost) and allow microphone access.
- The current browser speech recognition adapter uses `en-IN`. If the browser does not expose `SpeechRecognition` or `webkitSpeechRecognition`, typed chat remains available.
- Voice is transcribed in the browser; the transcript is visible in the chat composer and is sent only when the user presses Send.
- Review names, email addresses, apartment numbers and phone digits before submitting. Browser speech recognition availability and language support vary by browser.

## Resident registration
Start with “I want to register a new resident”. The assistant asks for missing details, validates the active-society apartment and user account, then asks for explicit confirmation. Registration is restricted to society management users. The backend currently requires an existing application account email.
