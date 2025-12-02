const cityInput = document.getElementById("cityInput");

// Trigger search on Enter key
cityInput.addEventListener("keypress", function(e) {
    if (e.key === "Enter") {
        getWeather();
    }
});

async function getWeather() {
    const city = cityInput.value.trim();
    const API_KEY = "af9f63c59a649f27d602b96a43d0bd14";

    if (city === "") {
        alert("Please enter a city name!");
        return;
    }

    try {
        // Fetch current weather
        const resCurrent = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
        );
        const dataCurrent = await resCurrent.json();

        if (dataCurrent.cod != 200) {
            alert("City not found!");
            cityInput.value = "";
            cityInput.focus();
            return;
        }

        // Update current weather
        document.querySelector(".city-name").textContent = `${dataCurrent.name}, ${dataCurrent.sys.country}`;
        document.querySelector(".temperature").textContent = `${Math.round(dataCurrent.main.temp)}°C`;
        document.querySelector(".weather-description").textContent = dataCurrent.weather[0].description;
        document.querySelector(".detail-item:nth-child(1) .detail-value").textContent = `${Math.round(dataCurrent.main.feels_like)}°C`;
        document.querySelector(".detail-item:nth-child(2) .detail-value").textContent = `${dataCurrent.main.humidity}%`;
        document.querySelector(".detail-item:nth-child(3) .detail-value").textContent = `${dataCurrent.wind.speed} m/s`;

        // Update weather icon
        const iconEl = document.querySelector(".weather-icon");
        const weatherMain = dataCurrent.weather[0].main.toLowerCase();
        if (weatherMain.includes("cloud")) iconEl.textContent = "⛅";
        else if (weatherMain.includes("rain")) iconEl.textContent = "🌧️";
        else if (weatherMain.includes("storm")) iconEl.textContent = "⛈️";
        else if (weatherMain.includes("snow")) iconEl.textContent = "❄️";
        else iconEl.textContent = "☀️";

        // Fetch 5-day forecast
        const resForecast = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
        );
        const dataForecast = await resForecast.json();

        if (dataForecast.cod != "200") return;

        // Map first 5 days forecast
        const forecastCards = document.querySelectorAll(".forecast-card");
        let daysUpdated = 0;
        const today = new Date().getDate();

        for (let i = 0; i < dataForecast.list.length && daysUpdated < 5; i++) {
            const dt = new Date(dataForecast.list[i].dt_txt);
            if (dt.getDate() === today) continue;
            const card = forecastCards[daysUpdated];
            card.querySelector(".forecast-day").textContent = dt.toLocaleDateString('en-US', { weekday: 'short' });
            card.querySelector(".forecast-temp").textContent = `${Math.round(dataForecast.list[i].main.temp)}°C`;
            card.querySelector(".forecast-desc").textContent = dataForecast.list[i].weather[0].description;
            const weatherType = dataForecast.list[i].weather[0].main.toLowerCase();
            if (weatherType.includes("cloud")) card.querySelector(".forecast-icon").textContent = "⛅";
            else if (weatherType.includes("rain")) card.querySelector(".forecast-icon").textContent = "🌧️";
            else if (weatherType.includes("storm")) card.querySelector(".forecast-icon").textContent = "⛈️";
            else if (weatherType.includes("snow")) card.querySelector(".forecast-icon").textContent = "❄️";
            else card.querySelector(".forecast-icon").textContent = "☀️";
            daysUpdated++;
        }

        // Update additional info
        const sunrise = new Date(dataCurrent.sys.sunrise * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        const sunset = new Date(dataCurrent.sys.sunset * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        const visibility = (dataCurrent.visibility / 1000).toFixed(1) + " km";
        const pressure = dataCurrent.main.pressure + " hPa";

        const infoCards = document.querySelectorAll(".info-card");
        infoCards[0].querySelector(".info-value").textContent = sunrise;
        infoCards[1].querySelector(".info-value").textContent = sunset;
        infoCards[2].querySelector(".info-value").textContent = visibility;
        infoCards[3].querySelector(".info-value").textContent = pressure;

        // Show the weather result block
        document.getElementById("weatherResult").style.display = "block";

        // Clear and focus input box
        cityInput.value = "";
        cityInput.focus();

    } catch (error) {
        alert("Error fetching weather data!");
        console.error(error);
        cityInput.focus();
    }
}
