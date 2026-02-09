import { useState } from "react"

const WEATHER_INTERPRETATION = {
  0: { label: "Ciel dégagé", emoji: "☀️", class:"bg-orange-100" },
  1: { label: "Principalement dégagé", emoji: "🌤️", class:"bg-orange-50" },
  2: { label: "Partiellement nuageux", emoji: "⛅", class:"bg-blue-50" },
  3: { label: "Nuageux", emoji: "☁️", class:"bg-gray-200" },
  45: { label: "Brouillard", emoji: "🌫️", class:"bg-slate-300" },
  61: { label: "Pluie", emoji: "🌧️", class:"bg-indigo-200"}
};

export default function App() {
  const [city, setCity] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async () => {
    setError(null)
    setLoading(true);

    try {
      const geoResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=fr&format=json`);
      const geoData = await geoResponse.json();
      if (!geoData.results) {
        throw new Error("Ville non trouvée");
      }
      const { latitude, longitude, name } = geoData.results[0];
      const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
      const weatherDataRaw = await weatherResponse.json();
      const finalData = {
        name: name,
        temp: weatherDataRaw.current_weather.temperature,
        wind: weatherDataRaw.current_weather.windspeed,
        conditionCode: weatherDataRaw.current_weather.weathercode
      };
      setWeatherData(finalData);
      setError(null);
      setCity('');
    } catch (error) {
      setError('Ville introuvable');
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className={`min-h-screen transition-colors duration-500 ${weatherData && WEATHER_INTERPRETATION[weatherData.conditionCode] ? WEATHER_INTERPRETATION[weatherData.conditionCode].class : "bg-slate-50"}`}>
      <h1 className="bg-[#244E73] p-5 text-2xl text-white">Weather</h1>
      <div className="p-10">
        <div className="flex flex-col gap-y-2">
          <label htmlFor="city" className="block text-sm font-medium text-heading uppercase">City</label>
          <div className="flex gap-1">
            <input 
              type="search"
              id="city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="bg-white border border-default-medium text-heading text-sm rounded-base focus:ring-brand focus:border-brand block w-full px-3 py-2.5 shadow-xs placeholder:text-body"
              placeholder="Search"
            />
            <button 
              type="submit"
              onClick={handleSearch}
              disabled={loading}
              className="text-white bg-[#2A678C] box-border border border-transparent hover:bg-gray-500 focus:ring-4 focus:ring-gray-800 shadow-xs font-medium leading-5 rounded-base text-sm px-4 py-2.5 focus:outline-none cursor-pointer">
                {loading ? 'Chargement' : 'Rechercher'}
            </button>
          </div>
        </div>
        {weatherData !==null &&
          <div className="mt-6 p-6 bg-white rounded-2xl shadow-md text-center">
            <h2 className="text-2xl font-bold">{weatherData.name}</h2>
            {weatherData.temp !==null &&
              <p className="text-4xl font-light my-2">{Math.round(weatherData.temp)}°C</p>
            }
            {weatherData.wind !==null &&
              <p className="font-light my-2">Vent: {weatherData.wind} km/h</p>
            }
            {WEATHER_INTERPRETATION[weatherData.conditionCode] &&
              <p className="text-gray-500 capitalize flex items-center justify-center gap-1">
                <span>{WEATHER_INTERPRETATION[weatherData.conditionCode].label}</span>
                <span>{WEATHER_INTERPRETATION[weatherData.conditionCode].emoji}</span>
              </p>
            }
          </div>
        }
        {error && 
          <div className="text-red-500">{error}</div>
        }
      </div>

    </div>
  )
}
