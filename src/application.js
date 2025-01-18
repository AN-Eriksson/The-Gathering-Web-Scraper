/**
 * The application module.
 *
 * @module src/application
 * @author Andreas Eriksson <ae225ak@student.lnu.se>
 * @version 1.0.0
 */

import { WebScraper } from './WebScraper.js'
import validator from 'validator'

/**
 * Encapsulates a Node application.
 */
export class Application {
  /**
   * The URL to scrape.
   *
   * @type {string} - The URL to scrape.
   */
  #url

  /**
   * The Web scraper instance.
   *
   * @type {WebScraper}
   */
  #webScraper

  /**
   * The common available days for all persons.
   *
   * @type {Array<number>}
   */
  #commonAvailableDays

  /**
   * The movie alternatives for the common available days.
   *
   * @type {Array<object>}
   */
  #showAlternatives

  /**
   * The available tables for the common available days.
   *
   * @type {Array<string>}
   */
  #availableTables

  /**
   * Initializes an instance of the application.
   *
   * @param {string} url - The URL to scrape.
   */
  constructor (url) {
    this.url = url

    // Initialize the Web scraper.
    this.#webScraper = new WebScraper()
  }

  /**
   * Sets the URL to scrape after validation.
   *
   * @param {string} url - The URL to scrape.
   */
  // eslint-disable-next-line accessor-pairs
  set url (url) {
    if (!validator.isURL(url)) {
      throw new Error('Invalid URL')
    }

    this.#url = url
  }

