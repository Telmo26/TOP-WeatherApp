import "./style.css"

import { format } from "date-fns";

async function getWeatherData(location, unitGroup) {
    const response = await fetch(`https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${location}?key=UAHB7ABMTKBZWXY6CBPST6UF5&unitGroup=${unitGroup}`);
    const data = await response.json();
    return data
}

function parseData(data) {
    return {
        currentConditions: getCurrentConditions(data.currentConditions),
        description: data.description,
        days: parseDays(data.days),
    }
}

function getCurrentConditions(currentConditions) {
    return {
        conditions: currentConditions.conditions,
        temp:       currentConditions.temp,
        feelsLike:  currentConditions.feelslike,
        uvindex:    currentConditions.uvindex,
        sunrise:    currentConditions.sunrise,
        sunset:     currentConditions.sunset,
        pressure:   currentConditions.pressure,
        humidity:   currentConditions.humidity,
    }
}

function parseDays(days) {
    return days.map((day) => {
        return {
            datetime: new Date(day.datetime),
            tempMin: day.tempmin,
            tempMax: day.tempmax,
            temp: day.temp,
            feelsLikeMin: day.feelslikemin,
            feelsLikeMax: day.feelslikemax,
            feelsLike: day.feelslike,
            uvindex: day.uvindex,
            sunrise: day.sunrise,
            sunset: day.sunset,
            pressure: day.pressure,
            humidity: day.humidity
        }
    })
}

const displayController = new class {
    update(data) {
        const cityTitle = document.querySelector(".main-content .current h2");
        const temp = document.querySelector(".main-content .current .temperature");
        const date = document.querySelector(".main-content .current .date");
        const feelsTemp = document.querySelector(".main-content .current .feels-temperature");
        const description = document.querySelector(".main-content .current .description");

        cityTitle.textContent = city;
        temp.textContent = data.currentConditions.temp + "°C";
        date.textContent = format(new Date(), "eeee do MMM");
        feelsTemp.textContent = `Feels like ${data.currentConditions.feelsLike}°C`;
        description.textContent = data.description;

        const days = document.querySelectorAll(".days > div");
        for (let i = 0 ; i < days.length ; i ++) {
            const day = days[i];
            const date = day.children[0];
            const weather = day.children[1];
            const feeltemp = day.children[2];

            date.textContent = format(data.days[i].datetime, "eeee");
            weather.textContent = `${data.days[i].temp}°C`;
            feeltemp.textContent = `Feels like ${data.days[i].feelsLike}°C`
        }

        const sun = document.querySelector(".sun");
        const humidity = document.querySelector(".humidity");

        sun.textContent = `
        Sunrise: ${data.currentConditions.sunrise} Sunset: ${data.currentConditions.sunset}
        `

        humidity.textContent = `Humidity: ${data.currentConditions.humidity}%`;
    }
}

let city = "stockholm";

const dialog = document.querySelector("dialog");

document.getElementById("city").addEventListener("click", () => {
    dialog.showModal();
})

document.querySelector("form").addEventListener("submit", function(e) {
    e.preventDefault();

    const formData = new FormData(this);
    city = formData.get("city");

    getWeatherData(city, "metric").then((data) => {
        const result = parseData(data);
        displayController.update(result);
    })

    dialog.close();
})

getWeatherData(city, "metric").then((data) => {
    const result = parseData(data);
    displayController.update(result);
})