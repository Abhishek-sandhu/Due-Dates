// DOM elements
const themeToggle = document.getElementById('theme-toggle');
const reminderForm = document.getElementById('reminder-form');
const formErrors = document.getElementById('form-errors');
const searchInput = document.getElementById('search');
const filterSelect = document.getElementById('filter');
const remindersContainer = document.getElementById('reminders');

// Global variables
let reminders = [];
let editingId = null;
let countdownIntervals = {};

// Play alert sound using Web Audio API
function playAlertSound() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();

        // Resume context if suspended (required by some browsers)
        if (audioContext.state === 'suspended') {
            audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        // Create a pleasant, musical alert sound (ascending notes)
        oscillator.type = 'sine'; // Softer, more pleasant sound
        oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
        oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.15); // E5
        oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.3); // G5

        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.6);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.6);
    } catch (e) {
        // Fallback: try to play external audio file if available
        try {
            const audio = new Audio('alert.mp3');
            audio.play().catch(() => {
                console.log('Audio playback failed');
            });
        } catch (fallbackError) {
            console.log('Audio not available');
        }
    }
}

// Reminder class
class Reminder {
    constructor(id, title, datetime, priority, notes, completed = false) {
        this.id = id;
        this.title = title;
        this.datetime = datetime;
        this.priority = priority;
        this.notes = notes;
        this.completed = completed;
        this.intervalId = null;
    }

    // Calculate remaining time
    getRemainingTime() {
        const now = new Date().getTime();
        const target = new Date(this.datetime).getTime();
        const diff = target - now;

        if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        return { days, hours, minutes, seconds, expired: false };
    }

    // Start countdown
    startCountdown(callback) {
        this.intervalId = setInterval(() => {
            const remaining = this.getRemainingTime();
            callback(this.id, remaining);

            if (remaining.expired) {
                this.stopCountdown();
                this.onExpire();
            }
        }, 1000);
        countdownIntervals[this.id] = this.intervalId;
    }

    // Stop countdown
    stopCountdown() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            delete countdownIntervals[this.id];
        }
    }

    // On expiration
    onExpire() {
        // Show notification
        if (Notification.permission === 'granted') {
            new Notification(`Reminder: ${this.title}`, {
                body: 'Time is up!',
                icon: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTI0IDI0SDhWMTAuNjY3TDIyIDYuNjY3VjI0WiIgc3Ryb2tlPSIjZmY5ODAwIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgo8cGF0aCBkPSJNMjQgMTBWMjQiIHN0cm9rZT0iI2ZmOTgwMCIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4KPHBhdGggZD0iTTggMTBWMjQiIHN0cm9rZT0iI2ZmY5ODAwIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgo8L3N2Zz4K'
            });
        }

        // Play alert sound
        playAlertSound();

        // Add visual alert animation to the card
        const card = document.querySelector(`[data-id="${this.id}"]`);
        if (card) {
            card.classList.add('alert-flash');
            setTimeout(() => card.classList.remove('alert-flash'), 2000);
        }

        // Mark as completed
        this.completed = true;
        saveReminders();
        renderReminders();
    }
}

// Load reminders from localStorage
function loadReminders() {
    const stored = localStorage.getItem('reminders');
    if (stored) {
        const parsed = JSON.parse(stored);
        reminders = parsed.map(r => new Reminder(r.id, r.title, r.datetime, r.priority, r.notes, r.completed));
    }
}

// Save reminders to localStorage
function saveReminders() {
    localStorage.setItem('reminders', JSON.stringify(reminders.map(r => ({
        id: r.id,
        title: r.title,
        datetime: r.datetime,
        priority: r.priority,
        notes: r.notes,
        completed: r.completed
    }))));
}

// Generate unique ID
function generateId() {
    return Date.now() + Math.random().toString(36).substr(2, 9);
}

// Validate form
function validateForm(title, date, time) {
    const errors = [];
    const now = new Date();
    const selected = new Date(`${date}T${time}`);

    if (!title.trim()) errors.push('Title is required');
    if (!date) errors.push('Date is required');
    if (!time) errors.push('Time is required');
    if (selected <= now) errors.push('Date and time cannot be in the past');

    return errors;
}

// Add reminder
function addReminder(title, date, time, priority, notes) {
    const datetime = `${date} ${time}`;
    const id = generateId();
    const reminder = new Reminder(id, title, datetime, priority, notes);
    reminders.push(reminder);
    saveReminders();
    renderReminders();
}

