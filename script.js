// Replace DEMO_KEY with your own NASA API key from https://api.nasa.gov/
const API_KEY = 'DEMO_KEY'; 
const API_URL = 'https://api.nasa.gov/planetary/apod';

document.addEventListener('DOMContentLoaded', () => {
    // Generate twinkling star background
    createStars();

    const datePicker = document.getElementById('date-picker');
    const today = getTodayFormatted();
    
    // Limits the date picker to the current day as APOD starts at this max date
    datePicker.max = today;
    datePicker.value = today;

    const searchBtn = document.getElementById('search-btn');
    searchBtn.addEventListener('click', () => {
        const selectedDate = datePicker.value;
        const useHD = document.getElementById('hd-toggle').checked;
        if(selectedDate) {
            fetchAPOD(selectedDate, useHD);
        }
    });

    // Initial Fetch for the current APOD
    fetchAPOD(today, false);

    // Modal Interaction Logic
    const modal = document.getElementById('image-modal');
    const closeBtn = document.querySelector('.close-btn');

    closeBtn.addEventListener('click', () => closeModal(modal));

    modal.addEventListener('click', (e) => {
        if(e.target === modal) {
            closeModal(modal);
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('show')) {
            closeModal(modal);
        }
    });
});

/**
 * Returns today's date formatted as YYYY-MM-DD
 */
function getTodayFormatted() {
    const today = new Date();
    // Use local time, adjust offset if necessary
    const offset = today.getTimezoneOffset()
    today.setMinutes(today.getMinutes() - offset)
    return today.toISOString().split('T')[0];
}

/**
 * Fetch Data from NASA's APOD API
 */
async function fetchAPOD(date, hd) {
    const resultContainer = document.getElementById('result-container');
    const content = document.getElementById('content');
    const loader = document.getElementById('loader');

    // Display Loader, hide old content temporarily
    resultContainer.classList.remove('hidden');
    content.classList.add('hidden');
    loader.classList.remove('hidden');
    content.classList.remove('fade-in');

    try {
        const response = await fetch(`${API_URL}?api_key=${API_KEY}&date=${date}`);
        const data = await response.json();

        if(response.ok) {
            displayData(data, hd);
        } else {
            showError(data.msg || "There was an error fetching the astronomical data.");
        }
    } catch (error) {
        showError("Failed to connect to the NASA API. Check your internet connection.");
        console.error("APOD Fetch Error:", error);
    } finally {
        loader.classList.add('hidden');
    }
}

/**
 * Renders the fetched data correctly on the DOM
 */
function displayData(data, hd) {
    const content = document.getElementById('content');
    const title = document.getElementById('apod-title');
    const dateText = document.getElementById('apod-date');
    const explanation = document.getElementById('apod-explanation');
    const mediaContainer = document.getElementById('media-container');

    title.textContent = data.title;
    
    // Format Display Date nicely (e.g. Wednesday, April 10, 2026)
    const dateObj = new Date(data.date);
    const offset = dateObj.getTimezoneOffset();
    dateObj.setMinutes(dateObj.getMinutes() + offset); // Fix potential off-by-one errors with timezone
    
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateText.textContent = dateObj.toLocaleDateString(undefined, options);
    
    explanation.textContent = data.explanation;

    // Reset Media Layout
    mediaContainer.innerHTML = '';
    
    // Choose correct quality
    const targetUrl = hd ? (data.hdurl || data.url) : data.url;

    if (data.media_type === 'video') {
        // If the APOD is a video (often YouTube)
        const iframe = document.createElement('iframe');
        iframe.src = targetUrl;
        iframe.frameBorder = '0';
        iframe.allow = 'autoplay; encrypted-media';
        iframe.allowFullscreen = true;
        
        mediaContainer.style.cursor = 'default';
        mediaContainer.appendChild(iframe);
        mediaContainer.onclick = null; // No modal for iframe
    } else {
        // If the APOD is an image
        const img = document.createElement('img');
        img.src = targetUrl;
        img.alt = data.title || "Astronomy Image";
        img.loading = "lazy";
        
        mediaContainer.style.cursor = 'zoom-in';
        mediaContainer.appendChild(img);

        // Map Fullscreen view on Click
        mediaContainer.onclick = () => {
            const modal = document.getElementById('image-modal');
            const modalImg = document.getElementById('full-image');
            modalImg.src = data.hdurl || data.url; // prioritize true HD in modal view
            modalImg.alt = data.title;
            modal.classList.add('show');
            document.body.style.overflow = "hidden"; // Prevent scrolling when modal is open
        };
    }

    // Unhide and animated content back in
    content.classList.remove('hidden');
    
    // Small hack to restart CSS animation 
    void content.offsetWidth;
    content.classList.add('fade-in');
}

/**
 * Handle display of error messages
 */
function showError(message) {
    const content = document.getElementById('content');
    const mediaContainer = document.getElementById('media-container');
    
    document.getElementById('apod-title').textContent = "Connection Issues in Space 🛰️";
    document.getElementById('apod-date').textContent = "Data unavailable";
    document.getElementById('apod-explanation').textContent = message;
    mediaContainer.innerHTML = '';
    mediaContainer.style.cursor = 'default';
    mediaContainer.onclick = null;
    
    content.classList.remove('hidden');
    void content.offsetWidth;
    content.classList.add('fade-in');
}

/**
 * Auxiliary Method: Close Modal
 */
function closeModal(modal) {
    modal.classList.remove('show');
    document.body.style.overflow = "auto";
}

/**
 * Background Effect generator
 */
function createStars() {
    const starContainer = document.getElementById('star-container');
    const numStars = 150; // Total count of rendered stars

    for (let i = 0; i < numStars; i++) {
        const star = document.createElement('div');
        star.classList.add('star');
        
        // Ensure random positioning across full viewport width/height
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        
        // Random sizes for depth effect
        const size = Math.random() * 2.5 + 0.5;
        
        const duration = Math.random() * 3 + 2; // Sparkle duration
        const delay = Math.random() * 3; // Animation start offset

        star.style.left = `${x}vw`;
        star.style.top = `${y}vh`;
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.animationDuration = `${duration}s`;
        star.style.animationDelay = `${delay}s`;

        starContainer.appendChild(star);
    }
}
