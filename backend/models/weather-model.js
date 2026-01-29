const mapWeather = (data) => {
  return {
    city: data.name,
    temperature: data.main.temp,
    humidity: data.main.humidity,
    condition: data.weather[0].main,
    wind_speed: data.wind.speed
  };
};

module.exports = mapWeather;