// Edit reminder
function editReminder(id, title, date, time, priority, notes) {
    const reminder = reminders.find(r => r.id === id);
    if (reminder) {
        reminder.stopCountdown();
        reminder.title = title;
        reminder.datetime = `${date} ${time}`;
        reminder.priority = priority;
        reminder.notes = notes;
        saveReminders();
        renderReminders();
    }
}

// Delete reminder
function deleteReminder(id) {
    const reminder = reminders.find(r => r.id === id);
    if (reminder) {
        reminder.stopCountdown();
    }
    reminders = reminders.filter(r => r.id !== id);
    saveReminders();
    renderReminders();
}

// Complete reminder
function completeReminder(id) {
    const reminder = reminders.find(r => r.id === id);
    if (reminder) {
        reminder.stopCountdown();
        reminder.completed = true;
        saveReminders();
        renderReminders();
    }
}

// Render reminders
function renderReminders() {
    const searchTerm = searchInput.value.toLowerCase();
    const filter = filterSelect.value;

    let filtered = reminders.filter(r => {
        const matchesSearch = r.title.toLowerCase().includes(searchTerm);
        const matchesFilter = filter === 'all' ||
            (filter === 'completed' && r.completed) ||
            (filter === 'pending' && !r.completed) ||
            (filter === 'high' && r.priority === 'high') ||
            (filter === 'today' && isToday(r.datetime));

        return matchesSearch && matchesFilter;
    });

    // Sort by datetime
    filtered.sort((a, b) => new Date(a.datetime) - new Date(b.datetime));

    remindersContainer.innerHTML = '';

    filtered.forEach((reminder, index) => {
        const card = createReminderCard(reminder);
        card.style.animationDelay = `${index * 0.1}s`;
        remindersContainer.appendChild(card);

        if (!reminder.completed) {
            reminder.startCountdown(updateCountdown);
        }
    });

    // Show message if no reminders
    if (filtered.length === 0) {
        const emptyMessage = document.createElement('div');
        emptyMessage.className = 'empty-message glass';
        emptyMessage.innerHTML = `
            <div style="font-size: 3rem; margin-bottom: 10px;">📅</div>
            <div style="font-size: 1.5rem; font-weight: 600; margin-bottom: 10px;">No reminders found</div>
            <div style="opacity: 0.8;">${searchTerm || filter !== 'all' ? 'Try adjusting your search or filter' : 'Add your first reminder above!'}</div>
        `;
        remindersContainer.appendChild(emptyMessage);
    }

    updateStats();
}

// Check if datetime is today
function isToday(datetime) {
    const today = new Date().toDateString();
    const reminderDate = new Date(datetime).toDateString();
    return today === reminderDate;
}

// Create reminder card
function createReminderCard(reminder) {
    const card = document.createElement('div');
    card.className = `reminder-card glass ${reminder.completed ? 'completed' : ''}`;
    card.dataset.id = reminder.id;

    const totalTime = getTotalTime(reminder.datetime);
    const remaining = reminder.getRemainingTime();
    const progress = totalTime > 0 ? ((totalTime - (remaining.days * 24 * 3600 + remaining.hours * 3600 + remaining.minutes * 60 + remaining.seconds)) / totalTime) * 100 : 0;

    const priorityClass = `priority-${reminder.priority}`;

    card.innerHTML = `
        <div class="reminder-title">${reminder.title}</div>
        <div class="priority-badge ${priorityClass}">${reminder.priority.toUpperCase()}</div>
        ${reminder.completed ? '<div class="completed-badge">COMPLETED ✓</div>' : ''}
        <div class="datetime">${new Date(reminder.datetime).toLocaleString()}</div>
        <div class="progress-bar">
            <div class="progress-fill" style="width: ${Math.max(0, Math.min(100, progress))}%"></div>
        </div>
        <div class="countdown" id="countdown-${reminder.id}">
            ${reminder.completed ? 'Completed' : 'Loading...'}
        </div>
        ${reminder.notes ? `<div class="notes">${reminder.notes}</div>` : ''}
        <div class="card-buttons">
            ${!reminder.completed ? '<button class="edit-btn">✏️ Edit</button>' : ''}
            <button class="delete-btn">🗑️ Delete</button>
            ${!reminder.completed ? '<button class="complete-btn">✅ Complete</button>' : ''}
        </div>
        <div class="particles" id="particles-${reminder.id}"></div>
    `;

    // Event listeners
    const editBtn = card.querySelector('.edit-btn');
    const deleteBtn = card.querySelector('.delete-btn');
    const completeBtn = card.querySelector('.complete-btn');
    const priorityBadge = card.querySelector('.priority-badge');

    if (editBtn) {
        editBtn.addEventListener('click', () => startEdit(reminder.id));
    }

    deleteBtn.addEventListener('click', () => {
        card.classList.add('fade-out');
        setTimeout(() => deleteReminder(reminder.id), 500);
    });

    if (completeBtn) {
        completeBtn.addEventListener('click', () => {
            createParticles(card);
            setTimeout(() => completeReminder(reminder.id), 1000);
        });
    }

    if (priorityBadge) {
        priorityBadge.addEventListener('click', () => {
            priorityBadge.style.animation = 'none';
            setTimeout(() => priorityBadge.style.animation = 'badgePulse 2s ease-in-out infinite', 10);
        });
    }

    return card;
}

