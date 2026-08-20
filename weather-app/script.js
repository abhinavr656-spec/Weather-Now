// Weather Application JavaScript

// API Key - Get your free key from OpenWeatherMap (https://openweathermap.org/api)
// Replace the placeholder below with your actual API key
const API_KEY = "YOUR_API_KEY_HERE"; // <-- IMPORTANT: Get your free API key from OpenWeatherMap

// DOM Elements
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('error-message');
const weatherCard = document.getElementById('weather-card');
const initialState = document.getElementById('initial-state');
const recentSearchesList = document.querySelector('.recent-list');
const themeToggle = document.querySelector('.theme-toggle');

// Weather elements
const cityNameEl = document.getElementById('city-name');
const countryEl = document.getElementById('country');
const dateEl = document.getElementById('date');
const temperatureEl = document.getElementById('temperature');
const weatherConditionEl = document.getElementById('weather-condition');
const weatherIconEl = document.getElementById('weather-icon');
const feelsLikeEl = document.getElementById('feels-like');
const humidityEl = document.getElementById('humidity');
const windSpeedEl = document.getElementById('wind-speed');
const visibilityEl = document.getElementById('visibility');
const pressureEl = document.getElementById('pressure');
const sunriseEl = document.getElementById('sunrise');
const sunsetEl = document.getElementById('sunset');

// State
let recentSearches = [];
const storedSearches = localStorage.getItem('recentSearches');
if (storedSearches) {
    try {
        recentSearches = JSON.parse(storedSearches);
    } catch (e) {
        console.warn('Failed to parse recent searches from localStorage', e);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    try {
        // Load recent searches
        displayRecentSearches();

        // Event listeners
        searchBtn.addEventListener('click', handleSearch);
        cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleSearch();
        });
        themeToggle.addEventListener('click', toggleTheme);

        // Log successful initialization
        console.log('WeatherNow application initialized successfully');
    } catch (initError) {
        console.error('Failed to initialize WeatherNow application:', initError);
        // Show error to user if possible
        if (errorMessage) {
            showError('Application initialization failed. Please refresh the page.');
        }
    }
});

// Global error handler for uncaught exceptions
window.addEventListener('error', (e) => {
    console.error('Uncaught JavaScript error:', e.error);
    showError('An unexpected error occurred. Please refresh the page.');
});

// Handle search
async function handleSearch() {
    const city = cityInput.value.trim();

    if (!city) {
        showError('Please enter a city name.');
        return;
    }

    // Clear previous error and loading states
    hideError();
    showLoading();
    hideWeatherCard();
    showInitialState(false);

    try {
        const weatherData = await getWeather(city);
        if (weatherData) {
            displayWeather(weatherData);
            addToRecentSearches(city);
            hideLoading();
            showWeatherCard();
            updateBackground(weatherData.weather[0].main.toLowerCase());
        }
    } catch (error) {
        console.error('Error fetching weather:', error);
        showError('Unable to fetch weather data. Please try again.');
        hideLoading();
        showInitialState(true);
    }
}

// Fetch weather data from API
async function getWeather(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('City not found');
            } else {
                throw new Error('API error');
            }
        }
        return await response.json();
    } catch (error) {
        throw error;
    }
}

// Display weather data
function displayWeather(data) {
    cityNameEl.textContent = data.name;
    countryEl.textContent = data.sys.country;
    dateEl.textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    temperatureEl.textContent = `${Math.round(data.main.temp)}°C`;
    weatherConditionEl.textContent = capitalizeFirstLetter(data.weather[0].description);
    weatherIconEl.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
    weatherIconEl.alt = data.weather[0].description;

    feelsLikeEl.textContent = `${Math.round(data.main.feels_like)}°C`;
    humidityEl.textContent = `${data.main.humidity}%`;
    windSpeedEl.textContent = `${(data.wind.speed * 3.6).toFixed(1)} km/h`; // Convert m/s to km/h
    visibilityEl.textContent = `${(data.visibility / 1000).toFixed(1)} km`;
    pressureEl.textContent = `${data.main.pressure} hPa`;

    // Sunrise and sunset
    const sunriseTime = new Date(data.sys.sunrise * 1000);
    const sunsetTime = new Date(data.sys.sunset * 1000);
    sunriseEl.textContent = sunriseTime.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    sunsetEl.textContent = sunsetTime.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

// Update background based on weather condition
function updateBackground(condition) {
    // Remember if dark mode is active
    const isDarkMode = document.body.classList.contains('dark-mode');

    // Remove all weather-related classes (preserve dark-mode and others)
    document.body.className = isDarkMode ? 'dark-mode' : '';

    // Add appropriate weather class based on condition
    if (condition.includes('clear')) {
        document.body.classList.add('clear');
    } else if (condition.includes('cloud')) {
        document.body.classList.add('clouds');
    } else if (condition.includes('rain') || condition.includes('drizzle')) {
        document.body.classList.add('rain');
    } else if (condition.includes('snow')) {
        document.body.classList.add('snow');
    } else if (condition.includes('thunderstorm')) {
        document.body.classList.add('thunderstorm');
    } else if (condition.includes('mist') || condition.includes('fog') || condition.includes('haze')) {
        document.body.classList.add('mist');
    } else {
        // Default fallback
        document.body.classList.add('clouds');
    }
}

// Show loading state
function showLoading() {
    loading.style.display = 'flex';
}

// Hide loading state
function hideLoading() {
    loading.style.display = 'none';
}

// Show weather card
function showWeatherCard() {
    weatherCard.style.display = 'block';
}

// Hide weather card
function hideWeatherCard() {
    weatherCard.style.display = 'none';
}

// Show initial state
function showInitialState(show) {
    initialState.style.display = show ? 'flex' : 'none';
}

// Hide initial state
function hideInitialState() {
    initialState.style.display = 'none';
}

// Show error message
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
}

// Hide error message
function hideError() {
    errorMessage.style.display = 'none';
}

// Add city to recent searches
function addToRecentSearches(city) {
    // Avoid duplicates
    if (recentSearches.includes(city)) {
        // Remove existing to move to top
        recentSearches = recentSearches.filter(item => item !== city);
    }

    // Add to beginning
    recentSearches.unshift(city);

    // Keep only last 5 searches
    if (recentSearches.length > 5) {
        recentSearches.pop();
    }

    // Save to localStorage
    localStorage.setItem('recentSearches', JSON.stringify(recentSearches));

    // Display updated list
    displayRecentSearches();
}

// Display recent searches
function displayRecentSearches() {
    recentSearchesList.innerHTML = '';

    if (recentSearches.length === 0) {
        recentSearchesList.innerHTML = '<p class="no-recent">No recent searches</p>';
        return;
    }

    recentSearches.forEach(function(city) {
        const btn = document.createElement('button');
        btn.className = 'recent-btn';
        btn.textContent = city;
        btn.addEventListener('click', function() {
            cityInput.value = city;
            handleSearch();
        });
        recentSearchesList.appendChild(btn);
    });
}

// Toggle theme
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    // Change icon based on theme
    const icon = themeToggle.querySelector('i');
    if (document.body.classList.contains('dark-mode')) {
        icon.classList.replace('fa-moon', 'fa-sun');
    } else {
        icon.classList.replace('fa-sun', 'fa-moon');
    }
}

// Helper function to capitalize first letter
function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}