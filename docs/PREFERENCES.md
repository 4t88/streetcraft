# Preferences and Personalization

## 1. Theme

Support:
- Light
- Dark
- System

Theme must apply consistently to menus, dialogs, tooltips, panels, map overlays, and charts. The map's road and vehicle palette may adapt while preserving semantic meaning.

Implemented in Phase 02 (D-45): the theme switcher in the top bar, with System as the default. The choice is saved in a versioned localStorage record (`streetcraft.preferences`, containing only the theme), applied before the first paint, and falls back to defaults if storage is unavailable or invalid. The remaining preferences, the settings screen, and reset to defaults arrive in Phase 11.

## 2. General preferences

- Language
- Theme
- Reduced motion
- UI scale or compact/comfortable density if justified
- Sound on/off and volume only if audio exists
- Number and unit formatting where relevant

## 3. Simulation preferences

- Default simulation speed
- Default traffic demand
- Default daily demand profile
- Vehicle mix
- Preferred intersection policy: priority control or fixed-time signals (D-09)

## 4. Persistence

- Persist preferences locally.
- Version the preference schema.
- Handle unavailable storage gracefully.
- Provide a reset-to-default action.
- Avoid storing unnecessary personal data.

## 5. UX requirements

- Changes should apply immediately where safe.
- Clearly distinguish project settings from global preferences.
- Do not expose settings that are not implemented.
- Settings should have useful defaults and concise descriptions.
