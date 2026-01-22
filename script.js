document.addEventListener('DOMContentLoaded', () => {
    const calendarWrapper = document.getElementById('calendar-wrapper');
    const eventsContainer = document.getElementById('events-container');
    const featuredSection = document.getElementById('featured-countdown');
    const featuredTitle = document.getElementById('featured-title');

    // Buttons
    const addEventBtn = document.getElementById('add-event-btn');
    const updateEventsBtn = document.getElementById('update-events-btn');

    // Modals
    const loginModal = document.getElementById('login-modal');
    const addEventModal = document.getElementById('add-event-modal');
    const manageModal = document.getElementById('manage-events-modal');

    // Close Buttons
    const closeLoginBtn = document.getElementById('close-login');
    const closeAddEventBtn = document.getElementById('close-add-event');
    const closeManageBtn = document.getElementById('close-manage');

    // Forms & Inputs
    const loginForm = document.getElementById('login-form');
    const addEventForm = document.getElementById('add-event-form');
    const loginError = document.getElementById('login-error');
    const loginPurpose = document.getElementById('login-purpose');

    // Search
    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('search-input');
    const categoryFilter = document.getElementById('category-filter');

    // State
    let allEvents = [];
    let intervalId;
    let isLoggedIn = false;

    // --- Initialization ---
    init();

    function init() {
        console.log("Initializing Campus Pulse...");
        fetchEvents();
        generateCalendar();
        setupEventListeners();
    }

    // --- Notification Helper ---
    function showNotification(message, type = 'info') {
        const container = document.getElementById('notification-container');
        const toast = document.createElement('div');
        toast.className = `notification-toast ${type}`;
        toast.textContent = message;

        container.appendChild(toast);

        // Remove after animation (4.5s total: 0.3s in + 4s wait + 0.5s out)
        setTimeout(() => {
            toast.remove();
        }, 4500);
    }

    // --- API Calls ---
    function fetchEvents() {
        fetch('api.php?action=fetch')
            .then(res => res.json())
            .then(data => {
                allEvents = data;
                renderEvents(allEvents);
                updateCalendarHighlights(allEvents);
                updateFeaturedCountdown(allEvents);
            })
            .catch(err => console.error('Error fetching events:', err));
    }

    function deleteEvent(id) {
        if (!confirm('Are you sure you want to delete this event?')) return;

        fetch(`api.php?action=delete&id=${id}`)
            .then(res => res.json())
            .then(data => {
                if (data.status === 'success') {
                    showNotification('Event Deleted', 'success');
                    fetchEvents();
                    openManageModal(); // Refresh list
                } else {
                    showNotification('Error: ' + data.message, 'error');
                }
            });
    }

    function handleSearch() {
        const query = searchInput.value.trim().toLowerCase();
        const category = categoryFilter.value;

        let filtered = allEvents.filter(event => {
            const matchesQuery = event.title.toLowerCase().includes(query);
            const matchesCategory = category ? event.category === category : true;
            return matchesQuery && matchesCategory;
        });

        renderEvents(filtered);
    }

    // --- UI Helpers ---
    function openLogin(purpose) {
        loginPurpose.value = purpose;
        loginModal.classList.remove('hidden');
    }

    function openManageModal() {
        manageModal.classList.remove('hidden');
        renderManageList();
    }

    function openAddModal() {
        addEventModal.classList.remove('hidden');
        document.getElementById('modal-title').innerText = "Add New Event";
        addEventForm.reset();
        document.getElementById('event-id').value = '';
    }

    function openEditModal(event) {
        addEventModal.classList.remove('hidden');
        manageModal.classList.add('hidden'); // Close manage list
        document.getElementById('modal-title').innerText = "Edit Event";

        // Fill form
        addEventForm.elements['title'].value = event.title;
        // Fix date format for datetime-local (YYYY-MM-DDTHH:MM)
        addEventForm.elements['start_date'].value = event.start_date.replace(' ', 'T');
        addEventForm.elements['end_date'].value = event.end_date.replace(' ', 'T');
        addEventForm.elements['category'].value = event.category;
        addEventForm.elements['description'].value = event.description;
        document.getElementById('event-id').value = event.id;
    }

    // --- Event Listeners ---
    function setupEventListeners() {
        // Main Buttons checking login
        addEventBtn.addEventListener('click', () => {
            if (isLoggedIn) openAddModal();
            else openLogin('add');
        });

        updateEventsBtn.addEventListener('click', () => {
            if (isLoggedIn) openManageModal();
            else openLogin('update');
        });

        // Close logic
        const closeModal = (modal) => modal.classList.add('hidden');
        closeLoginBtn.addEventListener('click', () => closeModal(loginModal));
        closeAddEventBtn.addEventListener('click', () => closeModal(addEventModal));
        closeManageBtn.addEventListener('click', () => closeModal(manageModal));

        window.addEventListener('click', (e) => {
            if (e.target === loginModal) closeModal(loginModal);
            if (e.target === addEventModal) closeModal(addEventModal);
            if (e.target === manageModal) closeModal(manageModal);
        });

        // Login Logic
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const u = document.getElementById('username').value;
            const p = document.getElementById('password').value;
            const purpose = loginPurpose.value;

            if (u === 'dakshinab' && p === 'dakshina123') {
                isLoggedIn = true;
                loginModal.classList.add('hidden');
                loginError.style.display = 'none';
                loginForm.reset();

                if (purpose === 'add') openAddModal();
                else if (purpose === 'update') openManageModal();

            } else {
                loginError.style.display = 'block';
            }
        });

        // Add/Update Submit Logic
        addEventForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(addEventForm);
            const id = document.getElementById('event-id').value;

            const action = id ? 'update' : 'add';

            fetch(`api.php?action=${action}`, {
                method: 'POST',
                body: formData
            })
                .then(res => res.json())
                .then(data => {
                    if (data.status === 'success') {
                        showNotification(id ? 'Event Updated!' : 'Event Added!', 'success');
                        addEventForm.reset();
                        addEventModal.classList.add('hidden');
                        fetchEvents();
                        if (id) openManageModal(); // Return to list if editing
                    } else {
                        showNotification('Error: ' + data.message, 'error');
                    }
                });
        });

        searchBtn.addEventListener('click', handleSearch);
        searchInput.addEventListener('input', handleSearch);
        categoryFilter.addEventListener('change', handleSearch);
    }

    // --- Rendering ---

    function renderManageList() {
        const container = document.getElementById('manage-list');
        container.innerHTML = '';

        // Use fresh data (fetch just happened? If not, rely on allEvents)
        // Better to fetch fresh? We rely on allEvents for now.

        if (allEvents.length === 0) {
            container.innerHTML = '<p>No events to manage.</p>';
            return;
        }

        allEvents.forEach(event => {
            const item = document.createElement('div');
            item.style.display = 'flex';
            item.style.justifyContent = 'space-between';
            item.style.alignItems = 'center';
            item.style.padding = '10px';
            item.style.borderBottom = '1px solid #eee';

            item.innerHTML = `
                <div>
                    <strong>${event.title}</strong><br>
                    <small>${event.start_date}</small>
                </div>
                <div>
                    <button class="btn-edit" style="margin-right:5px; background:#FFB74D; border:none; padding:5px 10px; border-radius:4px; cursor:pointer;">Edit</button>
                    <button class="btn-delete" style="background:#ef5350; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer;">Delete</button>
                </div>
            `;

            // Bind events
            item.querySelector('.btn-edit').onclick = () => openEditModal(event);
            item.querySelector('.btn-delete').onclick = () => deleteEvent(event.id);

            container.appendChild(item);
        });
    }

    function renderEvents(events) {
        eventsContainer.innerHTML = '';
        if (!events || events.length === 0) {
            eventsContainer.innerHTML = '<p style="text-align:center; padding:20px;">No upcoming events found.</p>';
            return;
        }

        const now = new Date();
        const upcoming = events.filter(e => new Date(e.end_date) > now);

        upcoming.forEach(event => {
            const card = document.createElement('div');
            card.className = 'event-card';
            card.style.cursor = 'pointer';

            const start = new Date(event.start_date).toLocaleDateString();
            const end = new Date(event.end_date).toLocaleDateString();

            card.onclick = () => scrollToMonth(event.start_date);

            let catColor = '#ccc';
            if (event.category === 'Exam') catColor = '#ef5350';
            else if (event.category === 'Sports') catColor = '#66BB6A';
            else if (event.category === 'Function') catColor = '#42A5F5';
            else if (event.category === 'General' || !event.category) catColor = '#FDD835';

            card.style.borderLeftColor = catColor;

            card.innerHTML = `
                <div class="event-info">
                    <h4>${event.title} <span style="font-size:0.8em; opacity:0.6; background:#eee; padding:2px 6px; border-radius:4px;">${event.category}</span></h4>
                    <div class="event-dates">${start} - ${end}</div>
                </div>
                <div class="small-timer" data-end="${event.start_date}">
                   Loading... 
                </div>
            `;
            eventsContainer.appendChild(card);
        });

        startCountdowns();
    }

    function scrollToMonth(dateStr) {
        const d = new Date(dateStr);
        const year = d.getFullYear();
        const month = d.getMonth();
        const monthEl = document.getElementById(`month-${year}-${month}`);
        if (monthEl) {
            monthEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            monthEl.style.transition = 'background 0.5s';
            monthEl.style.backgroundColor = '#fffec8';
            setTimeout(() => monthEl.style.backgroundColor = 'transparent', 1500);
        }
    }

    function updateFeaturedCountdown(events) {
        const now = new Date();
        const upcoming = events
            .filter(e => new Date(e.start_date) > now)
            .sort((a, b) => new Date(a.start_date) - new Date(b.start_date));

        if (upcoming.length > 0) {
            const nearest = upcoming[0];
            featuredSection.classList.remove('hidden');
            featuredTitle.textContent = nearest.title;
            updateMainTimer(nearest.start_date);
        } else {
            featuredSection.classList.add('hidden');
        }
    }

    function generateCalendar() {
        calendarWrapper.innerHTML = '';
        const today = new Date();
        let currentMonth = today.getMonth();
        let currentYear = today.getFullYear();

        const monthNames = ["January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
        ];

        for (let i = 0; i < 24; i++) {
            const monthDiv = document.createElement('div');
            monthDiv.className = 'calendar-month';
            monthDiv.id = `month-${currentYear}-${currentMonth}`;

            const h4 = document.createElement('h4');
            h4.textContent = `${monthNames[currentMonth]} ${currentYear}`;
            monthDiv.appendChild(h4);

            const grid = document.createElement('div');
            grid.className = 'calendar-grid';

            ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].forEach(d => {
                const header = document.createElement('div');
                header.className = 'cal-day-header';
                header.textContent = d;
                grid.appendChild(header);
            });

            const firstDay = new Date(currentYear, currentMonth, 1).getDay();
            const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

            for (let j = 0; j < firstDay; j++) {
                grid.appendChild(document.createElement('div'));
            }

            for (let day = 1; day <= daysInMonth; day++) {
                const dayEl = document.createElement('div');
                dayEl.className = 'cal-day';
                dayEl.textContent = day;

                const monthStr = String(currentMonth + 1).padStart(2, '0');
                const dayStr = String(day).padStart(2, '0');
                dayEl.dataset.date = `${currentYear}-${monthStr}-${dayStr}`;

                if (currentYear === today.getFullYear() && currentMonth === today.getMonth() && day === today.getDate()) {
                    dayEl.classList.add('today');
                }

                grid.appendChild(dayEl);
            }

            monthDiv.appendChild(grid);
            calendarWrapper.appendChild(monthDiv);

            currentMonth++;
            if (currentMonth > 11) {
                currentMonth = 0;
                currentYear++;
            }
        }
    }

    function updateCalendarHighlights(events) {
        document.querySelectorAll('.cal-day').forEach(el => {
            el.className = 'cal-day';
            const todayStr = new Date().toISOString().split('T')[0];
            if (el.dataset.date === todayStr) el.classList.add('today');
            el.title = '';
        });

        events.forEach(event => {
            let start = new Date(event.start_date);
            let end = new Date(event.end_date);

            let catClass = 'cat-general';
            if (event.category === 'Exam') catClass = 'cat-exam';
            if (event.category === 'Sports') catClass = 'cat-sports';
            if (event.category === 'Function') catClass = 'cat-function';

            for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
                const year = d.getFullYear();
                const month = String(d.getMonth() + 1).padStart(2, '0');
                const day = String(d.getDate()).padStart(2, '0');
                const dateStr = `${year}-${month}-${day}`;

                const el = document.querySelector(`.cal-day[data-date="${dateStr}"]`);
                if (el) {
                    el.classList.add('event-day', catClass);
                    el.title = el.title ? `${el.title}, ${event.title}` : event.title;

                    const startStr = start.toISOString().split('T')[0];
                    const endStr = end.toISOString().split('T')[0];

                    // Simple start/end logic
                    if (dateStr === startStr) el.classList.add('event-start');
                    if (dateStr === endStr) el.classList.add('event-end');
                }
            }
        });
    }

    function startCountdowns() {
        if (intervalId) clearInterval(intervalId);

        intervalId = setInterval(() => {
            const now = new Date().getTime();
            document.querySelectorAll('.small-timer').forEach(el => {
                const targetDate = new Date(el.dataset.end).getTime();
                const distance = targetDate - now;

                if (distance < 0) {
                    el.textContent = "Started";
                    el.style.color = "#999";
                } else {
                    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
                    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
                    el.textContent = `${days}d ${hours}h ${minutes}m`;
                }
            });
        }, 1000);
    }

    function updateMainTimer(targetDateStr) {
        const target = new Date(targetDateStr).getTime();

        if (window.heroInterval) clearInterval(window.heroInterval);

        window.heroInterval = setInterval(() => {
            const now = new Date().getTime();
            const distance = target - now;

            if (distance < 0) {
                ['days', 'hours', 'minutes', 'seconds'].forEach(id => document.getElementById(id).textContent = "00");
                document.getElementById('featured-title').textContent = "Event Started!";
            } else {
                const days = Math.floor(distance / (1000 * 60 * 60 * 24));
                const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((distance % (1000 * 60)) / 1000);

                document.getElementById('days').innerText = days < 10 ? "0" + days : days;
                document.getElementById('hours').innerText = hours < 10 ? "0" + hours : hours;
                document.getElementById('minutes').innerText = minutes < 10 ? "0" + minutes : minutes;
                document.getElementById('seconds').innerText = seconds < 10 ? "0" + seconds : seconds;
            }
        }, 1000);
    }
});
