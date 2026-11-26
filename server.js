const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());

const DATA_FILE = path.join(__dirname, 'tasks.json');

function readTasks() {
    if (!fs.existsSync(DATA_FILE)) {
        const initialTasks = [
            { id: 1, text: 'Bienvenido a TODO APP!', completed: false },
            { id: 2, text: 'Esto es una lista de tareas', completed: true }
        ];
        fs.writeFileSync(DATA_FILE, JSON.stringify(initialTasks, null, 2));
        return initialTasks;
    }
    const fileData = fs.readFileSync(DATA_FILE, 'utf8');
    try {
        return JSON.parse(fileData);
    } catch (error) {
        return [];
    }
}

function writeTasks(tasks) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2));
}

app.get('/api/tasks', (req, res) => {
    const tasks = readTasks();
    res.json(tasks);
});

app.post('/api/tasks', (req, res) => {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "El texto es obligatorio" });

    const tasks = readTasks();
    const newTask = {
        id: Date.now(),
        text: text,
        completed: false
    };

    tasks.push(newTask);
    writeTasks(tasks);
    res.json(newTask);
});

app.put('/api/tasks/:id', (req, res) => {
    const id = Number(req.params.id);
    const { text, completed } = req.body;
    let tasks = readTasks();

    let taskFound = false;
    tasks = tasks.map(task => {
        if (task.id === id) {
            taskFound = true;
            return {
                ...task,
                text: text !== undefined ? text : task.text,
                completed: completed !== undefined ? completed : task.completed
            };
        }
        return task;
    });

    if (!taskFound) return res.status(404).json({ error: "Tarea no encontrada" });

    writeTasks(tasks);
    res.json({ message: "Tarea actualizada con éxito" });
});

app.delete('/api/tasks/:id', (req, res) => {
    const id = Number(req.params.id);
    let tasks = readTasks();

    const filteredTasks = tasks.filter(task => task.id !== id);

    if (filteredTasks.length === tasks.length) {
        return res.status(404).json({ error: "Tarea no encontrada" });
    }

    writeTasks(filteredTasks);
    res.json({ message: "Tarea eliminada con éxito" });
});

app.listen(3000, () => {
    console.log('Servidor corriendo en http://localhost:3000 (usando archivo JSON)');
    readTasks();
});