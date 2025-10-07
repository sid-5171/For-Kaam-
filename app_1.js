// Productivity Hub - Advanced Task & Knowledge Management App
class ProductivityApp {
    constructor() {
        this.currentSection = 'dashboard';
        this.currentEditingTask = null;
        this.currentEditingEvent = null;
        this.currentEditingNode = null;
        
        // Data storage
        this.tasks = [];
        this.events = [];
        this.nodes = [];
        this.connections = [];
        
        // Calendar state
        this.currentDate = new Date();
        this.currentMonth = this.currentDate.getMonth();
        this.currentYear = this.currentDate.getFullYear();
        
        // Darkboard state
        this.canvas = null;
        this.ctx = null;
        this.isDragging = false;
        this.dragOffset = { x: 0, y: 0 };
        this.selectedNode = null;
        this.isConnecting = false;
        this.connectionStart = null;
        this.panOffset = { x: 0, y: 0 };
        this.scale = 1;
        this.isPanning = false;
        this.panStart = { x: 0, y: 0 };
        
        this.init();
    }
    
    init() {
        this.loadInitialData();
        this.setupEventListeners();
        this.updateDashboard();
        this.renderTasks();
        this.renderCalendar();
        this.initDarkboard();
        this.updateCurrentTime();
        
        // Update time every minute
        setInterval(() => this.updateCurrentTime(), 60000);
    }
    
