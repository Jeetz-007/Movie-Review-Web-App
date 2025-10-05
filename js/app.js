
import { reviews } from './reviews.js';

document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('reviews');

  reviews.forEach((review, index) => {
    const article = document.createElement('article');
    article.classList.add('review');
    if (index % 2 !== 0) article.classList.add('reverse');

    article.innerHTML = `
      <div class="review-text">
        <h2>${review.title} (${review.year})</h2>
        <p class="short-review">${review.review}</p>
        <p class="full-review">${review.fullReview}</p>
        <button class="read-more-btn">Read More</button>
        <p>⭐ Rating: ${review.rating}/10</p>
        <p>Reviewed by - ${review.author}</p>
      </div>
      <div class="review-image">
        <img src="${review.poster}" alt="${review.title} Poster" class="poster">
      </div>
    `;

    container.appendChild(article);

    // animation delay
    setTimeout(() => article.classList.add('show'), index * 300);

    // toggle logic (now inside loop)
    const readMoreBtn = article.querySelector('.read-more-btn');
    const shortReview = article.querySelector('.short-review');
    const fullReview = article.querySelector('.full-review');

    readMoreBtn.addEventListener('click', () => {
    const isExpanded = fullReview.classList.contains('show');

    if (isExpanded) {
        fullReview.classList.remove('show');
        shortReview.classList.remove('hide');
        readMoreBtn.textContent = 'Read More';
    } else {
        fullReview.classList.add('show');
        shortReview.classList.add('hide');
        readMoreBtn.textContent = 'Read Less';
    }
});

  });
});

