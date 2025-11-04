// delivery-calculator.js

// Distance matrix (approximate distances in km between cities)
const distanceMatrix = {
  'new-york': {
    'new-york': 0,
    'los-angeles': 3944,
    'chicago': 1145,
    'london': 5571,
    'paris': 5837,
    'tokyo': 10838,
    'sydney': 16014,
    'dubai': 11020
  },
  'los-angeles': {
    'new-york': 3944,
    'los-angeles': 0,
    'chicago': 2808,
    'london': 8781,
    'paris': 9105,
    'tokyo': 8806,
    'sydney': 12051,
    'dubai': 13420
  },
  'chicago': {
    'new-york': 1145,
    'los-angeles': 2808,
    'chicago': 0,
    'london': 6355,
    'paris': 6670,
    'tokyo': 10130,
    'sydney': 14800,
    'dubai': 11580
  },
  'london': {
    'new-york': 5571,
    'los-angeles': 8781,
    'chicago': 6355,
    'london': 0,
    'paris': 344,
    'tokyo': 9584,
    'sydney': 17015,
    'dubai': 5476
  },
  'paris': {
    'new-york': 5837,
    'los-angeles': 9105,
    'chicago': 6670,
    'london': 344,
    'paris': 0,
    'tokyo': 9715,
    'sydney': 16965,
    'dubai': 5243
  },
  'tokyo': {
    'new-york': 10838,
    'los-angeles': 8806,
    'chicago': 10130,
    'london': 9584,
    'paris': 9715,
    'tokyo': 0,
    'sydney': 7823,
    'dubai': 7960
  },
  'sydney': {
    'new-york': 16014,
    'los-angeles': 12051,
    'chicago': 14800,
    'london': 17015,
    'paris': 16965,
    'tokyo': 7823,
    'sydney': 0,
    'dubai': 12015
  },
  'dubai': {
    'new-york': 11020,
    'los-angeles': 13420,
    'chicago': 11580,
    'london': 5476,
    'paris': 5243,
    'tokyo': 7960,
    'sydney': 12015,
    'dubai': 0
  }
};

// City names for display
const cityNames = {
  'new-york': 'New York, USA',
  'los-angeles': 'Los Angeles, USA',
  'chicago': 'Chicago, USA',
  'london': 'London, UK',
  'paris': 'Paris, France',
  'tokyo': 'Tokyo, Japan',
  'sydney': 'Sydney, Australia',
  'dubai': 'Dubai, UAE'
};

// Service type multipliers (hours per 1000km)
const serviceTypes = {
  'express': {
    name: 'Express',
    hoursPerThousandKm: 24,
    baseHours: 12
  },
  'standard': {
    name: 'Standard',
    hoursPerThousandKm: 48,
    baseHours: 24
  },
  'economy': {
    name: 'Economy',
    hoursPerThousandKm: 72,
    baseHours: 48
  }
};

let countdownInterval;

// Form submission handler
document.getElementById('deliveryForm').addEventListener('submit', function(e) {
  e.preventDefault();
  
  const origin = document.getElementById('origin').value;
  const destination = document.getElementById('destination').value;
  const service = document.getElementById('service').value;
  const weight = parseFloat(document.getElementById('weight').value);
  
  if (!origin || !destination || !service || !weight) {
    alert('Please fill in all fields');
    return;
  }
  
  if (origin === destination) {
    alert('Origin and destination cannot be the same');
    return;
  }
  
  calculateDeliveryTime(origin, destination, service, weight);
});

function calculateDeliveryTime(origin, destination, service, weight) {
  // Get distance
  const distance = distanceMatrix[origin][destination];
  
  // Calculate delivery time based on distance and service type
  const serviceInfo = serviceTypes[service];
  const travelHours = (distance / 1000) * serviceInfo.hoursPerThousandKm;
  const totalHours = Math.ceil(travelHours + serviceInfo.baseHours);
  
  // Add extra time for heavy packages
  let adjustedHours = totalHours;
  if (weight > 50) {
    adjustedHours += 24; // Add 1 day for heavy packages
  } else if (weight > 20) {
    adjustedHours += 12; // Add 12 hours for medium-heavy packages
  }
  
  // Calculate arrival date
  const now = new Date();
  const arrivalDate = new Date(now.getTime() + adjustedHours * 60 * 60 * 1000);
  
  // Display results
  displayResults(origin, destination, service, distance, adjustedHours, arrivalDate);
  
  // Start countdown
  startCountdown(arrivalDate);
  
  // Animate progress bar
  animateProgressBar();
}

function displayResults(origin, destination, service, distance, hours, arrivalDate) {
  const resultsDiv = document.getElementById('results');
  
  // Update result values
  document.getElementById('route').textContent = 
    `${cityNames[origin]} → ${cityNames[destination]}`;
  document.getElementById('serviceType').textContent = serviceTypes[service].name;
  document.getElementById('deliveryTime').textContent = formatHours(hours);
  document.getElementById('arrivalDate').textContent = formatDate(arrivalDate);
  document.getElementById('distance').textContent = `${distance.toLocaleString()} km`;
  
  // Show results
  resultsDiv.style.display = 'block';
  
  // Smooth scroll to results
  resultsDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function formatHours(hours) {
  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;
  
  if (days === 0) {
    return `${remainingHours} hours`;
  } else if (remainingHours === 0) {
    return `${days} ${days === 1 ? 'day' : 'days'}`;
  } else {
    return `${days} ${days === 1 ? 'day' : 'days'} ${remainingHours} hours`;
  }
}

function formatDate(date) {
  const options = { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  return date.toLocaleDateString('en-US', options);
}

function startCountdown(targetDate) {
  // Clear existing countdown
  if (countdownInterval) {
    clearInterval(countdownInterval);
  }
  
  function updateCountdown() {
    const now = new Date().getTime();
    const target = targetDate.getTime();
    const difference = target - now;
    
    if (difference <= 0) {
      clearInterval(countdownInterval);
      document.getElementById('days').textContent = '0';
      document.getElementById('hours').textContent = '0';
      document.getElementById('minutes').textContent = '0';
      return;
    }
    
    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
    
    document.getElementById('days').textContent = days;
    document.getElementById('hours').textContent = hours;
    document.getElementById('minutes').textContent = minutes;
  }
  
  updateCountdown();
  countdownInterval = setInterval(updateCountdown, 60000); // Update every minute
}

function animateProgressBar() {
  const progressFill = document.getElementById('progressFill');
  progressFill.style.width = '0%';
  
  // Simulate progress animation
  setTimeout(() => {
    progressFill.style.width = '33%';
  }, 500);
}

// Clean up countdown on page unload
window.addEventListener('beforeunload', function() {
  if (countdownInterval) {
    clearInterval(countdownInterval);
  }
});
