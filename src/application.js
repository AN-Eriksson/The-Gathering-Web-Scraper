/**
 * The application module.
 *
 * @author Andreas Eriksson <ae225ak@student.lnu.se>
 * @version 1.0.0
 */

import { WebScraper } from './webScraper.js'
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
    const firstPageLinks = await Array.from(await this.#webScraper.scrape(this.#url, 'a')).map(link => link.href)

    const calendarLink = firstPageLinks.find(link => link.includes('calendar'))
    const cinemaLink = firstPageLinks.find(link => link.includes('cinema'))
    const restaurantLink = firstPageLinks.find(link => link.includes('dinner'))

    // Get the common available days for all persons and store them in the field #commonAvailableDays.
    this.#commonAvailableDays = await this.#getCommonAvailability(calendarLink)

    // EXPERIMENT WITH CINEMA

    // const test = await this.#buildMovieAlternativesURLs(cinemaLink)
    const test2 = await this.#getMovieAlternatives(cinemaLink)
  }

  /**
   * Gets the availability of each person.
   *
   * @param {string} calendarLink - The link to the calendar page.
   * @returns {Promise<Array<Array<string>>>} - A promise that resolves to an array of arrays containing available days for each person.
   */
  async #getAvailability (calendarLink) {
    // Get the links from the calendar page.
    let calendarPageLinks = await Array.from(await this.#webScraper.scrape(calendarLink, 'a')).map(link => link.href)

    // Construct absolute links to each persons calendar.
    calendarPageLinks = calendarPageLinks.map(link => new URL(link, calendarLink).href)

    // Scrapes the calendar page for available days and pushes them to an array of arrays containing all available days for each person.
    const availabilityCalendar = []

    const availabilityPromises = calendarPageLinks.map(async (link) => {
      const availableDays = await Array.from(await this.#webScraper.scrape(link, 'td')).map(day => day.textContent)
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
      } else if (dayIndex === 2) {
        return 'Sunday'
      }
    })

    return dayNames
  }

  /**
   * Builds an array of URLs to fetch for each common available day and movie alternative.
   *
   * @param {string} cinemaLink - The link to the cinema page.
   * @returns {Promise<Array<string>>} - A promise that resolves to an array of URLs to fetch.
   */
  async #buildMovieAlternativesURLs (cinemaLink) {
    // Mapping of day names to numbers.
    const dayMappingKey = {
      Friday: '05',
      Saturday: '06',
      Sunday: '07'
    }

    // Build the URLs to fetch for each common available day and movie alternatives 1-3.
    const urls = []

    this.#commonAvailableDays.forEach(day => {
      for (let movie = 1; movie <= 3; movie++) {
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
   * Fetches the movie alternatives.
   *
   * @param {string} cinemaLink - The link to the cinema page.
   * @returns {Promise<Array<object>>} - A promise that resolves to an array of objects containing the movie alternatives.
   */
  async #getMovieAlternatives (cinemaLink) {
    // Build URLs to fetch.
    const urls = await this.#buildMovieAlternativesURLs(cinemaLink)

    // Fetch the movie alternatives and store them in the movieAlternatives array.
    const movieAlternatives = []

    const fetchPromises = urls.map(async (url) => {
      const response = JSON.parse(await this.#webScraper.fetchURL(url))
      movieAlternatives.push(response)
    })
    // Wait for all promises to resolve.
    await Promise.all(fetchPromises)

    // Filter out the movie alternatives that are available.
    const availableMovies = []

    for (const movie of movieAlternatives) {
      for (const show of movie) {
        if (show.status === 1) {
          const { status, ...showWithoutStatus } = show // Object destructuring to remove the status property.
          availableMovies.push(showWithoutStatus)
        }
      }
    }
    return availableMovies
  }
}

// SCRAPE AVAILABLE MOVIES

// SCRAPE RESTAURANT

// ANALYZE DATA

// OUTPUT PROPOSAL
