const API_URL = 'http://localhost:3000/movies';

const movieListDiv = document.getElementById('movie-list');
const searchInput = document.getElementById('search-input');
const form = document.getElementById('add-movie-form');
let allMovies = [];

function renderMovies(moviesToDisplay) {
  movieListDiv.innerHTML = '';
  
  if (moviesToDisplay.length === 0) {
    movieListDiv.innerHTML = '<div class="no-movies">No movies found matching your criteria.</div>';
    return;
  }
  
  moviesToDisplay.forEach(movie => {
    const movieElement = document.createElement('div');
    movieElement.classList.add('movie-item');
    
   
    movieElement.innerHTML = `
      <div class="movie-info">
        <strong>${movie.title}</strong>
        <p>${movie.year} • ${movie.genre}</p>
      </div>
      <div class="movie-actions">
        <button class="edit-btn">Edit</button>
        <button class="delete-btn">Delete</button>
      </div>
    `;
    

    const editBtn = movieElement.querySelector('.edit-btn');
    const deleteBtn = movieElement.querySelector('.delete-btn');
    
    editBtn.addEventListener('click', () => {
      editMoviePrompt(movie.id, movie.title, movie.year, movie.genre);
    });
    
    deleteBtn.addEventListener('click', () => {
      deleteMovie(movie.id);
    });
    
    movieListDiv.appendChild(movieElement);
  });
}


function fetchMovies() {
  fetch(API_URL)
    .then(response => response.json())
    .then(movies => {
      allMovies = movies;
      renderMovies(allMovies);
    })
    .catch(error => {
      console.error('Error fetching movies:', error);
      movieListDiv.innerHTML = '<div class="no-movies">Unable to connect to server. Make sure JSON Server is running.</div>';
    });
}


searchInput.addEventListener('input', function() {
  const searchTerm = searchInput.value.toLowerCase();
  
  const filteredMovies = allMovies.filter(movie => {
    const titleMatch = movie.title.toLowerCase().includes(searchTerm);
    const genreMatch = movie.genre.toLowerCase().includes(searchTerm);
    return titleMatch || genreMatch;
  });
  
  renderMovies(filteredMovies);
});


form.addEventListener('submit', function(event) {
  event.preventDefault();
  
  const newMovie = {
    title: document.getElementById('title').value,
    genre: document.getElementById('genre').value,
    year: parseInt(document.getElementById('year').value)
  };
  
  fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newMovie),
  })
    .then(response => {
      if (!response.ok) throw new Error('Failed to add movie');
      return response.json();
    })
    .then(() => {
      form.reset();
      fetchMovies();
    })
    .catch(error => console.error('Error adding movie:', error));
});


function editMoviePrompt(id, currentTitle, currentYear, currentGenre) {
  const newTitle = prompt('Enter new Title:', currentTitle);
  if (newTitle === null) return; // User clicked cancel
  
  const newYearStr = prompt('Enter new Year:', currentYear);
  if (newYearStr === null) return; // User clicked cancel
  
  const newGenre = prompt('Enter new Genre:', currentGenre);
  if (newGenre === null) return; // User clicked cancel
  

  if (newTitle.trim() && newYearStr && newGenre.trim()) {
    const updatedMovie = {
      id: id,
      title: newTitle.trim(),
      year: parseInt(newYearStr),
      genre: newGenre.trim()
    };
    updateMovie(id, updatedMovie);
  } else {
    alert('All fields are required!');
  }
}

function updateMovie(movieId, updatedMovieData) {
  fetch(`${API_URL}/${movieId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updatedMovieData),
  })
    .then(response => {
      if (!response.ok) throw new Error('Failed to update movie');
      return response.json();
    })
    .then(() => {
      fetchMovies(); // Refresh the list
    })
    .catch(error => {
      console.error('Error updating movie:', error);
      alert('Failed to update movie. Please try again.');
    });
}

// DELETE operation
function deleteMovie(movieId) {
  if (!confirm('Are you sure you want to delete this movie?')) return;
  
  fetch(`${API_URL}/${movieId}`, {
    method: 'DELETE',
  })
    .then(response => {
      if (!response.ok) throw new Error('Failed to delete movie');
      fetchMovies(); // Refresh the list
    })
    .catch(error => {
      console.error('Error deleting movie:', error);
      alert('Failed to delete movie. Please try again.');
    });
}

fetchMovies();