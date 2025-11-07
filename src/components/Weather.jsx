
import React, { useState, useEffect } from 'react';
import './Weather.css';

// Icons
import sunnyImg from '../assets/sunny.png';
import cloudyImg from '../assets/cloudy.png';
import rainyImg from '../assets/rainy.png';
import snowyImg from '../assets/snowy.png';
import thunderstormImg from '../assets/thunderstorm.png';
import drizzleImg from '../assets/drizzle.png';
import humidityIcon from '../assets/humidity.png';
import windIcon from '../assets/wind.png';

const Weather = () => {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [city, setCity] = useState('London');
  const [unit, setUnit] = useState('metric');

  const API_KEY = '05343be3e75cd6c82a71a839cdbcca49';
  const BASE_URL = 'https://api.openweathermap.org/data/2.5';

  const getWeatherImage = (mainCondition) => {
    const cond = mainCondition.toLowerCase();
    if (cond.includes('clear')) return sunnyImg;
    if (cond.includes('clouds')) return cloudyImg;
    if (cond.includes('rain')) return rainyImg;
    if (cond.includes('drizzle')) return drizzleImg;
    if (cond.includes('thunderstorm')) return thunderstormImg;
    if (cond.includes('snow')) return snowyImg;
    return cloudyImg;
  };

  const fetchWeather = async () => {
    if (!city.trim()) return;

    setLoading(true);
    setError('');

    try {
      const unitsParam = `&units=${unit}`;
      const currentRes = await fetch(`${BASE_URL}/weather?q=${city.trim()}${unitsParam}&appid=${API_KEY}`);
      const currentData = await currentRes.json();
      if (currentData.cod !== 200) throw new Error(currentData.message || 'City not found');

      const forecastRes = await fetch(`${BASE_URL}/forecast?q=${city.trim()}${unitsParam}&appid=${API_KEY}`);
      const forecastData = await forecastRes.json();
      if (forecastData.cod !== '200') throw new Error(forecastData.message || 'Forecast unavailable');

      const dailyForecast = forecastData.list.filter((_, index) => index % 8 === 0).slice(0, 5);
      setWeather(currentData);
      setForecast(dailyForecast);
    } catch (err) {
      setError(err.message);
      setWeather(null);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather();
  }, [city, unit]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchWeather();
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const getTempUnit = () => (unit === 'metric' ? '°C' : '°F');
  const getWindUnit = () => (unit === 'metric' ? 'm/s' : 'mph');

  return (
    <div className="weather-app">
      <div className="container">
        <h1>⛅ Weather Today</h1>

        <form onSubmit={handleSearch} className="search-form">
          <div className="search-row">
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Search city Name"
              className="search-input"
            />
            <button type="submit" className="search-btn">Go</button>
          </div>

          <div className="unit-toggle">
            <label>
              <input type="radio" value="metric" checked={unit === 'metric'} onChange={() => setUnit('metric')} />
              °C
            </label>
            <label>
              <input type="radio" value="imperial" checked={unit === 'imperial'} onChange={() => setUnit('imperial')} />
              °F
            </label>
          </div>
        </form>

        {loading && <p className="status">Loading...</p>}
        {error && <p className="status error">⚠️ {error}</p>}

        {weather && !loading && (
          <div className="current-card">
            <div className="location">
              <h2>{weather.name}, {weather.sys.country}</h2>
            </div>
            <div className="main-display">
              <img src={getWeatherImage(weather.weather[0].main)} alt={weather.weather[0].description} className="main-icon" />
              <div className="temperature">{Math.round(weather.main.temp)}{getTempUnit()}</div>
            </div>
            <div className="condition">{weather.weather[0].main}</div>

            
            <div className="details-row">
              <div className="detail-card">
                <img src={humidityIcon} alt="Humidity" className="detail-icon" />
                <div>
                  <span className="detail-label">Humidity</span>
                  <span className="detail-value">{weather.main.humidity}%</span>
                </div>
              </div>
              <div className="detail-card">
                <img src={windIcon} alt="Wind" className="detail-icon" />
                <div>
                  <span className="detail-label">Wind</span>
                  <span className="detail-value">{weather.wind.speed} {getWindUnit()}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {forecast.length > 0 && (
          <div className="forecast-section">
            <h3>Next 5 Days</h3>
            <div className="forecast-list">
              {forecast.map((day) => (
                <div key={day.dt} className="forecast-card">
                  <div className="forecast-date">{formatDate(day.dt)}</div>
                  <img src={getWeatherImage(day.weather[0].main)} alt={day.weather[0].description} className="forecast-icon" />
                  <div className="forecast-temp">{Math.round(day.main.temp)}{getTempUnit()}</div>
                  <div className="forecast-condition">{day.weather[0].main}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Weather;