# AI Emotion Detector Assistant - Design Guidelines

## Design Approach
**Foundation**: Material Design principles adapted for a supportive, accessible emotion detection tool. Drawing inspiration from modern health-tech interfaces like Headspace and Calm for the warm, non-clinical aesthetic.

## Layout Architecture

### Core Structure
- **Single-page dashboard layout** with persistent header containing app branding and mode selector
- **4-column grid system** for desktop (lg: grid-cols-4), collapsing to single column on mobile
- **Card-based sections** with elevated surfaces for each detection mode
- **Fixed aspect ratio containers** for webcam (16:9) and avatar video (1:1) previews

### Spacing System
**Tailwind units**: 4, 6, 8, 12, 16 for consistent rhythm
- Section padding: p-8 (desktop), p-4 (mobile)
- Card gaps: gap-6
- Internal card padding: p-6
- Button spacing: space-x-4, space-y-3

## Typography Hierarchy

**Font Stack**: Inter (primary), JetBrains Mono (code/timestamps)
- **H1 (App Title)**: text-4xl, font-bold, tracking-tight
- **H2 (Section Headers)**: text-2xl, font-semibold
- **H3 (Card Titles)**: text-xl, font-medium
- **Body (Explanations)**: text-base, leading-relaxed
- **Quote Text**: text-lg, font-medium, italic
- **Labels**: text-sm, font-medium, uppercase, tracking-wide
- **Timestamps**: text-xs, font-mono

## Component Library

### Header
- **Height**: h-16
- **Content**: App logo/icon (left), title (center-left), settings icon (right)
- **Border**: Bottom border separator

### Detection Mode Cards (4 Primary Cards)
Each card contains:
- **Icon header**: 48px icon from Heroicons (VideoCameraIcon, PhotoIcon, ChatBubbleLeftIcon, MicrophoneIcon)
- **Title + description**: 2-line max description
- **Action area**: CTA button or input field
- **Status indicator**: Subtle badge showing "Ready", "Detecting", or "Processing"

**Card Layout**:
```
- Webcam Card: Live video preview (aspect-video), Start/Stop detection button below
- Upload Card: Drag-drop zone (border-dashed, min-h-48), file input trigger
- Text Input Card: Textarea (min-h-32, resize-none), Analyze button
- Speech Card: Waveform visualization placeholder, Record/Stop buttons
```

### Results Display Panel
**Full-width section below input cards**:
- **Emotion Badge**: Large circular indicator with emotion icon (96px)
- **Emotion Name**: text-3xl, font-bold, centered
- **Explanation**: Paragraph with max-w-2xl, centered
- **Quote Display**: Blockquote styling with large quotation marks, text-center
- **Media Controls**: 
  - Audio player: Custom controls with play/pause, progress bar, timestamp
  - Avatar video: 400px square container, rounded corners, auto-play on generate

### Navigation/Mode Selector
**Horizontal tab navigation** (sticky or in header):
- 4 tabs corresponding to detection modes
- Active state: underline indicator with animated slide transition
- Icons + labels on desktop, icons only on mobile

### Control Buttons
**Primary Actions**: 
- Rounded-full for webcam controls (Start/Stop)
- Rounded-lg for form submissions (Analyze, Upload)
- Icon-only buttons: rounded-full, p-3
- **Sizes**: Default button h-12, text-base; Large CTA h-14, text-lg

### Status & Feedback
- **Loading States**: Spinner icons with "Analyzing..." text
- **Success State**: Checkmark icon with fade-in animation
- **Error Messages**: Alert banner with warning icon, dismissible
- **Empty States**: Centered illustrations with helpful text for each mode

## Interaction Patterns

### Webcam Stream
- Real-time bounding box overlay on detected face (dashed border)
- Emotion label floating above face with confidence percentage
- Smooth fade transitions between emotion changes

### Upload Zone
- Hover state: Scale up slightly (scale-105)
- Drag-over state: Pulsing border animation
- Preview thumbnail after upload with remove (X) button

### Microphone Recording
- Recording indicator: Pulsing red dot
- Real-time waveform bars (5-7 bars) with animation
- Duration counter in mm:ss format

### Avatar Video
- Loading skeleton with shimmer effect while generating
- Poster frame before playback
- Replay button overlay on completion

## Accessibility Features
- **Focus indicators**: 2px outline with offset on all interactive elements
- **ARIA labels**: Comprehensive labels for all controls
- **Keyboard navigation**: Tab order follows visual hierarchy
- **Screen reader announcements**: Live region for emotion detection results
- **High contrast mode**: Text meets WCAG AA standards

## Icons
**Library**: Heroicons (outline style for navigation, solid for badges)
- Detection modes: VideoCameraIcon, PhotoIcon, ChatBubbleLeftIcon, MicrophoneIcon
- Emotions: Face icons (Happy: FaceSmileIcon, Sad: FaceFrownIcon, etc.)
- Controls: PlayIcon, StopIcon, ArrowUpTrayIcon, SpeakerWaveIcon
- Status: CheckCircleIcon, ExclamationTriangleIcon, ClockIcon

## Images
**No hero image required** - this is a functional tool, not a marketing page. Focus on live camera feeds and generated avatar videos as the primary visual content.

## Responsive Behavior
- **Desktop (lg)**: 4-column grid for input modes, side-by-side audio/video players
- **Tablet (md)**: 2-column grid, stacked players
- **Mobile (base)**: Single column stack, full-width cards, simplified controls

## Animation Guidelines
**Minimal, purposeful motion**:
- Card entrance: Stagger fade-up (50ms delay between cards)
- Emotion transitions: Cross-fade with 300ms duration
- Button states: Scale on press (scale-95), 150ms
- Avatar video appearance: Fade-in 500ms
- **No complex scroll animations or continuous movements**