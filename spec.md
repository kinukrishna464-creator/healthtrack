# HealthTrack

## Current State
New project -- no existing implementation.

## Requested Changes (Diff)

### Add
- Mood/mental health logging (daily mood with rating)
- Workout tracking (log workout sessions with duration)
- Daily water intake tracking (glasses counter, goal of 8)
- Journal entries (create and view daily entries)
- Dashboard with progress rings for each health metric
- Daily goals sidebar card with horizontal progress bars
- Activity tracking card with bar chart and step/distance stats
- Mental health card with weekly mood chart
- Water tracker card with bottle illustration and add glass button
- Journal card with recent entries list

### Modify
- N/A

### Remove
- N/A

## Implementation Plan
1. Backend: actors for storing workout logs, mood logs, water intake, journal entries with CRUD operations
2. Frontend: dashboard layout with top nav, greeting section, 2-column row (Daily Progress + Daily Goals), 4-column row (Activity, Mental Health, Water, Journal)
3. Progress rings, bar charts, and data visualizations using inline SVG or canvas
4. Forms/modals for logging each health metric
