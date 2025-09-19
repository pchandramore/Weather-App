import { useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [city, setCity] = useState("");
  const [currentWeather, setCurrentWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchWeather = async () => {
    if (!city) return;
    setLoading(true);
    setError("");
    try {
      const weatherRes = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${import.meta.env.VITE_WEATHER_API_KEY}&units=metric`
      );
      setCurrentWeather(weatherRes.data);

      const forecastRes = await axios.get(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${import.meta.env.VITE_WEATHER_API_KEY}&units=metric`
      );

      const dailyForecast = forecastRes.data.list.filter((_, index) => index % 8 === 0).slice(0, 7);
      setForecast(dailyForecast);
    } catch (err) {
      setError("City not found!");
      setCurrentWeather(null);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") fetchWeather();
  };

  const getBackground = () => {
    if (!currentWeather) return "bg-sunny";
    const main = currentWeather.weather[0].main.toLowerCase();
    if (main.includes("cloud")) return "bg-cloudy";
    if (main.includes("rain")) return "bg-rainy";
    if (main.includes("snow")) return "bg-snowy";
    if (main.includes("clear")) return "bg-sunny";
    return "bg-default";
  };

  return (
    <div className={`app min-vh-100 d-flex align-items-center justify-content-center ${getBackground()}`}>
      <div className="card shadow-lg p-4 weather-card animate__animated animate__fadeIn">
        <h1 className="text-center mb-4 text-white">Elegant Weather</h1>

        <div className="d-flex flex-column flex-md-row justify-content-center mb-4">
          <input
            type="text"
            className="form-control mb-2 mb-md-0 me-md-2 shadow-sm"
            placeholder="Enter city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <button className="btn btn-light shadow-sm" onClick={fetchWeather}>
            Search
          </button>
        </div>

        {loading && (
          <div className="text-center my-3">
            <div className="spinner-border text-light" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        )}

        {error && <div className="alert alert-danger text-center">{error}</div>}

        {currentWeather && (
          <div className="card bg-dark text-white shadow-lg text-center mb-4">
            <div className="card-body">
              <h2>{currentWeather.name}, {currentWeather.sys.country}</h2>
              <h5 className="text-capitalize">{currentWeather.weather[0].description}</h5>
              <img src={`https://openweathermap.org/img/wn/${currentWeather.weather[0].icon}@4x.png`} alt="icon" />
              <h1>{Math.round(currentWeather.main.temp)}°C</h1>
              <p className="mb-1">Humidity: {currentWeather.main.humidity}%</p>
              <p>Wind: {currentWeather.wind.speed} m/s</p>
            </div>
          </div>
        )}

        {forecast.length > 0 && (
          <div className="row text-center">
            {forecast.map((day, idx) => (
              <div key={idx} className="col-6 col-sm-4 col-md-2 mb-3">
                <div className="card forecast-card shadow-sm p-2">
                  <h6>{new Date(day.dt * 1000).toLocaleDateString("en-US", { weekday: "short" })}</h6>
                  <img src={`https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`} alt="icon" style={{ width: "60px" }} />
                  <p className="mb-0">{Math.round(day.main.temp)}°C</p>
                  <small className="text-capitalize">{day.weather[0].description}</small>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