  /**
   * Runs the application.
   *
   */
  async run () {
    // Get the links from the first page.
    console.log('Scraping links..')
    const firstPageLinks = Array.from(await this.#webScraper.scrape(this.#url, 'a')).map(link => link.href)

    const calendarLink = firstPageLinks.find(link => link.includes('calendar'))
    const cinemaLink = firstPageLinks.find(link => link.includes('cinema'))
    const restaurantLink = firstPageLinks.find(link => link.includes('dinner'))

    // Get the common available days for all persons and store them in the field #commonAvailableDays.
    console.log('Scraping available days..')
    this.#commonAvailableDays = await this.#getCommonAvailability(calendarLink)

    if (this.#commonAvailableDays.length === 0) {
      throw new Error('No common available days')
    }

    // Get the show (day, time and movie) alternatives for the common available days and store them in the field #showAlternatives.
    console.log('Scraping showtimes..')
    this.#showAlternatives = await this.#checkMovieAvailability(cinemaLink)

    // Get available tables for the common available days and store them in the field #availableTables.
    console.log('Scraping possible reservations..')
    this.#availableTables = await this.#checkRestaurantAvailability(restaurantLink)

    // Create and log the suggestions.
    console.log('\n')
    console.log('Suggestions')
    console.log('------------')
    const suggestions = this.#createSuggestions()
    suggestions.forEach(suggestion => {
      console.log(`* On ${suggestion.show.day}, "${suggestion.show.movie}" begins at ${suggestion.show.time}, and there is a free table to book between ${suggestion.table.startTime} and ${suggestion.table.endTime}.`)
    })
  }

  /**
   * Creates suggestions based on the available tables and show alternatives.
   *
   * @returns {Array<object>} - An array of objects containing the show and an available table for after the show.
   */
  #createSuggestions () {
    // Look at each show alternative and check if there is a restaurant table available 2h after the movie ends.
    const suggestions = []

    this.#showAlternatives.forEach(show => {
      const showEndTime = parseInt(show.time) + 2

      // Filter the available tables based on the showEndTime
      const availableTables = this.#availableTables.filter(table => {
        const tableStartTime = parseInt(table.startTime)
        return tableStartTime >= showEndTime
      })

      // Add the show and the first available table to the suggestions array.
      if (availableTables.length > 0) {
        suggestions.push({
          show,
          table: {
            startTime: availableTables[0].startTime,
            endTime: availableTables[0].endTime
          }

        })
      }
    })
    return suggestions
  }

  /**
   * Checks the availability of the restaurant based on the common available days.
   *
   * @param {string} restaurantLink - The link to the restaurant page.
   * @returns {Promise<Array<string>>} - A promise that resolves to an array of objects containing the available tables as strings.
   */
  async #checkRestaurantAvailability (restaurantLink) {
    // Get the available tables for the restaurant.
    const availableTables = await this.#getRestaurantAvailability(restaurantLink)

    // Convert the available tables to a more readable format by mapping the days to full day names and formatting the time.
    const daysMap = {
      fri: 'Friday',
      sat: 'Saturday',
      sun: 'Sunday'
    }

    const formattedAvailableTables = availableTables.map(table => {
      const day = table.slice(0, 3)
      const startTime = table.slice(3, 5)
      const endTime = table.slice(5, 7)

      const fullDayName = daysMap[day]

      const formattedStartTime = `${startTime}:00`
      const formattedEndTime = `${endTime}:00`

      const object = {
        day: fullDayName,
        startTime: formattedStartTime,
        endTime: formattedEndTime
      }

      return object
    })

    // Filter out the available tables that are not on the common available days.
    const filteredAvailableTables = formattedAvailableTables.filter(table => {
      return this.#commonAvailableDays.includes(table.day)
    })

    return filteredAvailableTables
  }

  /**
   * Checks the availability of the restaurant.
   *
   * @param {string} restaurantLink - The link to the restaurant page.
   * @returns {Promise<Array<string>>} - A promise that resolves to an array of available tables.
   */
  async #getRestaurantAvailability (restaurantLink) {
    // POST request settings to pass as argument to the fetch function.
    const fetchPostOptions = {
      method: 'POST',
      redirect: 'manual',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: 'zeke',
        password: 'coys',
        submit: 'login'
      })
    }

    // Append the login path to the restaurant link.
    const url = new URL(restaurantLink)
    url.pathname += 'login'

    // Send the POST request to the restaurant login page.
    const response = await this.#webScraper.fetchURL(url, fetchPostOptions)

    // Extract the cookie from the response.
    const setCookieHeader = response.headers.getSetCookie()[0]
    const cookie = setCookieHeader.split(';')[0]

    // Extract the Location header from the response and append it to the url.
    const locationHeader = response.headers.get('Location')
    const redirectURL = new URL(locationHeader, url).href

    // Attach the cookie to the GET request settings.
    const fetchGetOptions = {
      method: 'GET',
      headers: {
        Cookie: cookie
      }
    }

    // Scrape the restaurant page for available tables.
    return Array.from(await this.#webScraper.scrape(redirectURL, 'p input[value]', fetchGetOptions)).map(table => table.value)
  }

  /**
   * Gets the availability of each person.
   *
   * @param {string} calendarLink - The link to the calendar page.
   * @returns {Promise<Array<Array<string>>>} - A promise that resolves to an array of arrays containing available days for each person.
   */
  async #getAvailability (calendarLink) {
    // Get the links from the calendar page.
    let calendarPageLinks = Array.from(await this.#webScraper.scrape(calendarLink, 'a')).map(link => link.href)

    // Construct absolute links to each persons calendar.
    calendarPageLinks = calendarPageLinks.map(link => new URL(link, calendarLink).href)

    // Scrapes the calendar page for available days and pushes them to an array of arrays containing all available days for each person.
    const availabilityCalendar = []

    const availabilityPromises = calendarPageLinks.map(async (link) => {
      const availableDays = Array.from(await this.#webScraper.scrape(link, 'td')).map(day => day.textContent)
      availabilityCalendar.push(availableDays)
    })

    // Wait for all promises to resolve and return the availability calendar.
    await Promise.all(availabilityPromises)
    return availabilityCalendar
  }

  /**
   * Gets the common available days for all persons.
   *
   * @param {Array<Array<string>>} calendarLink - The link to the calendar page.
   * @returns {Array<string>} - An array containing the common available days as strings.
   */
  async #getCommonAvailability (calendarLink) {
    const daysInCalendar = 3
    const commonAvailableDays = []

    // Get the availability calendar for each person as an array of arrays.
    const availabilityCalendar = await this.#getAvailability(calendarLink)

    // Iterates over each day and checks if all persons are available that day.
    // If so, the day index is pushed to the commonAvailableDays array.
    for (let dayIndex = 0; dayIndex < daysInCalendar; dayIndex++) {
      if (availabilityCalendar.every(personDays => personDays[dayIndex].toLowerCase() === 'ok')) {
        commonAvailableDays.push(dayIndex)
      }
    }

    // Maps the day indices to day names.
    const dayNames = commonAvailableDays.map((dayIndex) => {
      if (dayIndex === 0) {
        return 'Friday'
      } else if (dayIndex === 1) {
        return 'Saturday'
      } else {
        return 'Sunday' // dayIndex === 2
      }
    })

    return dayNames
  }

  /**
   * Builds an array of URLs to fetch for each common available day and movie alternative.
   *
   * @param {string} cinemaLink - The link to the cinema page.
   * @param {number} movieQuantity - The number of movies shown at the cinema.
   * @returns {Promise<Array<string>>} - A promise that resolves to an array of URLs to fetch.
   */
  async #buildMovieAlternativesURLs (cinemaLink, movieQuantity) {
    // Mapping of day names to numbers.
    const dayMappingKey = {
      Friday: '05',
      Saturday: '06',
      Sunday: '07'
    }

    // Build the URLs to fetch for each common available day and movie alternatives.
    const urls = []

    this.#commonAvailableDays.forEach(day => {
      for (let movie = 1; movie <= movieQuantity; movie++) {
        const url = new URL(cinemaLink)
        url.pathname += '/check'
        url.searchParams.set('day', dayMappingKey[day])
        url.searchParams.set('movie', movie.toString().padStart(2, '0'))
        urls.push(url.href)
      }
    })

    return urls
  }

  /**
   * Fetches the movies shown at the cinema.
   *
   * @param {string } cinemaLink - The link to the cinema page.
   * @returns {Promise<Array<string>>} - A promise that resolves to an array of strings containing the movie titles.
   */
  async #getShownMovies (cinemaLink) {
    return Array.from(await this.#webScraper.scrape(cinemaLink, '#movie option[value]')).map(movie => movie.textContent)
  }

  /**
   * Checks the availability of the cinema based on the common available days.
   *
   * @param {string} cinemaLink - The link to the cinema page.
   * @returns {Promise<Array<object>>} - A promise that resolves to an array of objects containing the available movie alternatives.
   */
  async #checkMovieAvailability (cinemaLink) {
    // Scrape the number of movies and titles shown at the cinema.
    const moviesShown = await this.#getShownMovies(cinemaLink)

    // Build URLs to fetch.
    const urls = await this.#buildMovieAlternativesURLs(cinemaLink, moviesShown.length)

    // Fetch the movie alternatives and store them in the movieAlternatives array.
    const movieAlternatives = []

    const fetchPromises = urls.map(async (url) => {
      const response = await this.#webScraper.fetchURL(url)
      const text = await response.text()
      const json = JSON.parse(text)
      movieAlternatives.push(json)
    })
    // Wait for all promises to resolve.
    await Promise.all(fetchPromises)

    // Filter out the movie alternatives that are available.
    const availableShowings = []

    for (const movie of movieAlternatives) {
      for (const show of movie) {
        if (show.status === 1) {
          const { status, ...showWithoutStatus } = show // Object destructuring to remove the status property.
          availableShowings.push(showWithoutStatus)
        }
      }
    }

    return this.#mapMovieAndDayName(availableShowings, moviesShown)
  }

  /**
   * Maps the movie and day names to the available showings.
   *
   * @param {Array<object>} availableShowings - The available showings.
   * @param {Array<string>} moviesShown - The movies shown.
   * @returns {Promise<Array<object>>} - A promise that resolves to an array of objects containing the mapped movie alternatives.
   */
  #mapMovieAndDayName (availableShowings, moviesShown) {
    // Create a key-value pair of movie titles and indices to match the movie alternatives.
    const movieTitleKey = {}

    moviesShown.forEach((movie, index) => {
      const paddedIndex = (index + 1).toString().padStart(2, '0')
      movieTitleKey[paddedIndex] = movie
    })

    // Map the movie names to the showings array.
    availableShowings.forEach((movie) => {
      movie.movie = movieTitleKey[movie.movie]
    })

    // Map the day names to the showings array.
    const dayRemapKey = {
      '05': 'Friday',
      '06': 'Saturday',
      '07': 'Sunday'
    }

    availableShowings.forEach((movie) => {
      movie.day = dayRemapKey[movie.day]
    })

    return availableShowings
  }
}
