import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, MapPin, Wind, Droplets, Thermometer } from 'lucide-react';
import './App.css';

const API_KEY = "4be157755eb6c7446c963d7f6cf81253";

function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [error, setError] = useState('');

  // Function to fetch weather by city name
  const fetchWeatherData = async (searchCity) => {
    try {
      setError('');
      const currentRes = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${searchCity}&units=metric&appid=${API_KEY}`
      );
      setWeather(currentRes.data);

      const forecastRes = await axios.get(
        `https://api.openweathermap.org/data/2.5/forecast?q=${searchCity}&units=metric&appid=${API_KEY}`
      );
      const dailyForecast = forecastRes.data.list.filter((_, index) => index % 8 === 0);
      setForecast(dailyForecast);
    } catch (err) {
      console.error(err);
      if (err.response && err.response.status === 404) {
        setError("City not found. Please check the spelling.");
      } else if (err.response && err.response.status === 401) {
        setError("Invalid API Key. Please check your API key.");
      } else {
        setError("An error occurred. Please try again later.");
      }
    }
  };

  // Load default city on mount
  useEffect(() => {
    fetchWeatherData("London");
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (city) fetchWeatherData(city);
  };

  return (
    <div className="app-container">
      <form onSubmit={handleSearch} className="search-bar">
        <input 
          type="text"
          placeholder="Enter city..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button type="submit">
          <Search size={20} />
        </button>
      </form>

      {error && <div className="error-message">{error}</div>}

      {weather && (
        <>
          <div className="card">
            <div className="weather-header">
              <h1 className="city">
                <MapPin size={24} style={{ marginRight: '8px' }} />
                {weather.name}, {weather.sys.country}
              </h1>
              <div className="date">{new Date().toLocaleDateString()}</div>
            </div>

            <div className="weather-main">
              <img 
                src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png`} 
                alt={weather.weather[0].description} 
                className="weather-icon"
              />
              <div>
                <div className="temp">{Math.round(weather.main.temp)}°C</div>
                <div className="description">{weather.weather[0].description}</div>
              </div>
            </div>
            
            <div className="weather-details">
              <div className="detail-item">
                <Droplets size={20} />
                <span>Humidity: {weather.main.humidity}%</span>
              </div>
              <div className="detail-item">
                <Wind size={20} />
                <span>Wind: {weather.wind.speed} m/s</span>
              </div>
              <div className="detail-item">
                <Thermometer size={20} />
                <span>Feels Like: {Math.round(weather.main.feels_like)}°C</span>
              </div>
            </div>
          </div>

          {forecast && (
            <div className="forecast-section">
              <h2>5-Day Forecast</h2>
              <div className="forecast-container">
                {forecast.map((day, i) => (
                  <div key={i} className="forecast-card">
                    <p className="forecast-day">
                      {new Date(day.dt_txt).toLocaleDateString('en-US', { weekday: 'short' })}
                    </p>
                    <img 
                      src={`https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`} 
                      alt="icon"
                    />
                    <p className="forecast-temp">{Math.round(day.main.temp)}°C</p>
                    <p className="forecast-desc">{day.weather[0].main}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default App;