    loadInitialData() {
        // Load initial tasks
        this.tasks = [
            {
                id: 1,
                title: "Complete project proposal",
                description: "Finalize the quarterly project proposal for client review",
                category: "Work",
                priority: "High",
                dueDate: "2025-10-12",
                status: "In Progress",
                createdAt: "2025-10-08"
            },
            {
                id: 2,
                title: "Study for physics exam",
                description: "Review chapters 12-15 on quantum mechanics",
                category: "Study", 
                priority: "High",
                dueDate: "2025-10-15",
                status: "Not Started",
                createdAt: "2025-10-08"
            },
            {
                id: 3,
                title: "Morning workout",
                description: "30 minutes cardio and strength training",
                category: "Health",
                priority: "Medium", 
                dueDate: "2025-10-09",
                status: "Completed",
                createdAt: "2025-10-08"
            },
            {
                id: 4,
                title: "Call mom",
                description: "Weekly check-in call with family",
                category: "Personal",
                priority: "Medium",
                dueDate: "2025-10-10",
                status: "Not Started",
                createdAt: "2025-10-08"
            }
        ];
        
        // Load initial events
        this.events = [
            {
                id: 1,
                title: "Team Meeting",
                date: "2025-10-12",
                time: "10:00",
                category: "Work",
                description: "Weekly team sync"
            },
            {
                id: 2,
                title: "Physics Exam",
                date: "2025-10-15",
                time: "14:00",
                category: "Study",
                description: "Quantum mechanics examination"
            },
            {
                id: 3,
                title: "Gym Session",
                date: "2025-10-10",
                time: "07:00",
                category: "Health",
                description: "Morning workout routine"
            }
        ];
        
        // Load initial nodes
        this.nodes = [
            {
                id: "node_1",
                type: "Text Note",
                title: "Project Ideas",
                content: "Brainstorming innovative solutions for client challenges",
                x: 300,
                y: 200,
                category: "Work",
                width: 200,
                height: 120
            },
            {
                id: "node_2", 
                type: "Idea Node",
                title: "AI Integration",
                content: "Explore machine learning applications in current workflow",
                x: 500,
                y: 300,
                category: "Work",
                width: 200,
                height: 120
            },
            {
                id: "node_3",
                type: "Task Node",
                title: "Research Phase",
                content: "Conduct market research on AI tools",
                x: 700,
                y: 250,
                category: "Work",
                width: 200,
                height: 120
            }
        ];
        
        // Load initial connections
        this.connections = [
            { from: "node_1", to: "node_2" },
            { from: "node_2", to: "node_3" }
        ];
    }
    
    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.dataset.section;
                this.switchSection(section);
            });
        });
        
        // Task management
        document.getElementById('addTaskBtn').addEventListener('click', () => this.showTaskModal());
        document.getElementById('taskModalClose').addEventListener('click', () => this.hideTaskModal());
        document.getElementById('cancelTask').addEventListener('click', () => this.hideTaskModal());
        document.getElementById('saveTask').addEventListener('click', (e) => {
            e.preventDefault();
            this.saveTask();
        });
        
        // Event management
        document.getElementById('addEventBtn').addEventListener('click', () => this.showEventModal());
        document.getElementById('eventModalClose').addEventListener('click', () => this.hideEventModal());
        document.getElementById('cancelEvent').addEventListener('click', () => this.hideEventModal());
        document.getElementById('saveEvent').addEventListener('click', (e) => {
            e.preventDefault();
            this.saveEvent();
        });
        
        // Node management
        document.getElementById('addNodeBtn').addEventListener('click', () => this.showNodeModal());
        document.getElementById('nodeModalClose').addEventListener('click', () => this.hideNodeModal());
        document.getElementById('cancelNode').addEventListener('click', () => this.hideNodeModal());
        document.getElementById('saveNode').addEventListener('click', (e) => {
            e.preventDefault();
            this.saveNode();
        });
        
        // Search and filters
        document.getElementById('taskSearch').addEventListener('input', () => this.renderTasks());
        document.getElementById('categoryFilter').addEventListener('change', () => this.renderTasks());
        document.getElementById('statusFilter').addEventListener('change', () => this.renderTasks());
        
        // Calendar navigation
        document.getElementById('prevMonth').addEventListener('click', () => this.previousMonth());
        document.getElementById('nextMonth').addEventListener('click', () => this.nextMonth());
        
        // Darkboard controls
        document.getElementById('zoomInBtn').addEventListener('click', () => this.zoomIn());
        document.getElementById('zoomOutBtn').addEventListener('click', () => this.zoomOut());
        document.getElementById('resetZoomBtn').addEventListener('click', () => this.resetZoom());
        
        // Context menu
        document.addEventListener('click', (e) => this.hideContextMenu());
        document.querySelectorAll('.context-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                this.handleContextAction(e);
            });
        });
        
        // Modal backdrop clicks
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.add('hidden');
                }
            });
        });
    }
    
    updateCurrentTime() {
        const now = new Date();
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        document.getElementById('currentTime').textContent = now.toLocaleDateString('en-US', options);
    }
    
    switchSection(section) {
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
        document.querySelector(`[data-section="${section}"]`).classList.add('active');
        
        // Update content
        document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));
        document.getElementById(section).classList.add('active');
        
        this.currentSection = section;
        
        // Refresh section-specific content
        if (section === 'dashboard') {
            this.updateDashboard();
        } else if (section === 'tasks') {
            this.renderTasks();
        } else if (section === 'calendar') {
            this.renderCalendar();
        } else if (section === 'darkboard') {
            setTimeout(() => this.renderDarkboard(), 100); // Small delay to ensure canvas is ready
        }
    }
    
    updateDashboard() {
        // Update task summary
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(task => task.status === 'Completed').length;
        const todayTasks = this.tasks.filter(task => 
            new Date(task.dueDate).toDateString() === new Date().toDateString()
        ).length;
        const completedToday = this.tasks.filter(task => 
            task.status === 'Completed' && 
            new Date(task.dueDate).toDateString() === new Date().toDateString()
        ).length;
        
        const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
        
        // Update progress ring
        const progressRing = document.querySelector('.progress-ring');
        const progressText = document.querySelector('.progress-text');
        if (progressRing && progressText) {
            progressRing.style.background = `conic-gradient(var(--color-green) ${completionRate * 3.6}deg, rgba(255,255,255,0.1) ${completionRate * 3.6}deg)`;
            progressText.textContent = `${completionRate}%`;
        }
        
        // Update task stats
        const statElements = document.querySelectorAll('.task-stats .stat .stat-number');
        if (statElements.length >= 2) {
            statElements[0].textContent = totalTasks;
            statElements[1].textContent = completedTasks;
        }
        
        // Update quick stats
        const totalTasksEl = document.getElementById('totalTasks');
        const completedTodayEl = document.getElementById('completedToday');
        const darkboardNodesEl = document.getElementById('darkboardNodes');
        
        if (totalTasksEl) totalTasksEl.textContent = totalTasks;
        if (completedTodayEl) completedTodayEl.textContent = completedToday;
        if (darkboardNodesEl) darkboardNodesEl.textContent = this.nodes.length;
        
        // Update calendar preview
        this.updateCalendarPreview();
        
        // Update recent notes
        this.updateRecentNotes();
    }
    
    updateCalendarPreview() {
        const preview = document.getElementById('calendarPreview');
        if (!preview) return;
        
        const today = new Date();
        const weekEvents = this.events.filter(event => {
            const eventDate = new Date(event.date);
            const daysDiff = Math.abs(eventDate - today) / (1000 * 60 * 60 * 24);
            return daysDiff <= 7;
        });
        
        preview.innerHTML = weekEvents.length > 0 
            ? weekEvents.map(event => `
                <div class="calendar-preview-item">
                    <div class="event-date">${new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                    <div class="event-title">${event.title}</div>
                </div>
            `).join('')
            : '<div class="no-events">No upcoming events this week</div>';
    }
    
    updateRecentNotes() {
        const recentNotes = document.getElementById('recentNotes');
        if (!recentNotes) return;
        
        const sortedNodes = [...this.nodes].slice(0, 3);
        
        recentNotes.innerHTML = sortedNodes.length > 0
            ? sortedNodes.map(node => `
                <div class="recent-note">
                    <div class="note-title">${node.title}</div>
                    <div class="note-preview">${node.content.substring(0, 50)}...</div>
                </div>
            `).join('')
            : '<div class="no-notes">No notes yet</div>';
    }
    
    // Task Management
    showTaskModal(task = null) {
        this.currentEditingTask = task;
        const modal = document.getElementById('taskModal');
        const title = document.getElementById('taskModalTitle');
        
        if (task) {
            title.textContent = 'Edit Task';
            document.getElementById('taskTitle').value = task.title;
            document.getElementById('taskDescription').value = task.description;
            document.getElementById('taskCategory').value = task.category;
            document.getElementById('taskPriority').value = task.priority;
            document.getElementById('taskDueDate').value = task.dueDate;
            document.getElementById('taskStatus').value = task.status;
        } else {
            title.textContent = 'Add Task';
            document.getElementById('taskForm').reset();
            document.getElementById('taskDueDate').value = new Date().toISOString().split('T')[0];
        }
        
        modal.classList.remove('hidden');
    }
    
    hideTaskModal() {
        document.getElementById('taskModal').classList.add('hidden');
        this.currentEditingTask = null;
    }
    
    saveTask() {
        const title = document.getElementById('taskTitle').value.trim();
        const description = document.getElementById('taskDescription').value.trim();
        const category = document.getElementById('taskCategory').value;
        const priority = document.getElementById('taskPriority').value;
        const dueDate = document.getElementById('taskDueDate').value;
        const status = document.getElementById('taskStatus').value;
        
        if (!title || !dueDate) {
            alert('Please fill in the title and due date.');
            return;
        }
        
        if (this.currentEditingTask) {
            // Update existing task
            const index = this.tasks.findIndex(t => t.id === this.currentEditingTask.id);
            if (index !== -1) {
                this.tasks[index] = {
                    ...this.currentEditingTask,
                    title, description, category, priority, dueDate, status
                };
            }
        } else {
            // Create new task
            const newTask = {
                id: Date.now(),
                title, description, category, priority, dueDate, status,
                createdAt: new Date().toISOString().split('T')[0]
            };
            this.tasks.push(newTask);
        }
        
        this.hideTaskModal();
        this.renderTasks();
        this.updateDashboard();
    }
    
    deleteTask(taskId) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(task => task.id !== taskId);
            this.renderTasks();
            this.updateDashboard();
        }
    }
    
    renderTasks() {
        const tasksList = document.getElementById('tasksList');
        if (!tasksList) return;
        
        const searchTerm = document.getElementById('taskSearch').value.toLowerCase();
        const categoryFilter = document.getElementById('categoryFilter').value;
        const statusFilter = document.getElementById('statusFilter').value;
        
        let filteredTasks = this.tasks.filter(task => {
            const matchesSearch = task.title.toLowerCase().includes(searchTerm) || 
                                task.description.toLowerCase().includes(searchTerm);
            const matchesCategory = !categoryFilter || task.category === categoryFilter;
            const matchesStatus = !statusFilter || task.status === statusFilter;
            
            return matchesSearch && matchesCategory && matchesStatus;
        });
        
        tasksList.innerHTML = filteredTasks.map(task => `
            <div class="task-item">
                <div class="task-header">
                    <h3 class="task-title">${task.title}</h3>
                    <div class="task-actions">
                        <button class="task-action" onclick="app.showTaskModal(${JSON.stringify(task).replace(/"/g, '&quot;')})">✏️</button>
                        <button class="task-action" onclick="app.deleteTask(${task.id})">🗑️</button>
                    </div>
                </div>
                <p class="task-description">${task.description}</p>
                <div class="task-meta">
                    <span class="task-category ${task.category.toLowerCase()}">${task.category}</span>
                    <span class="task-priority ${task.priority.toLowerCase()}">${task.priority}</span>
                    <span class="task-status ${task.status.replace(' ', '-').toLowerCase()}">${task.status}</span>
                    <span class="task-due-date">Due: ${new Date(task.dueDate).toLocaleDateString()}</span>
                </div>
            </div>
        `).join('');
    }
    
    // Calendar Management
    renderCalendar() {
        const calendarGrid = document.getElementById('calendarGrid');
        const currentMonthElement = document.getElementById('currentMonth');
        
        if (!calendarGrid || !currentMonthElement) return;
        
        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'];
        
        currentMonthElement.textContent = `${monthNames[this.currentMonth]} ${this.currentYear}`;
        
        const firstDay = new Date(this.currentYear, this.currentMonth, 1);
        const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());
        
        const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        
        let calendarHTML = `
            <div class="calendar-header">
                ${dayHeaders.map(day => `<div class="calendar-day-header">${day}</div>`).join('')}
            </div>
            <div class="calendar-days">
        `;
        
        const currentDate = new Date(startDate);
        for (let week = 0; week < 6; week++) {
            for (let day = 0; day < 7; day++) {
                const isCurrentMonth = currentDate.getMonth() === this.currentMonth;
                const isToday = currentDate.toDateString() === new Date().toDateString();
                const dayEvents = this.events.filter(event => 
                    new Date(event.date).toDateString() === currentDate.toDateString()
                );
                
                calendarHTML += `
                    <div class="calendar-day ${isCurrentMonth ? '' : 'other-month'} ${isToday ? 'today' : ''}" 
                         onclick="app.selectCalendarDay('${currentDate.toISOString().split('T')[0]}')">
                        <span class="day-number">${currentDate.getDate()}</span>
                        ${dayEvents.map(event => `<div class="day-event">${event.title}</div>`).join('')}
                    </div>
                `;
                
                currentDate.setDate(currentDate.getDate() + 1);
            }
        }
        
        calendarHTML += '</div>';
        calendarGrid.innerHTML = calendarHTML;
        
        this.renderEvents();
    }
    
    renderEvents() {
        const eventsList = document.getElementById('eventsList');
        if (!eventsList) return;
        
        const sortedEvents = [...this.events].sort((a, b) => new Date(a.date) - new Date(b.date));
        
        eventsList.innerHTML = sortedEvents.map(event => `
            <div class="event-item">
                <div class="event-title">${event.title}</div>
                <div class="event-time">${new Date(event.date).toLocaleDateString()} at ${event.time}</div>
                <div class="event-description">${event.description}</div>
            </div>
        `).join('');
    }
    
    previousMonth() {
        this.currentMonth--;
        if (this.currentMonth < 0) {
            this.currentMonth = 11;
            this.currentYear--;
        }
        this.renderCalendar();
    }
    
    nextMonth() {
        this.currentMonth++;
        if (this.currentMonth > 11) {
            this.currentMonth = 0;
            this.currentYear++;
        }
        this.renderCalendar();
    }
    
    selectCalendarDay(date) {
        const eventDateInput = document.getElementById('eventDate');
        if (eventDateInput) {
            eventDateInput.value = date;
        }
        this.showEventModal();
    }
    
    // Event Management
    showEventModal() {
        document.getElementById('eventModal').classList.remove('hidden');
    }
    
    hideEventModal() {
        document.getElementById('eventModal').classList.add('hidden');
    }
    
    saveEvent() {
        const title = document.getElementById('eventTitle').value.trim();
        const description = document.getElementById('eventDescription').value.trim();
        const date = document.getElementById('eventDate').value;
        const time = document.getElementById('eventTime').value;
        const category = document.getElementById('eventCategory').value;
        
        if (!title || !date || !time) {
            alert('Please fill in the title, date, and time.');
            return;
        }
        
        const newEvent = {
            id: Date.now(),
            title, description, date, time, category
        };
        
        this.events.push(newEvent);
        this.hideEventModal();
        this.renderCalendar();
        this.updateDashboard();
        document.getElementById('eventForm').reset();
    }
    
    // Darkboard Management
    initDarkboard() {
        this.canvas = document.getElementById('darkboardCanvas');
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d');
        
        // Set canvas size
        this.canvas.width = this.canvas.offsetWidth;
        this.canvas.height = this.canvas.offsetHeight;
        
        this.setupDarkboardEvents();
        this.renderDarkboard();
    }
    
    setupDarkboardEvents() {
        if (!this.canvas) return;
        
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        this.canvas.addEventListener('contextmenu', (e) => this.handleRightClick(e));
        this.canvas.addEventListener('wheel', (e) => this.handleWheel(e));
    }
    
    handleMouseDown(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left - this.panOffset.x) / this.scale;
        const y = (e.clientY - rect.top - this.panOffset.y) / this.scale;
        
        const clickedNode = this.getNodeAt(x, y);
        
        if (clickedNode) {
            this.selectedNode = clickedNode;
            this.isDragging = true;
            this.dragOffset = {
                x: x - clickedNode.x,
                y: y - clickedNode.y
            };
        } else {
            this.isPanning = true;
            this.panStart = { x: e.clientX - this.panOffset.x, y: e.clientY - this.panOffset.y };
        }
    }
    
    handleMouseMove(e) {
        if (!this.canvas) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left - this.panOffset.x) / this.scale;
        const y = (e.clientY - rect.top - this.panOffset.y) / this.scale;
        
        if (this.isDragging && this.selectedNode) {
            this.selectedNode.x = x - this.dragOffset.x;
            this.selectedNode.y = y - this.dragOffset.y;
            this.renderDarkboard();
        } else if (this.isPanning) {
            this.panOffset.x = e.clientX - this.panStart.x;
            this.panOffset.y = e.clientY - this.panStart.y;
            this.renderDarkboard();
        }
    }
    
    handleMouseUp(e) {
        this.isDragging = false;
        this.isPanning = false;
        this.selectedNode = null;
    }
    
    handleRightClick(e) {
        e.preventDefault();
        const rect = this.canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left - this.panOffset.x) / this.scale;
        const y = (e.clientY - rect.top - this.panOffset.y) / this.scale;
        
        const clickedNode = this.getNodeAt(x, y);
        this.selectedNode = clickedNode;
        
        this.showContextMenu(e.clientX, e.clientY);
    }
    
    handleWheel(e) {
        e.preventDefault();
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const wheel = e.deltaY < 0 ? 1 : -1;
        const zoom = Math.exp(wheel * 0.1);
        
        this.scale *= zoom;
        this.scale = Math.max(0.1, Math.min(3, this.scale));
        
        this.panOffset.x = x - (x - this.panOffset.x) * zoom;
        this.panOffset.y = y - (y - this.panOffset.y) * zoom;
        
        this.renderDarkboard();
    }
    
    getNodeAt(x, y) {
        return this.nodes.find(node => 
            x >= node.x && x <= node.x + node.width &&
            y >= node.y && y <= node.y + node.height
        );
    }
    
    renderDarkboard() {
        if (!this.canvas || !this.ctx) return;
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.save();
        
        // Apply transformations
        this.ctx.translate(this.panOffset.x, this.panOffset.y);
        this.ctx.scale(this.scale, this.scale);
        
        // Draw grid
        this.drawGrid();
        
        // Draw connections
        this.drawConnections();
        
        // Draw nodes
        this.nodes.forEach(node => this.drawNode(node));
        
        this.ctx.restore();
    }
    
    drawGrid() {
        const gridSize = 20;
        this.ctx.strokeStyle = 'rgba(139, 92, 246, 0.1)';
        this.ctx.lineWidth = 1;
        
        const startX = Math.floor(-this.panOffset.x / this.scale / gridSize) * gridSize;
        const startY = Math.floor(-this.panOffset.y / this.scale / gridSize) * gridSize;
        const endX = startX + (this.canvas.width / this.scale) + gridSize;
        const endY = startY + (this.canvas.height / this.scale) + gridSize;
        
        for (let x = startX; x < endX; x += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, startY);
            this.ctx.lineTo(x, endY);
            this.ctx.stroke();
        }
        
        for (let y = startY; y < endY; y += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(startX, y);
            this.ctx.lineTo(endX, y);
            this.ctx.stroke();
        }
    }
    
    drawConnections() {
        this.connections.forEach(connection => {
            const fromNode = this.nodes.find(n => n.id === connection.from);
            const toNode = this.nodes.find(n => n.id === connection.to);
            
            if (fromNode && toNode) {
                this.drawConnection(fromNode, toNode);
            }
        });
    }
    
    drawConnection(fromNode, toNode) {
        const fromX = fromNode.x + fromNode.width;
        const fromY = fromNode.y + fromNode.height / 2;
        const toX = toNode.x;
        const toY = toNode.y + toNode.height / 2;
        
        this.ctx.strokeStyle = '#8B5CF6';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        
        // Draw bezier curve
        const cpX = fromX + (toX - fromX) / 2;
        this.ctx.moveTo(fromX, fromY);
        this.ctx.bezierCurveTo(cpX, fromY, cpX, toY, toX, toY);
        this.ctx.stroke();
        
        // Draw arrow
        const angle = Math.atan2(toY - fromY, toX - fromX);
        const arrowLength = 10;
        this.ctx.beginPath();
        this.ctx.moveTo(toX, toY);
        this.ctx.lineTo(toX - arrowLength * Math.cos(angle - Math.PI / 6), toY - arrowLength * Math.sin(angle - Math.PI / 6));
        this.ctx.moveTo(toX, toY);
        this.ctx.lineTo(toX - arrowLength * Math.cos(angle + Math.PI / 6), toY - arrowLength * Math.sin(angle + Math.PI / 6));
        this.ctx.stroke();
    }
    
    drawNode(node) {
        const colors = {
            'Text Note': '#3B82F6',
            'Idea Node': '#8B5CF6',
            'Task Node': '#10B981',
            'Reference Node': '#EC4899'
        };
        
        const color = colors[node.type] || '#3B82F6';
        
        // Draw node background
        this.ctx.fillStyle = color + '30';
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 2;
        this.ctx.fillRect(node.x, node.y, node.width, node.height);
        this.ctx.strokeRect(node.x, node.y, node.width, node.height);
        
        // Draw node title
        this.ctx.fillStyle = '#F8FAFC';
        this.ctx.font = 'bold 14px Arial, sans-serif';
        this.ctx.fillText(node.title, node.x + 10, node.y + 25);
        
        // Draw node content
        this.ctx.fillStyle = '#94A3B8';
        this.ctx.font = '12px Arial, sans-serif';
        const lines = this.wrapText(node.content, node.width - 20);
        lines.forEach((line, i) => {
            if (i < 3) { // Limit to 3 lines
                this.ctx.fillText(line, node.x + 10, node.y + 45 + i * 15);
            }
        });
        
        // Draw connection points
        this.ctx.fillStyle = color;
        this.ctx.fillRect(node.x - 5, node.y + node.height / 2 - 5, 10, 10); // Left
        this.ctx.fillRect(node.x + node.width - 5, node.y + node.height / 2 - 5, 10, 10); // Right
    }
    
    wrapText(text, maxWidth) {
        const words = text.split(' ');
        const lines = [];
        let currentLine = '';
        
        this.ctx.font = '12px Arial, sans-serif';
        
        for (let word of words) {
            const testLine = currentLine + word + ' ';
            const metrics = this.ctx.measureText(testLine);
            
            if (metrics.width > maxWidth && currentLine !== '') {
                lines.push(currentLine.trim());
                currentLine = word + ' ';
            } else {
                currentLine = testLine;
            }
        }
        lines.push(currentLine.trim());
        
        return lines;
    }
    
    showNodeModal(node = null) {
        this.currentEditingNode = node;
        const modal = document.getElementById('nodeModal');
        
        if (node) {
            document.getElementById('nodeTitle').value = node.title;
            document.getElementById('nodeContent').value = node.content;
            document.getElementById('nodeType').value = node.type;
            document.getElementById('nodeCategory').value = node.category;
        } else {
            document.getElementById('nodeForm').reset();
        }
        
        modal.classList.remove('hidden');
    }
    
    hideNodeModal() {
        document.getElementById('nodeModal').classList.add('hidden');
        this.currentEditingNode = null;
    }
    
    saveNode() {
        const title = document.getElementById('nodeTitle').value.trim();
        const content = document.getElementById('nodeContent').value.trim();
        const type = document.getElementById('nodeType').value;
        const category = document.getElementById('nodeCategory').value;
        
        if (!title) {
            alert('Please enter a title for the node.');
            return;
        }
        
        if (this.currentEditingNode) {
            // Update existing node
            this.currentEditingNode.title = title;
            this.currentEditingNode.content = content;
            this.currentEditingNode.type = type;
            this.currentEditingNode.category = category;
        } else {
            // Create new node
            const newNode = {
                id: `node_${Date.now()}`,
                title, content, type, category,
                x: 100 + Math.random() * 300,
                y: 100 + Math.random() * 200,
                width: 200,
                height: 120
            };
            this.nodes.push(newNode);
        }
        
        this.hideNodeModal();
        this.renderDarkboard();
        this.updateDashboard();
    }
    
    showContextMenu(x, y) {
        const contextMenu = document.getElementById('contextMenu');
        contextMenu.style.left = x + 'px';
        contextMenu.style.top = y + 'px';
        contextMenu.classList.remove('hidden');
    }
    
    hideContextMenu() {
        document.getElementById('contextMenu').classList.add('hidden');
    }
    
    handleContextAction(e) {
        const action = e.target.dataset.action;
        
        switch (action) {
            case 'addNode':
                this.showNodeModal();
                break;
            case 'editNode':
                if (this.selectedNode) {
                    this.showNodeModal(this.selectedNode);
                }
                break;
            case 'deleteNode':
                if (this.selectedNode) {
                    this.deleteNode(this.selectedNode.id);
                }
                break;
        }
        
        this.hideContextMenu();
    }
    
    deleteNode(nodeId) {
        if (confirm('Are you sure you want to delete this node?')) {
            this.nodes = this.nodes.filter(node => node.id !== nodeId);
            this.connections = this.connections.filter(conn => 
                conn.from !== nodeId && conn.to !== nodeId
            );
            this.renderDarkboard();
            this.updateDashboard();
        }
    }
    
    zoomIn() {
        this.scale = Math.min(3, this.scale * 1.2);
        this.renderDarkboard();
    }
    
    zoomOut() {
        this.scale = Math.max(0.1, this.scale * 0.8);
        this.renderDarkboard();
    }
    
    resetZoom() {
        this.scale = 1;
        this.panOffset = { x: 0, y: 0 };
        this.renderDarkboard();
    }
}

// Initialize the app
const app = new ProductivityApp();