# Voice assistant UX

The voice page exposes the current session state to the administrator: Ready, Listening, Working and Speaking. A live animated waveform differentiates an active session and assistant playback. The transcript remains visible and the state is also announced through an aria-live status region.

The starting-language selector supports English, Telugu, Hindi, Tamil and Kannada, plus auto-detect. A selected language cannot be changed during an active session; end the current session before starting a new one in another language.

Microphone tracks, peer connection and data channel are closed when the user ends the conversation or leaves the page. The backend remains responsible for authorization and confirmation of every write operation.

## Confirmation UX contract

Future action cards must be populated from structured backend workflow results, not parsed from free-form assistant text. Both a spoken "confirm" and a visible Confirm button must call the same authenticated backend confirmation endpoint and use the same persisted draft identifier. Cancel must call a backend cancellation operation where available.
