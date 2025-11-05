import React, { useState, useEffect } from "react";
import "./App.css"; // We'll use a separate CSS file

const App = () => {
  const [weatherCards, setWeatherCards] = useState([]);
  const [form, setForm] = useState({
    city: "",
    country: "",
    unit: "C",
    temp: "",
    feels_like: "",
    condition: "Clear",
    humidity: "",
    wind_speed: "",
    wind_unit: "km/h",
  });
  const [validationMessage, setValidationMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const STORAGE_KEY = "manual_weather_cards";

  const getIcon = (conditionText) => {
    const text = conditionText?.toLowerCase() || "";
    if (text.includes("clear") || text.includes("sun")) return "☀️";
    if (text.includes("rain") || text.includes("drizzle")) return "🌧️";
    if (text.includes("snow") || text.includes("sleet")) return "❄️";
    if (text.includes("thunderstorm") || text.includes("storm")) return "⛈️";
    if (text.includes("fog") || text.includes("haze")) return "🌫️";
    if (text.includes("windy") || text.includes("wind")) return "🌬️";
    if (text.includes("cloud") || text.includes("overcast")) return "☁️";
    return "🌡️";
  };

  const formatTimeAgo = (isoString) => {
    const now = new Date();
    const past = new Date(isoString);
    const diffInSeconds = Math.floor((now - past) / 1000);
    if (diffInSeconds < 60) return "Just now";
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? "s" : ""} ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} day${diffInDays > 1 ? "s" : ""} ago`;
  };

  const validateInput = (data) => {
    if (!data.city.trim()) return { isValid: false, message: "City name is required." };
    const numericFields = ["temp", "humidity", "wind_speed"];
    for (const field of numericFields) {
      const value = parseFloat(data[field]);
      if (isNaN(value)) {
        const readableName = field === "temp" ? "Temperature" : field === "wind_speed" ? "Wind Speed" : "Humidity";
        return { isValid: false, message: `${readableName} must be a valid number.` };
      }
    }
    if (data.humidity < 0 || data.humidity > 100) return { isValid: false, message: "Humidity must be between 0 and 100%." };
    return { isValid: true, message: "" };
  };

  const loadCards = () => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      setWeatherCards(data ? JSON.parse(data) : []);
    } catch {
      setWeatherCards([]);
    }
  };

  const saveCards = (cards) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
    } catch {}
  };

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setForm({ ...form, [id]: value });
  };

  const handleAddCard = (e) => {
    e.preventDefault();
    setValidationMessage("");
    const validationResult = validateInput(form);
    if (!validationResult.isValid) {
      setValidationMessage(validationResult.message);
      return;
    }

    const newCard = {
      id: Date.now(),
      ...form,
      temp: parseFloat(form.temp),
      feelsLike: form.feels_like ? parseFloat(form.feels_like) : null,
      humidity: parseInt(form.humidity, 10),
      windSpeed: parseFloat(form.wind_speed),
      lastUpdated: new Date().toISOString(),
    };

    const updatedCards = [newCard, ...weatherCards];
    setWeatherCards(updatedCards);
    saveCards(updatedCards);

    setForm({
      city: "",
      country: "",
      unit: "C",
      temp: "",
      feels_like: "",
      condition: "Clear",
      humidity: "",
      wind_speed: "",
      wind_unit: "km/h",
    });
  };

  const handleRemoveCard = (id) => {
    const updatedCards = weatherCards.filter((c) => c.id !== id);
    setWeatherCards(updatedCards);
    saveCards(updatedCards);
  };

  const handleClearAll = () => setIsModalOpen(true);
  const confirmClearAll = () => { setWeatherCards([]); saveCards([]); setIsModalOpen(false); };
  const cancelClearAll = () => setIsModalOpen(false);

  useEffect(() => { loadCards(); }, []);

  return (
    <div className="container">
      <header>
        <h1>Weather Card Generator</h1>
        <p>Manually input weather details to create, track, and persist cards locally.</p>
      </header>

      <div className="form-container">
        <h2>Add New Card</h2>
        <form onSubmit={handleAddCard}>
          <div className="row">
            <input type="text" id="city" placeholder="City (Required)" value={form.city} onChange={handleInputChange} required />
            <input type="text" id="country" placeholder="Country Code" value={form.country} onChange={handleInputChange} />
            <select id="unit" value={form.unit} onChange={handleInputChange}>
              <option value="C">Celsius (°C)</option>
              <option value="F">Fahrenheit (°F)</option>
            </select>
          </div>
          <div className="row">
            <input type="number" id="temp" placeholder="Temperature (°)" value={form.temp} onChange={handleInputChange} step="0.1" required />
            <input type="number" id="feels_like" placeholder="Feels Like (°)" value={form.feels_like} onChange={handleInputChange} step="0.1" />
            <select id="condition" value={form.condition} onChange={handleInputChange}>
              <option value="Clear">Clear / Sun</option>
              <option value="Clouds">Clouds / Overcast</option>
              <option value="Rain">Rain / Drizzle</option>
              <option value="Snow">Snow / Sleet</option>
              <option value="Thunderstorm">Thunderstorm / Storm</option>
              <option value="Haze">Haze / Fog</option>
              <option value="Windy">Windy</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="row">
            <input type="number" id="humidity" placeholder="Humidity (0-100)" value={form.humidity} onChange={handleInputChange} min="0" max="100" required />
            <input type="number" id="wind_speed" placeholder="Wind Speed" value={form.wind_speed} onChange={handleInputChange} step="0.1" required />
            <select id="wind_unit" value={form.wind_unit} onChange={handleInputChange}>
              <option value="km/h">km/h</option>
              <option value="mph">mph</option>
            </select>
          </div>

          {validationMessage && <div className="validation">{validationMessage}</div>}

          <div className="button-row">
            <button type="submit">Add Card</button>
            <button type="button" disabled={weatherCards.length === 0} onClick={handleClearAll}>Clear All Cards</button>
          </div>
        </form>
      </div>

      <main>
        {weatherCards.length === 0 && (
          <div className="empty-state">
            <span>🏠</span>
            <h3>No Weather Data Saved</h3>
            <p>Use the form above to add your first city's conditions.</p>
          </div>
        )}

        <div className="cards-grid">
          {weatherCards.map((card) => {
            const tempFormatted = Math.round(card.temp);
            const feelsLikeFormatted = card.feelsLike ? Math.round(card.feelsLike) : "N/A";
            const windSpeedFormatted = card.windSpeed.toFixed(1);
            const timeAgo = formatTimeAgo(card.lastUpdated);
            const icon = getIcon(card.condition);

            return (
              <div key={card.id} className="weather-card">
                <button className="remove-btn" onClick={() => handleRemoveCard(card.id)}>×</button>
                <div className="main-info">
                  <span className="icon">{icon}</span>
                  <div>
                    <p className="temp">{tempFormatted}°{card.unit}</p>
                    <p className="condition">{card.condition}</p>
                  </div>
                </div>
                <h3>{card.city}{card.country && `, ${card.country}`}</h3>
                <p className="time">Last updated: {timeAgo}</p>
                <div className="metadata">
                  <div>Feels Like: {feelsLikeFormatted}°{card.unit}</div>
                  <div>Humidity: {card.humidity}%</div>
                  <div>Wind: {windSpeedFormatted} {card.windUnit}</div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {isModalOpen && (
        <div className="modal-container">
          <div className="modal-content">
            <h4>Confirm Clear All</h4>
            <p>Are you sure you want to delete ALL weather cards?</p>
            <div className="modal-buttons">
              <button onClick={cancelClearAll}>Cancel</button>
              <button onClick={confirmClearAll}>Yes, Clear All</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
