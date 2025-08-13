let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

const taskInput = document.getElementById('taskInput');
const deadlineInput = document.getElementById('deadlineInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');

// Ask for notification permission
if ("Notification" in window && Notification.permission !== "granted") {
    Notification.requestPermission();
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function renderTasks() {
    taskList.innerHTML = '';
    tasks.forEach((task, index) => {
        const li = document.createElement('li');

        const textSpan = document.createElement('span');
        textSpan.textContent = task.text;
        textSpan.className = 'task-text';
        if (task.completed) textSpan.classList.add('completed');

        const deadlineSpan = document.createElement('div');
        deadlineSpan.className = 'deadline';
        deadlineSpan.textContent = task.deadline ? `Deadline: ${task.deadline}` : '';

        const btnDiv = document.createElement('div');
        btnDiv.className = 'buttons';

        const completeBtn = document.createElement('button');
        completeBtn.textContent = '✅';
        completeBtn.className = 'complete-btn';
        completeBtn.onclick = () => {
            task.completed = !task.completed;
            saveTasks();
            renderTasks();
        };

        const editBtn = document.createElement('button');
        editBtn.textContent = '✏️';
        editBtn.className = 'edit-btn';
        editBtn.onclick = () => {
            const newText = prompt('Edit Task', task.text);
            const newDeadline = prompt('Edit Deadline (YYYY-MM-DDTHH:MM)', task.deadline);
            if (newText !== null) task.text = newText.trim();
            if (newDeadline !== null) task.deadline = newDeadline.trim();
            saveTasks();
            renderTasks();
        };

        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = '🗑️';
        deleteBtn.className = 'delete-btn';
        deleteBtn.onclick = () => {
            tasks.splice(index, 1);
            saveTasks();
            renderTasks();
        };

        btnDiv.appendChild(completeBtn);
        btnDiv.appendChild(editBtn);
        btnDiv.appendChild(deleteBtn);

        li.appendChild(textSpan);
        li.appendChild(deadlineSpan);
        li.appendChild(btnDiv);

        taskList.appendChild(li);
    });
}

addTaskBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    const deadline = deadlineInput.value;
    if (text) {
        tasks.push({ text, deadline, completed: false, lastReminder: null });
        saveTasks();
        renderTasks(); // Show immediately
        taskInput.value = '';
        deadlineInput.value = '';
    }
});

function triggerReminder(task) {
    // Browser notification
    if (Notification.permission === "granted") {
        new Notification("Task Reminder", {
            body: `${task.text}\nDeadline: ${task.deadline || "No deadline set"}`
        });
    }
    // Mobile vibration (if supported)
    if (navigator.vibrate) {
        navigator.vibrate([300, 100, 300]); // vibrate-pause-vibrate
    }
}

function checkReminders() {
    const now = new Date();
    tasks.forEach((task) => {
        if (!task.completed && task.deadline) {
            const deadlineTime = new Date(task.deadline);
            if (deadlineTime > now) {
                if (!task.lastReminder || now - new Date(task.lastReminder) >= 4 * 60 * 60 * 1000) {
                    triggerReminder(task);
                    task.lastReminder = now.toISOString();
                    saveTasks();
                }
            }
        }
    });
}

// Check reminders every 10 minutes
setInterval(checkReminders, 10 * 60 * 1000);

renderTasks();
