# AI-Powered Career Assistant Platform - Design Guidelines

## Design Approach: Reference-Based (Professional SaaS)

**Primary Inspiration:** Linear's clean modernism + LinkedIn's professional trust + Notion's content organization + Grammarly's AI assistant warmth

**Core Philosophy:** Create a professional yet approachable platform that inspires confidence in users' career journeys while maintaining clarity in complex workflows.

---

## Color System

### Light Mode
- **Primary:** 220 90% 56% (Professional blue - trust and expertise)
- **Primary Hover:** 220 90% 48%
- **Secondary:** 142 76% 45% (Success green - growth and achievement)
- **Background:** 0 0% 100% (Pure white)
- **Surface:** 220 13% 97% (Subtle cool gray)
- **Border:** 220 13% 91%
- **Text Primary:** 222 47% 11% (Near black)
- **Text Secondary:** 215 16% 47% (Muted gray)

### Dark Mode
- **Primary:** 220 90% 56%
- **Primary Hover:** 220 90% 64%
- **Secondary:** 142 70% 50%
- **Background:** 222 47% 11%
- **Surface:** 217 33% 17%
- **Border:** 217 33% 24%
- **Text Primary:** 210 40% 98%
- **Text Secondary:** 215 20% 65%

### Semantic Colors
- **Success:** 142 76% 45%
- **Warning:** 38 92% 50%
- **Error:** 0 84% 60%
- **Info:** 199 89% 48%

---

## Typography

**Font Stack:** 
- Primary: 'Inter' (Google Fonts) - all UI elements
- Monospace: 'JetBrains Mono' - code/technical content

**Scale:**
- Headings: font-semibold to font-bold
- Body: font-normal to font-medium
- Captions: font-normal

**Hierarchy:**
- Hero: text-5xl to text-6xl, font-bold
- Section Headings: text-3xl to text-4xl, font-semibold
- Card Titles: text-xl, font-semibold
- Body Text: text-base, font-normal
- Small Text: text-sm, font-normal

---

## Layout System

**Spacing Primitives:** Use Tailwind units of 4, 6, 8, 12, 16, 24 consistently
- Component padding: p-6 to p-8
- Section spacing: py-16 to py-24
- Card gaps: gap-6 to gap-8
- Grid gaps: gap-4 to gap-6

**Container Strategy:**
- Max width: max-w-7xl
- Page padding: px-4 md:px-6 lg:px-8
- Content sections: max-w-6xl mx-auto

**Grid Patterns:**
- Dashboard cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Feature showcases: grid-cols-1 lg:grid-cols-2
- Stats/metrics: grid-cols-2 lg:grid-cols-4

---

## Component Library

### Navigation
- **Top Nav:** Fixed header with logo, main navigation, user profile dropdown
- **Sidebar (Dashboard):** Collapsible with icons and labels, active state with primary color accent
- **Breadcrumbs:** Subtle navigation trail for deep pages

### Cards & Containers
- **Base Card:** Rounded-lg with subtle shadow, border on light mode, elevated surface on dark
- **Interactive Cards:** Hover lift effect (translate-y-[-2px]), transition-all duration-200
- **Status Cards:** Color-coded left border (4px) indicating application status

### Forms & Inputs
- **Input Fields:** Rounded-md, border with focus ring in primary color, consistent padding (px-4 py-2.5)
- **Textarea:** Larger for resume/cover letter content (min-h-32)
- **Select Dropdowns:** Custom styled with chevron icon
- **File Upload:** Drag-drop zone with dashed border and upload icon

### Buttons
- **Primary:** Solid primary color, white text, rounded-md, px-6 py-2.5
- **Secondary:** Outline with primary border, primary text
- **Ghost:** Transparent with hover background
- **Icon Buttons:** Square (40px), rounded-md with hover background

### Data Display
- **Tables:** Clean rows with hover state, sortable headers, pagination
- **Timeline:** Vertical line with milestone dots, status indicators
- **Progress Bars:** Rounded-full, smooth gradient fill, percentage display
- **Charts:** Use Chart.js with brand colors, clean grid lines

