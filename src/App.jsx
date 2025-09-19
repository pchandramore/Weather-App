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
      // Take one forecast per day (every 8th entry)
      const dailyForecast = forecastRes.data.list.filter((_, index) => index % 8 === 0);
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

  return (
    <div className="container py-5">
      <h1 className="text-center mb-4 text-primary animate__animated animate__fadeInDown">React Weather App</h1>

      <div className="d-flex justify-content-center mb-4 animate__animated animate__fadeIn">
        <input
          type="text"
          className="form-control w-50 me-2"
          placeholder="Enter city"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyPress={handleKeyPress}
        />
        <button className="btn btn-primary" onClick={fetchWeather}>
          Search
        </button>
      </div>

      {loading && (
        <div className="text-center my-3 animate__animated animate__fadeIn">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      )}

      {error && <div className="alert alert-danger text-center animate__animated animate__shakeX">{error}</div>}

      {currentWeather && (
        <div className="card mx-auto shadow text-center mb-4 animate__animated animate__fadeInUp" style={{ maxWidth: "400px" }}>
          <div className="card-body">
            <h2 className="card-title">
              {currentWeather.name}, {currentWeather.sys.country}
            </h2>
            <h5 className="card-subtitle mb-2 text-muted text-capitalize">
              {currentWeather.weather[0].description}
            </h5>
            <img
              src={`https://openweathermap.org/img/wn/${currentWeather.weather[0].icon}@2x.png`}
              alt="weather icon"
            />
            <h1>{Math.round(currentWeather.main.temp)}°C</h1>
            <p className="mb-1">Humidity: {currentWeather.main.humidity}%</p>
            <p>Wind: {currentWeather.wind.speed} m/s</p>
          </div>
        </div>
      )}

      {forecast.length > 0 && (
        <div className="row text-center animate__animated animate__fadeInUp">
          {forecast.map((day, idx) => (
            <div key={idx} className="col-md-2 mb-3">
              <div className="card shadow-sm p-2">
                <h6>{new Date(day.dt * 1000).toLocaleDateString("en-US", { weekday: "short" })}</h6>
                <img
                  src={`https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`}
                  alt="icon"
                  style={{ width: "60px" }}
                />
                <p className="mb-0">{Math.round(day.main.temp)}°C</p>
                <small className="text-muted text-capitalize">{day.weather[0].description}</small>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
