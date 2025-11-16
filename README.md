# Smart Reminder App

A modern, professional reminder and countdown timer web app built with HTML, CSS, and JavaScript.

## ✨ **Professional Features**

- **Clean Design**: Minimalist interface with professional color scheme
- **Subtle Animations**: Smooth transitions without distraction
- **Glassmorphism Cards**: Elegant frosted glass effect for content containers
- **Responsive Layout**: Optimized for desktop, tablet, and mobile devices
- **Statistics Dashboard**: Real-time overview of reminder status
- **Progress Visualization**: Visual progress bars for countdown timers
- **Dark/Light Mode**: Professional theme switching
- **Form Validation**: Clear error handling and user feedback

## Features

- Add, edit, delete, and mark reminders as completed
- Live countdown timer with progress visualization
- Priority levels with professional color coding (High: Red, Medium: Orange, Low: Green)
- Search and filter reminders with clean interface
- Browser notifications when reminders expire
- **Built-in alert sounds** when reminders complete (generated using Web Audio API)
- **Visual alert flash** animation on reminder cards when they expire
- Dark/Light theme toggle with smooth transitions
- Data persistence with localStorage
- Statistics dashboard
- Particle effects for completed reminders
- Responsive design for mobile and desktop
- Form validation with clear error messages
- Empty state messages

## File Structure

```
smart-reminder-app/
├── index.html      # Main HTML file
├── styles.css      # CSS styles with glassmorphism and animations
├── script.js       # JavaScript logic with built-in sound generation
└── README.md       # This file
```

## Setup

1. Clone or download the files to a folder.
2. Open `index.html` in a web browser.
3. **No additional files needed!** The app generates alert sounds automatically using the Web Audio API.

## Usage

- **Add Reminder**: Fill out the form with title, date, time, priority, and optional notes.
- **Edit Reminder**: Click the "Edit" button on a reminder card to modify it.
- **Delete Reminder**: Click "Delete" to remove a reminder with animation.
- **Complete Reminder**: Click "Complete" to mark as done.
- **Search**: Use the search bar to find reminders by title.
- **Filter**: Use the dropdown to filter by status or priority.
- **Theme Toggle**: Click the moon/sun icon to switch between dark and light modes.

## Browser Compatibility

- Modern browsers with ES6+ support
- Notification API support for browser notifications
- Audio API support for sound alerts

## Technical Details

- Uses vanilla JavaScript with modern ES6+ features
- Implements OOP with a Reminder class
- Utilizes localStorage for data persistence
- Responsive design with CSS Grid and Flexbox
- Professional glassmorphism design
- **Web Audio API** for built-in sound generation
- Progress bar calculations with real-time updates
- Clean animations and transitions
- Form validation with user feedback
- Statistics calculations and real-time updates