// Connecting frontend to live backend
const BACKEND_URL = "https://movie-review-web-app.onrender.com";
const TMDB_API_KEY = "823a2eaa43dc0c3073b1831bfacb0533";
const IMAGE_BASE = "https://image.tmdb.org/t/p/w500";

const qs = new URLSearchParams(window.location.search);
const movieId = qs.get("id");

const loadingEl = document.getElementById("loading");
const detailsEl = document.getElementById("movieDetails");
const errorEl = document.getElementById("error");
const backBtn = document.getElementById("backBtn");
const reviewForm = document.getElementById("reviewForm");
const reviewsList = document.getElementById("reviewsList");
const noReviewsMsg = document.getElementById("noReviewsMsg");

backBtn.addEventListener("click", () => window.history.back());

if (!movieId) {
  showError("No movie selected.");
} else {
  fetchMovieDetails(movieId).then(() => fetchReviews());
}

function showError(msg) {
  loadingEl.style.display = "none";
  detailsEl.style.display = "none";
  errorEl.style.display = "block";
  errorEl.textContent = msg;
}

function formatDate(dateStr) {
  if (!dateStr) return "Unknown";
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return dateStr;
  }
}

/* ========= FETCH MOVIE DETAILS ========= */
async function fetchMovieDetails(id) {
  loadingEl.style.display = "block";
  detailsEl.style.display = "none";
  errorEl.style.display = "none";

  try {
    const res = await fetch(
      `https://api.themoviedb.org/3/movie/${id}?api_key=${TMDB_API_KEY}&language=en-US`
    );

    if (!res.ok) throw new Error("Movie not found.");

    const movie = await res.json();

    document.getElementById("title").textContent =
      movie.title || movie.name || "Untitled";
    document.getElementById("release").textContent =
      `Release: ${formatDate(movie.release_date)}`;
    document.getElementById("overview").textContent =
      movie.overview || "No synopsis available.";

    const posterImg = document.getElementById("posterImg");
    if (movie.poster_path) {
      posterImg.src = IMAGE_BASE + movie.poster_path;
      posterImg.alt = `${movie.title} poster`;
    } else {
      posterImg.src = "assets/no-poster.png";
      posterImg.alt = "No poster";
    }

    loadingEl.style.display = "none";
    detailsEl.style.display = "block";
    detailsEl.classList.add("fade-in");

    // Save movie title for reviews
    window.currentMovieTitle = movie.title || movie.name || "Untitled";

  } catch (err) {
    showError(err.message);
  }
}

/* ========= FETCH EXISTING REVIEWS ========= */
async function fetchReviews() {
  try {
    const res = await fetch(`${BACKEND_URL}/api/reviews/${movieId}`);
    if (!res.ok) throw new Error("Failed to load reviews");

    const reviews = await res.json();
    reviewsList.innerHTML = ""; // clear previous reviews

    if (reviews.length === 0) {
      noReviewsMsg.style.display = "block"; // show placeholder
    } else {
      noReviewsMsg.style.display = "none"; // hide placeholder
      reviews.forEach((r) => {
        displayReview({
          user: r.username,
          text: r.text,
          date: new Date(r.createdAt).toLocaleString(),
        });
      });
    }
  } catch (err) {
    console.error("Error loading reviews:", err);
  }
}

/* ========= DISPLAY REVIEW IN DOM ========= */
function displayReview(review) {
  noReviewsMsg.style.display = "none"; // hide placeholder if visible

  const reviewDiv = document.createElement("div");
  reviewDiv.classList.add("review", "fade-in");

  reviewDiv.innerHTML = `
    <strong>${review.user}</strong> 
    <span style="color:#888; font-size:12px;">(${review.date})</span>
    <p>${review.text}</p>
  `;

  reviewsList.prepend(reviewDiv);
}

/* ========= REVIEW FORM SUBMISSION ========= */
reviewForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("username").value.trim();
  const reviewText = document.getElementById("reviewText").value.trim();

  if (!username || !reviewText) {
    alert("Please enter both name and review.");
    return;
  }

  const newReview = {
    movieId,
    movieTitle: window.currentMovieTitle,
    username,
    text: reviewText,
  };

  try {
    const res = await fetch(`${BACKEND_URL}/api/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newReview),
    });

    if (!res.ok) throw new Error("Failed to save review");

    const savedReview = await res.json();

    displayReview({
      user: savedReview.username,
      text: savedReview.text,
      date: new Date(savedReview.createdAt).toLocaleString(),
    });

    reviewForm.reset();
  } catch (err) {
    alert("Error submitting review: " + err.message);
  }
});