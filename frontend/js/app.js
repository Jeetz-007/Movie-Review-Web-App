const API_KEY = '823a2eaa43dc0c3073b1831bfacb0533';
const BASE_URL = 'https://api.themoviedb.org/3' ;
const IMG_PATH = 'https://image.tmdb.org/t/p/w500';
const FALLBACK_IMG = 'https://via.placeholder.com/500x750?text=No+Image';

// DOM Elements
const searchInput = document.getElementById('search');
const searchBtn = document.getElementById('searchBtn');
const reviewResults = document.getElementById('review-results');

// Loading initial data
document.addEventListener('DOMContentLoaded', () => {
  loadPopularMovies(); // Load initial popular movies

  // Preventing from reloading page when pressing Enter
  const form = document.querySelector('.form form');
  if (form) {
    form.addEventListener('submit', e => e.preventDefault());
  }
});

// Search button 
searchBtn.addEventListener('click', e => {
  e.preventDefault();

  const query = searchInput.value.trim();
  if (query) {
    searchMovies(query);
  } else {
    reviewResults.innerHTML = `<p style="color:white;text-align:center;">Please enter a movie name!</p>`;
  }
});

// Loading popular movies initially
async function loadPopularMovies(page = 1) {
  reviewResults.innerHTML = `<p style="color:white;text-align:center;">Loading movies...</p>`;

  try {
    const res = await fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}&language=en-US&page=${page}`);
    const data = await res.json();
    reviewResults.innerHTML = `<h2 style="color:#ffcc00; width:100%; text-align:center;">Popular Movies 🔥</h2>`;
    renderMovies(data.results);
  } catch (err) {
    console.error(err);
    reviewResults.innerHTML = `<p style="color:white;text-align:center;">Failed to load movies 😢</p>`;
  }
}

// Searching for a movie
async function searchMovies(query) {
  reviewResults.innerHTML = `<p style="color:white;text-align:center;">Loading movies...</p>`;

  try {
    const res = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&language=en-US&query=${query}`);
    const data = await res.json();
    if (!data.results || data.results.length === 0) {
      renderNoResults();
    } else {
      reviewResults.innerHTML = `
        <h2 style="color:white; width:100%; text-align:center;">
          <button id="backBtn" style="display:block;margin:10px auto 25px auto;padding:8px 16px;background:#ffcc00;color:black;font-weight:bold;border:none;border-radius:5px;cursor:pointer;">
            🔙 Back to Popular
          </button>
          Search results for: <span style="color:#ffcc00;">${query}</span>
        </h2>
      `;
      renderMovies(data.results);

      document.getElementById('backBtn').addEventListener('click',()=> loadPopularMovies(1));
    }
  } catch (error) {
    console.error(error);
    reviewResults.innerHTML = `<p style="color:white;text-align:center;">Search failed. Try again later.</p>`;
  }
}

// Rendering movie cards
function renderMovies(movies) {

  movies.forEach(movie => {
    const { title, overview, poster_path, vote_average, release_date,id } = movie;

    const resultDiv = document.createElement('div');
    resultDiv.classList.add('search-result');


    resultDiv.innerHTML = `
      <a href="./movie.html?id=${id}" class="movie-link">
      <article class="review-card">
        <img src="${poster_path ? IMG_PATH + poster_path : FALLBACK_IMG}" 
             alt="${title} Poster" 
             class="movie-poster">
        <div class="review-content">
          <h2 style="color:#ffcc00">${title} (${release_date ? release_date.split('-')[0] : 'N/A'})</h2>
          <p class="full-review">${overview || 'No full review available.'}</p>
          <p class="rating">⭐ Rating: ${vote_average ? vote_average.toFixed(1) : 'N/A'}/10</p>
        </div>
      </article>
      </a>
    `;

    reviewResults.appendChild(resultDiv);
  });
}

// Handling no search results
function renderNoResults() {
  reviewResults.innerHTML = `
    <article class="review-card">
      <div class="review-content">
        <h2>Movie not found 😢</h2>
        <p>Try searching for another title.</p>
        <p>Maybe check for typos 😲</p>
      </div>
    </article>
  `;
}
