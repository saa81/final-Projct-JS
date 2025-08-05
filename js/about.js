const animeInfo  = document.querySelector('.anime_info')

let animeList = [];

const showAnimeInfo = async () => {
  const params = new URLSearchParams(window.location.search);
  const animeId = +params.get('id');
  if (!animeId) {
    animeInfo.innerHTML = '<p>Аниме не найдено</p>';
    return;
  }

  try{
    const response = await fetch('https://anilibria.top/api/v1/anime/releases/latest?limit=14');     
    
    if (!response.ok) {
      throw new Error('Не удалось загрузить данные аниме');
    }
    const data = await response.json();
    animeList = data;

    const selectedAnime = animeList.find(anime => anime.id === animeId);

    if (!selectedAnime) {
      animeInfo.innerHTML = '<p>Аниме не найдено</p>';
      return;
    }

    animeInfo.innerHTML =  `
            <div class="anime_detail">
                <img src="https://anilibria.top${selectedAnime.poster.src}" alt="poster">
                <h3>${selectedAnime.name.main}</h3>  <!-- Название на русском -->
                <h4>${selectedAnime.name.english}</h4>  <!-- Название на английском -->
                <p><strong>Жанры:</strong> ${selectedAnime.genres.map(g => g.name).join(', ')}</p>  <!-- Список жанров -->
                <p><strong>Описание:</strong> ${selectedAnime.description}</p>  <!-- Описание аниме -->
                <p><strong>Год:</strong> ${selectedAnime.year}</p>  <!-- Год выпуска -->
            </div>
            <div class="anime_buttons">
                <!-- Кнопка для возврата на главную страницу -->
                <button class="back_button" onclick="window.location.href = 'main_page.html';">← Назад на главную</button>

                <!-- Кнопка "в избранное" (функциональность пока не реализована) -->
                <button class="fav_button">⭐ В избранное</button>
            </div>
        `;
  } catch (error) {
    console.error('Ошибка при получении аниме: ', error);
    animeInfo.innerHTML = '<p>Произошла ошибка при загрузке данных</p>';
    
  }
};

showAnimeInfo();

// document.addEventListener('DOMContentLoaded', showAnimeInfo)