document.addEventListener('DOMContentLoaded', () => {

    // Адреса твого сервера
    const API_URL = 'http://localhost:5000/zoos'; 

    // --- 1. СТАН (НАШІ ДАНІ) ---
    // Тепер дані завантажуються з сервера, тому тут порожньо
    let zoos = []; 

    // --- 2. ЕЛЕМЕНТИ DOM (ЗАЛИШАЮТЬСЯ ТІ САМІ) ---
    const zooList = document.getElementById('zoo-list');
    const form = document.getElementById('zooForm');
    const modalElement = document.getElementById('zooModal');
    const modal = new bootstrap.Modal(modalElement);
    const modalTitle = document.getElementById('modalTitle');
    const zooIdField = document.getElementById('zooId');
    
    // Елементи керування
    const calculateBtn = document.getElementById('calculateTotalAnimals');
    const totalAnimalsEl = document.getElementById('totalAnimals');
    const sortSwitch = document.getElementById('sortSwitch');
    const searchForm = document.getElementById('searchForm');
    const searchInput = document.getElementById('searchInput');
    const searchClearBtn = document.getElementById('searchClearBtn');

    
    // --- 3. ОСНОВНІ ФУНКЦІЇ ---

    //
    // НОВА ФУНКЦІЯ (READ / GET)
    //
    /**
     * Завантажує дані з сервера і викликає renderZoos()
     */
    async function loadZoos() {
        try {
            const response = await fetch(API_URL); // Робимо GET-запит
            if (!response.ok) {
                throw new Error('Помилка завантаження даних. Сервер запущено?');
            }
            zoos = await response.json(); // Оновлюємо наш глобальний масив
            renderZoos(); // Малюємо те, що завантажили
        } catch (error) {
            console.error(error);
            alert(error.message);
        }
    }

    /**
     * Головна функція, яка відповідає за відображення зоопарків.
     * (ЦЯ ФУНКЦІЯ НЕ ЗМІНИЛАСЬ)
     */
    function renderZoos() {
        zooList.innerHTML = ''; 
        
        // 1. Фільтрація (пошук)
        const searchTerm = searchInput.value.toLowerCase();
        const filteredZoos = zoos.filter(z => 
            z.name.toLowerCase().includes(searchTerm)
        );

        // 2. Сортування
        if (sortSwitch.checked) {
            filteredZoos.sort((a, b) => b.visitors - a.visitors); // За спаданням
        } else {
            filteredZoos.sort((a, b) => a.id - b.id); // За замовчуванням
        }
        
        // 3. Рендеринг (малювання)
        filteredZoos.forEach(z => {
            const card = `
                <div class="col">
                    <div class="card h-100">
                        <img src="${z.imageUrl}" class="card-img-top" alt="${z.name}" onerror="this.src='https://via.placeholder.com/300x180.png?text=No+Image'">
                        <div class="card-body">
                            <h5 class="card-title">${z.name}</h5>
                            <p class="card-text">
                                <strong>Відвідувачі (в рік):</strong> ${z.visitors.toLocaleString()}<br>
                                <strong>Кількість тварин:</strong> ${z.animals}
                            </p>
                        </div>
                        <div class="card-footer bg-transparent border-top-0">
                            <div class="d-flex justify-content-end">
                                <button class="btn btn-outline-primary btn-sm me-2" onclick="editZoo(${z.id})">Редагувати</button>
                                <button class="btn btn-outline-danger btn-sm" onclick="deleteZoo(${z.id})">Видалити</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            zooList.insertAdjacentHTML('beforeend', card);
        });
    } 

    /**
     * Обробляє відправку форми (Додавання або Редагування).
     * (ПОВНІСТЮ ОНОВЛЕНО ДЛЯ POST/PUT)
     */
    async function handleFormSubmit(event) {
        event.preventDefault(); 

        const name = document.getElementById('zooName').value.trim();
        const imageUrl = document.getElementById('zooImage').value.trim();

        if (!name) {
            alert('Назва зоопарку не може бути порожньою!');
            return; 
        }

        const zooData = {
            name: name,
            imageUrl: imageUrl,
            visitors: parseInt(document.getElementById('zooVisitors').value),
            animals: parseInt(document.getElementById('zooAnimals').value)
        };
        
        const id = zooIdField.value;

        let url = API_URL;
        let method = 'POST'; // За замовчуванням - створюємо новий
        
        if (id) {
            // Якщо є ID - це редагування (UPDATE)
            url = `${API_URL}/${id}`;
            method = 'PUT';
        }

        try {
            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(zooData)
            });

            if (!response.ok) throw new Error('Помилка збереження');
            
            // Якщо збереження успішне, перезавантажуємо список з сервера
            await loadZoos(); 
            modal.hide();

        } catch (error) {
            console.error(error);
            alert(error.message);
        }
    }

    /**
     * Очищує поля форми, коли модальне вікно закривається.
     * (ЦЯ ФУНКЦІЯ НЕ ЗМІНИЛАСЬ)
     */
    function clearModalForm() {
        modalTitle.textContent = "Дані про зоопарк";
        form.reset();
        zooIdField.value = '';
    }

    /**
     * Рахує і показує загальну кількість тварин.
     * (ЦЯ ФУНКЦІЯ НЕ ЗМІНИЛАСЬ)
     */
    function calculateTotalAnimals() {
        const total = zoos.reduce((sum, z) => sum + z.animals, 0);
        totalAnimalsEl.textContent = total;
    }

    /**
     * Очищує пошук і оновлює список.
     * (ЦЯ ФУНКЦІЯ НЕ ЗМІНИЛАСЬ)
     */
    function clearSearch() {
        searchInput.value = ''; 
        renderZoos();
    }

    // --- ФУНКЦІЇ ДЛЯ HTML (onclick) ---

    /**
     * Відкриває модальне вікно для редагування.
     * (ЦЯ ФУНКЦІЯ НЕ ЗМІНИЛАСЬ)
     */
    window.editZoo = function(id) {
        const zooToEdit = zoos.find(z => z.id === id);
        if (zooToEdit) {
            modalTitle.textContent = "Редагувати зоопарк";
            zooIdField.value = zooToEdit.id;
            document.getElementById('zooName').value = zooToEdit.name;
            document.getElementById('zooImage').value = zooToEdit.imageUrl;
            document.getElementById('zooVisitors').value = zooToEdit.visitors;
            document.getElementById('zooAnimals').value = zooToEdit.animals;
            modal.show();
        }
    }

    /**
     * Видаляє зоопарк.
     * (ПОВНІСТЮ ОНОВЛЕНО ДЛЯ DELETE)
     */
    window.deleteZoo = async function(id) {
        if (confirm('Ви впевнені, що хочете видалити цей зоопарк?')) {
            try {
                const response = await fetch(`${API_URL}/${id}`, {
                    method: 'DELETE'
                });
                
                if (!response.ok) throw new Error('Помилка видалення');
                
                // Успіх! Перезавантажуємо список
                await loadZoos(); 

            } catch (error) {
                console.error(error);
                alert(error.message);
            }
        }
    }


    // --- 4. "ПІДКЛЮЧЕННЯ" (ОБРОБНИКИ ПОДІЙ) ---
    // (ЦЕЙ БЛОК НЕ ЗМІНИВСЯ)
    form.addEventListener('submit', handleFormSubmit);
    modalElement.addEventListener('hidden.bs.modal', clearModalForm);
    calculateBtn.addEventListener('click', calculateTotalAnimals);
    sortSwitch.addEventListener('change', renderZoos);
    searchForm.addEventListener('submit', (event) => {
        event.preventDefault();
        renderZoos(); 
    });
    searchClearBtn.addEventListener('click', clearSearch);

    
    // --- 5. ПЕРШИЙ ЗАПУСК ---
    // (ЗМІНЕНО)
    // Замість renderZoos(), ми запускаємо завантаження з сервера
    loadZoos();

});