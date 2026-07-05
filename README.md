# Algo Union

An immersive engineering residency program for students and fresh graduates. This repository houses the pixel-perfect, highly responsive Laravel migration of the Algo Union web application.

---

## Key Features

### 1. Aesthetic Design System
- Replicated visual aesthetics, glassmorphism layouts, typography, animations, and transitions.
- Interactive glowing particle float blobs that overlap sections dynamically.
- Smooth transitions, float effects, and reveal keyframes.

### 2. Persistent Theme Modes (Light / Dark)
- Built-in theme toggle buttons in both desktop and mobile navigation layouts.
- Dynamic moon and sun icon indicators utilizing styles that match the active theme.
- Persistent session state using local storage to remember user preference.
- Inline theme script executing synchronously in the header to prevent any page flash on load.

### 3. Dynamic Application Wizard
- Multi-step onboarding form with clean timeline steps, progress bars, and navigation controls.
- **Dynamic Education Selector**: Allows candidates to dynamically choose their academic qualification (School, College, University, or Diploma). Only one active card is displayed at a time; changing the selection automatically swaps the form.
- **Drag-and-Drop Dropzones**: Fully functional upload components for CVs and profile pictures supporting both drag-over hover states and file drop capture events.
- **Custom Controls**:
  - **Custom Dropdown Lists**: Replaced native browser drop menus with theme-aligned options lists.
  - **Custom Datepicker**: Custom calendar with month navigation and a year select range spanning 100 years.
  - **Custom Year Selects**: Dynamic selectors for Graduation/Completion year fields inside the qualification cards.

### 4. Region-Specific & Strict Validations
- **Pakistan Phone Restriction**: Accepts only valid Pakistani mobile or landline numbers (local or country code prefixes). Formats are cleaned and validated using strict regex checks.
- **Country Restriction**: Restricts country input to Pakistan only.
- **City Check**: Limits input to valid alphabetic characters.
- **CNIC format validation**: Validates optional CNIC numbers to match Pakistani standards.
- **Server Validation & Focus Mapping**: Combines real-time client-side guards with a secure Laravel POST validator. If validation fails, errors are mapped back to their respective wizard input fields and automatically scroll the user to the first field requiring correction.
