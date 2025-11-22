const cityInput=document.querySelector(".city-input");
const searchButton=document.querySelector(".search-btn");
const locationButton=document.querySelector(".location-btn");
const weatherCardsDiv=document.querySelector(".weather-cards");  //UL
const currentWeatherDiv=document.querySelector(".current-weather");
 
const API_KEY="c2182b5104e8a668d208afb1ed68c34d";

const createWeatherCard=(cityName ,weatherItem, index)=>{
    if(index===0){  //HTML for the main weather card
        return ` <div class="details">
                         <h2>${cityName} (${weatherItem.dt_txt.split(" ")[0]})</h2>
                         <h4>Temperature: ${(weatherItem.main.temp - 273.15).toFixed(2)}°C </h4>   //Kelvin to Celsius
                         <h4>Wind: ${weatherItem.wind.speed} M/S</h4>
                         <h4>Humidity: ${weatherItem.main.humidity}%</h4>
                    </div>

                    <div class="icon">
                        <img src="https://openweathermap.org/img/wn/${weatherItem.weather[0].icon}@4x.png" alt="weather-icon">
                        <h4>${weatherItem.weather[0].description}</h4>
                    </div>`;
    }else{    //HTML for the other 5 day forecast card
               //.split(" ") method extracts just the date part.
    return ` <li class="card">
                    <h3>(${weatherItem.dt_txt.split(" ")[0]})</h3>  
                    <img src="https://openweathermap.org/img/wn/${weatherItem.weather[0].icon}@2x.png" alt="weather-icon">
                    <h4>Temp: ${(weatherItem.main.temp - 273.15).toFixed(2)}°C </h4>   // two digits after the decimal point
                    <h4>Wind: ${weatherItem.wind.speed} M/S</h4>
                    <h4>Humidity: ${weatherItem.main.humidity}%</h4>
             </li>`;
    }
}

const getWeatherDetails=(cityName,lat,lon)=>{
    const WEATHER_API_URL=`http://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}`;

    fetch(WEATHER_API_URL).then(result=>result.json()).then(data=>{
        const uniqueForecastDays=[];
        const fiveDaysForecast = data.list.filter((forecast) => {
            const forecastDate = new Date(forecast.dt_txt).toISOString().split('T')[0]; // Get YYYY-MM-DD format, Converts the date-time string into a JavaScript Date object.
            //split('T') Extracts the date part
            return !uniqueForecastDays.includes(forecastDate) && uniqueForecastDays.push(forecastDate); //checks if this date has already been encountered.
        });
        

        //clearing previous weather  data
        cityInput.value="";
        weatherCardsDiv.innerHTML="";
        currentWeatherDiv.innerHTML="";


// Creating weather cards and adding them to the DOM
        fiveDaysForecast.forEach((weatherItem,index)=>{
            if(index===0){
                currentWeatherDiv.insertAdjacentHTML("beforeend", createWeatherCard(cityName ,weatherItem, index));  //it will be added as the last child of that element.
            }else{
            weatherCardsDiv.insertAdjacentHTML("beforeend", createWeatherCard(cityName ,weatherItem, index + 1));
            }
        });
    }).catch(()=>alert("An error occured while fetching the weather forecast!"));
}



const getCityCoordinates=()=>{
    city_name=cityInput.value.trim(); //removes any leading or trailing whitespace.
    if(!city_name){return;} //empty
    GEOCODING_API_URL=`http://api.openweathermap.org/geo/1.0/direct?q=${city_name}&limit=1&appid=${API_KEY}`;

    fetch(GEOCODING_API_URL).then(result=>result.json()).then(data=>{   //Response object to json
        if(!data.length){return alert(`No coordinates found for ${city_name}`);}
        const {name, lat, lon}=data[0];
        getWeatherDetails(name,lat,lon);
    }).catch(()=>alert("An error occured while fetching the coordinates!"));
}

//Get user's geographical coordinates (latitude and longitude)
const getUserCoordinates=()=>{
    navigator.geolocation.getCurrentPosition(  //access to the device's geographical location.
        position =>{  //if success callback() func

            const {latitude,longitude,}=position.coords; //Get coordinates of user location
            const REVERSE_GEOCODING_URL=`http://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=${API_KEY}`;
            //Get city name from coordinates using reverse geocoding API
            fetch(REVERSE_GEOCODING_URL).then(result=>result.json()).then(data=>{
                const {name}=data[0];
                getWeatherDetails(name,latitude,longitude);
            }).catch(()=>alert("An error occured while fetching the city!"));
        },
        error=>{
            if(error.code===error.PERMISSION_DENIED){
                alert("Geolocation request denied, Please reset location permission to grant access again.");
            }
        }
    )
}

searchButton.addEventListener("click",getCityCoordinates);
locationButton.addEventListener("click",getUserCoordinates);
cityInput.addEventListener("keyup", e=>e.key==="Enter" && getCityCoordinates());

/*Geocoding is the process of transformation of any location name into geographical coordinates,
 and the other way around (reverse geocoding)*/