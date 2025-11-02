// index.js (Твій Backend)

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const port = 5000; // Порт, на якому буде працювати сервер

// Налаштування
app.use(cors()); // Дозволяємо запити звідусіль
app.use(bodyParser.json()); // Вчимося читати JSON

// Це наша "база даних" - той самий масив, що був у тебе в app.js
let zoos = [
    // Я додав твої дані з скріншоту
    { id: 1, name: 'Львівський "Лімпопо"', visitors: 500000, animals: 300, imageUrl: '/img/image_6294c2269de162.98686377.jpg' },
    { id: 2, name: 'Київський зоопарк', visitors: 800000, animals: 450, imageUrl: '/img/photo_2022-05-12_08-56-01.jpg' },
    { id: 3, name: 'Харківський зоопарк', visitors: 750000, animals: 500, imageUrl: '/img/завантаження.jpg' },
    { id: 4, name: 'Одеський зоопарк', visitors: 400000, animals: 250, imageUrl: '/img/7ebd98ed21157410469edd1c780d1704.jpeg' }
];

// ----- АПІ МАРШРУТИ (CRUD) -----

// 1. READ (GET) - Отримати всі зоопарки
app.get('/zoos', (req, res) => {
    console.log('Запит GET /zoos - Віддаю всі зоопарки');
    res.json(zoos);
});

// 2. CREATE (POST) - Створити новий зоопарк
app.post('/zoos', (req, res) => {
    const newZoo = req.body;
    newZoo.id = Date.now(); // Даємо унікальний ID
    zoos.push(newZoo);
    console.log('Запит POST /zoos - Створено:', newZoo.name);
    res.status(201).json(newZoo);
});

// 3. UPDATE (PUT) - Оновити зоопарк за ID
app.put('/zoos/:id', (req, res) => {
    const id = parseInt(req.params.id); // ID з URL
    const updatedData = req.body;
    const index = zoos.findIndex(z => z.id === id);

    if (index !== -1) {
        zoos[index] = { ...zoos[index], ...updatedData, id: id };
        console.log('Запит PUT /zoos/' + id, 'Оновлено');
        res.json(zoos[index]);
    } else {
        res.status(404).json({ message: 'Зоопарк не знайдено' });
    }
});

// 4. DELETE (DELETE) - Видалити зоопарк за ID
app.delete('/zoos/:id', (req, res) => {
    const id = parseInt(req.params.id);
    zoos = zoos.filter(z => z.id !== id);
    console.log('Запит DELETE /zoos/' + id, 'Видалено');
    res.json({ message: 'Видалено успішно' });
});

// ----- Запуск сервера -----
app.listen(port, () => {
    console.log(`Сервер запущено на http://localhost:${port}`);
});