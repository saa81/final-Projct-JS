const animeCards = document.querySelector('.anime_cards'); // контейнер для карточек аниме
const swiperWrapper = document.querySelector('.swiper-wrapper'); // контейнер для слайдов
const searchInput = document.getElementById('searchInput'); // поле ввода для поиска аниме
const genreFilter = document.getElementById('genreFilter'); // селектор для фильтрации по жанрам
const themeToggle = document.getElementById('themeToggle'); // кнопка переключения темы

const BASE_URL = 'https://anilibria.top/api/v1/anime/releases/latest?limit=14'; // базовый URL для API

let allAnimes = []; // массив для хранения всех аниме

//localStorage это встроенный объект в браузере, который позволяет хранить данные в виде пар "ключ-значение" на стороне клиента.
// Он предоставляет простой способ сохранять данные между сессиями, что позволяет веб-приложениям запоминать состояние пользователя, 
// настройки и другую информацию даже после закрытия вкладки или перезагрузки страницы.
// Загружаем избранные аниме из localStorage или создаём пустой массив
let favorites = JSON.parse(localStorage.getItem('favorites')) || []; 

// Устанавливаем тему из localStorage (если нет — светлая по умолчанию)
document.body.className = localStorage.getItem('theme') || 'light'; 
 
// themeToggle?.addEventlistener это безопасный способ добавления обработчика события,
// который не вызовет ошибки, если элемент не найден.
themeToggle?.addEventListener('click', () => {
    const current = document.body.className; // текущая тема
    const newTheme = current === 'light' ? 'dark' : 'light'; // меняем тему
    document.body.className = newTheme; // применяем новую тему
    localStorage.setItem('theme', newTheme); // сохраняем в localStorage
    console.log(`Тема переключена на: ${newTheme}`); // выводим в консоль
});

const showCards = (array) => {
    if (!animeCards) {
        console.error("Не найден элемент с классом 'anime_cards'");
        return;
    }

    animeCards.innerHTML = ''; // очищаем контейнер перед добавлением карточек

    array.forEach(anime => {
        const card = document.createElement('div'); // создаём div карточки
        card.className = 'card_anime'; // задаём класс

        const isFav = favorites.includes(anime.id); // проверяем, в избранном ли аниме

        // Наполняем карточку содержимым
        card.innerHTML = `
            <img class="card_poster" src="https://anilibria.top${anime.poster.src}" alt="poster"> 
            <div class="card_box">
                <h3 class="card_title">${anime.name.main}</h3>
                    <h4 class="card_subTitle">${anime.name.english || ''}</h4>
                    <p class="card_type">${anime.genres[0]?.name || 'Жанр неизвестен'}</p>
                    <p class="card_description">${anime.description || 'Без описания'}</p>
                    <button class="fav_btn">${isFav ? '★ В избранном' : '☆ В избранное'}</button>
                </div>
            `;

        // Обработчик клика на кнопку избранного
        card.querySelector('.fav_btn').addEventListener('click', (e) => {
            e.stopPropagation(); // предотвращаем переход по ссылке
            toggleFavorite(anime.id, e.target); // добавляем/удаляем из избранного
        });

        // При клике на карточку переходим на страницу описания
        card.addEventListener('click', () => {
            window.location.href = `../pages/about_page.html?id=${anime.id}`;
        });

        // Добавляем карточку в контейнер
        animeCards.appendChild(card);
    });
};

// Функция добавления/удаления аниме из избранного
const toggleFavorite = (id, button) => {
    if (favorites.includes(id)) {
        favorites = favorites.filter(favId => favId !== id); // удаляем из массива избранного
        button.textContent = '☆ В избранное'; // обновляем текст кнопки
    } else {
        favorites.push(id); // добавляем в массив избранного
        button.textContent = '★ В избранном'; // обновляем текст кнопки
    }
    localStorage.setItem('favorites', JSON.stringify(favorites)); // сохраняем в localStorage
};

// Функция отображения слайдера Swiper
const showSwiper = (array) => {
    if (!swiperWrapper) {
        console.log("Не найден элемент с классом 'swiper-wrapper'");
        return;
    }

    swiperWrapper.innerHTML = ''; // очищаем слайды

    // Показываем первые 5 аниме в слайдере
    array.slice(0, 5).forEach(anime => {
        const slide = document.createElement('div'); // создаём div слайда
        slide.className = 'swiper-slide'; // класс слайда Swiper
        slide.innerHTML = `
            <img src="https://anilibria.top${anime.poster.src}" alt="${anime.name.main}" style="width:100%; border-radius:12px;">
            <h4 style="text-align:center">${anime.name.main}</h4>
        `;
        swiperWrapper.appendChild(slide); // добавляем слайд в обёртку
    });

    // Инициализация Swiper после вставки слайдов
    new Swiper('.swiper-container', {
        loop: true, // зацикливание
        pagination: {
            el: '.swiper-pagination', // пагинация
        },
        autoplay: {
            delay: 3000, // автопрокрутка каждые 3 секунды
        },
    });
};

// Асинхронная функция получения данных по URL
// async - это ключевое слово, которое используется для объявления асинхронной функции. 
// Асинхронные функции позволяют использовать оператор await внутри себя, что упрощает работу с промисами и асинхронными операциями.
// await - это оператор, который используется внутри асинхронной функции для ожидания завершения промиса.
// promise - это объект, представляющий результат асинхронной операции.
//  Он может находиться в одном из трёх состояний: ожидание (pending),
//  выполнено (fulfilled) или отклонено (rejected).
const fetchData = async (url) => {
    try {
        const response = await fetch(url); // запрос
        const data = await response.json(); // преобразование в JSON
        return data; // возврат данных
    } catch (error) {
        console.log('Ошибка при загрузке:', error); // обработка ошибки
    }
};

// Применение фильтрации по поиску и жанру
const applyFilters = () => {
    const searchTerm = searchInput.value.toLowerCase(); // значение из поля поиска
    const selectedGenre = genreFilter.value; // выбранный жанр

    // Фильтрация массива аниме
    const filtered = allAnimes.filter(anime => {
        const matchName = anime.name.main.toLowerCase().includes(searchTerm); // совпадение по имени
        const matchGenre = selectedGenre === '' || anime.genres.some(g => g.name === selectedGenre); // совпадение по жанру
        return matchName && matchGenre; // оба условия должны быть выполнены
    });

    showCards(filtered); // отображаем отфильтрованные карточки
};

// ?.addEventlistener это безопасный способ добавления обработчика события,
// который не вызовет ошибки, если элемент не найден.
// Обработчик ввода в поле поиска
searchInput?.addEventListener('input', applyFilters);

// Обработчик изменения жанра в выпадающем списке
genreFilter?.addEventListener('change', applyFilters);

// DomContentLoaded - это событие, которое срабатывает, 
// когда весь HTML-документ был полностью загружен и разобран,
// Запуск приложения при загрузке страницы
document.addEventListener('DOMContentLoaded', async () => {
    const data = await fetchData(BASE_URL); // получаем данные с API
    if (data) {
        allAnimes = data; // сохраняем все аниме
        showCards(allAnimes); // отображаем карточки
        showSwiper(allAnimes); // запускаем слайдер
    }
});