// Get total time for progress calculation
function getTotalTime(datetime) {
    const now = new Date().getTime();
    const target = new Date(datetime).getTime();
    return Math.max(0, (target - now) / 1000);
}

// Create particle effect
function createParticles(card) {
    const particlesContainer = card.querySelector('.particles');
    const particleCount = 20;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 0.5 + 's';
        particle.style.background = ['#27ae60', '#2ecc71', '#3498db', '#e74c3c', '#f39c12'][Math.floor(Math.random() * 5)];
        particlesContainer.appendChild(particle);

        setTimeout(() => particle.remove(), 2000);
    }
}

// Update stats
function updateStats() {
    const total = reminders.length;
    const completed = reminders.filter(r => r.completed).length;
    const pending = total - completed;
    const highPriority = reminders.filter(r => r.priority === 'high').length;

    document.getElementById('total-reminders').textContent = total;
    document.getElementById('pending-reminders').textContent = pending;
    document.getElementById('completed-reminders').textContent = completed;
    document.getElementById('high-priority').textContent = highPriority;
}

// Start edit
function startEdit(id) {
    const reminder = reminders.find(r => r.id === id);
    if (!reminder) return;

    document.getElementById('title').value = reminder.title;
    const [date, time] = reminder.datetime.split(' ');
    document.getElementById('date').value = date;
    document.getElementById('time').value = time;
    document.getElementById('priority').value = reminder.priority;
    document.getElementById('notes').value = reminder.notes;

    editingId = id;
    reminderForm.querySelector('button').textContent = 'Update Reminder';
}

// Reset form
function resetForm() {
    reminderForm.reset();
    editingId = null;
    reminderForm.querySelector('button').textContent = 'Add Reminder';
    formErrors.textContent = '';
}

// Theme toggle
function toggleTheme() {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

// Load theme
function loadTheme() {
    const theme = localStorage.getItem('theme');
    if (theme === 'dark') {
        document.body.classList.add('dark');
        themeToggle.textContent = '☀️';
    }
}

// Request notification permission
function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}

// Event listeners
reminderForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = reminderForm.querySelector('button');
    const originalText = submitBtn.textContent;

    // Show loading state
    submitBtn.classList.add('loading');
    submitBtn.textContent = 'Adding...';
    submitBtn.disabled = true;

    const title = document.getElementById('title').value;
    const date = document.getElementById('date').value;
    const time = document.getElementById('time').value;
    const priority = document.getElementById('priority').value;
    const notes = document.getElementById('notes').value;

    const errors = validateForm(title, date, time);
    if (errors.length > 0) {
        formErrors.textContent = errors.join(', ');
        formErrors.classList.add('shake');
        setTimeout(() => formErrors.classList.remove('shake'), 500);

        // Reset button
        submitBtn.classList.remove('loading');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        return;
    }

    // Simulate processing time for better UX
    await new Promise(resolve => setTimeout(resolve, 800));

    if (editingId) {
        editReminder(editingId, title, date, time, priority, notes);
    } else {
        addReminder(title, date, time, priority, notes);
    }

    resetForm();

    // Reset button
    submitBtn.classList.remove('loading');
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
});

searchInput.addEventListener('input', renderReminders);
filterSelect.addEventListener('change', renderReminders);
themeToggle.addEventListener('click', toggleTheme);

// Initialize
loadTheme();
loadReminders();
renderReminders();
requestNotificationPermission();