
// Convert weather code into a description
function getCondition(code) {
    if (code === 0) return ["Clear Sky", "☀️"];
    if (code <= 3) return ["Partly Cloudy", "🌤️"];
    if (code <= 48) return ["Foggy", "🌫️"];
    if (code <= 67) return ["Rainy", "🌧️"];
    if (code <= 77) return ["Snowy", "❄️"];
    if (code <= 82) return ["Rain Showers", "🌦️"];
    if (code <= 99) return ["Thunderstorm", "⛈️"];

    return ["Unknown", "🌡️"];
}

// Main weather function
async function getWeather() {

    const city = document.getElementById("cityInput").value.trim();

    const message = document.getElementById("message");

    if (!city) {
        message.textContent = "Please enter a city name!";
        return;
    }

    message.textContent = "Loading weather data...";

    try {

        // Step 1: Get city coordinates
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to find city");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found!");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // Step 2: Get weather information
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=3`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to get weather data");
        }

        const data = await weatherResponse.json();

        // Step 3: Display current weather
        const current = data.current;

        const [condition, icon] =
            getCondition(current.weather_code);

        document.getElementById("city").textContent =
            location.name + ", " + (location.country || "");

        document.getElementById("icon").textContent = icon;

        document.getElementById("temperature").textContent =
            current.temperature_2m + "°C";

        document.getElementById("condition").textContent =
            condition;

        document.getElementById("humidity").textContent =
            current.relative_humidity_2m + "%";

        document.getElementById("wind").textContent =
            current.wind_speed_10m + " km/h";

        document.getElementById("feels").textContent =
            current.apparent_temperature + "°C";

        // Step 4: Display 3-day forecast
        const forecast = document.getElementById("forecast");

        forecast.innerHTML = "";

        for (let i = 0; i < 3; i++) {

            const [dayCondition, dayIcon] =
                getCondition(data.daily.weather_code[i]);

            forecast.innerHTML += `
                <div>
                    <h3>${new Date(
                        data.daily.time[i] + "T12:00:00"
                    ).toLocaleDateString("en", {
                        weekday: "short"
                    })}</h3>

                    <h2>${dayIcon}</h2>

                    <p>${dayCondition}</p>

                    <p>Max: ${data.daily.temperature_2m_max[i]}°C</p>

                    <p>Min: ${data.daily.temperature_2m_min[i]}°C</p>
                </div>
            `;
        }

        message.textContent = "Weather updated successfully!";

    } catch (error) {

        message.textContent = error.message;

    }
}

// Load default city when page opens
window.addEventListener("DOMContentLoaded", () => {
    document.getElementById("cityInput").value = "Coimbatore";
    getWeather();
});