### AI Assistant Components
- **Chat Interface:** Message bubbles with avatar, AI responses in surface color
- **Suggestion Cards:** Actionable AI recommendations with accept/dismiss actions
- **Analysis Panels:** Score display with visual indicators, improvement suggestions

### Modals & Overlays
- **Modal:** Centered overlay with backdrop blur, max-w-2xl, smooth enter/exit animations
- **Dropdown:** Shadow-lg, rounded-md, slide-down animation
- **Toast Notifications:** Bottom-right positioning, auto-dismiss, color-coded by type

---

## Page-Specific Layouts

### Landing Page (Marketing)
- **Hero Section:** Full-width with gradient background (primary to secondary subtle), large heading, CTA buttons, hero illustration/mockup image
- **Features Grid:** 3-column showcase with icons and descriptions
- **How It Works:** Numbered steps with connecting lines
- **Testimonials:** 2-column cards with user photos and quotes
- **CTA Section:** Contrasting background, centered content, prominent sign-up form

### Dashboard (Application)
- **Top Stats Bar:** 4-metric cards showing active applications, interviews scheduled, pending actions
- **Main Content:** 2-column layout - application list (left) and quick actions (right)
- **Recent Activity:** Timeline view of latest updates
- **AI Insights Panel:** Floating widget with daily recommendations

### Resume Builder
- **Split View:** Live preview (60%) and editing panel (40%)
- **Template Selector:** Card grid with preview thumbnails
- **Section Organizer:** Drag-drop reordering with visual handles
- **Export Options:** Dropdown menu with PDF/DOCX formats

### Interview Prep
- **Question Cards:** Flip animation revealing sample answers
- **Practice Mode:** Full-screen with timer, recording controls
- **Feedback View:** Split panel showing transcript and AI analysis with scores

---

## Visual Elements

### Icons
Use Lucide React (CDN) for consistent, modern iconography throughout

### Illustrations
- Hero sections: Professional career-themed illustrations (Undraw style)
- Empty states: Friendly illustrations encouraging action
- Success states: Celebratory graphics for milestones

### Imagery Requirements

**Hero Section:** 
- Large hero image showing diverse professionals in modern workspace (1920x1080)
- Alternative: Abstract geometric patterns with gradient overlay
- Placement: Right side on desktop, full-width background on mobile

**Feature Sections:**
- Resume optimization: Screenshot mockup of resume analysis interface
- Application tracking: Dashboard preview showing application cards
- Interview prep: Split-screen of video practice interface

**Testimonial Section:**
- User profile photos (circular, 80x80px)
- Company logos of where users got hired (grayscale, hover color)

**Dashboard:**
- User avatar in top-right (40x40px, rounded-full)
- Empty state illustrations when no applications exist

---

## Interactions & Animations

**Micro-interactions (Minimal Use):**
- Button hover: Subtle scale (scale-105) and brightness shift
- Card hover: Lift effect (shadow-md to shadow-lg transition)
- Loading states: Skeleton screens matching content layout
- Success actions: Subtle check animation, green flash

**Page Transitions:**
- Smooth fade between routes (duration-200)
- Slide-in for modals and side panels

---

## Accessibility Standards

- WCAG 2.1 AA compliant contrast ratios
- Focus indicators on all interactive elements (ring-2 ring-primary)
- Keyboard navigation for all workflows
- Screen reader labels for icon-only buttons
- Dark mode maintains readability with adjusted contrast
- Form inputs properly labeled with error states clearly indicated

---

## Design Principles

1. **Progressive Disclosure:** Show complexity only when needed, start simple
2. **Contextual Help:** AI suggestions appear inline, not intrusive
3. **Visual Hierarchy:** Clear importance through size, weight, and color
4. **Consistent Patterns:** Reuse components, maintain predictability
5. **Performance:** Skeleton screens during loads, optimistic UI updates
6. **Trust Signals:** Professional polish, secure indicators, privacy messaging