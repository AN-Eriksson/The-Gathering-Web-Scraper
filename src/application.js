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
   *    *
   *
   */
  async run () {
    // Get the links from the first page.
    const firstPageLinks = await Array.from(await this.#webScraper.scrape(this.#url, 'a')).map(link => link.href)

    const calendarLink = firstPageLinks.find(link => link.includes('calendar'))
    const cinemaLink = firstPageLinks.find(link => link.includes('cinema'))
    const restaurantLink = firstPageLinks.find(link => link.includes('dinner'))

    console.table(await this.checkAvailability(calendarLink))
  }

  /**
   * Checks the availability of each person in their calendar.
   *
   * @param {string} calendarLink - The link to the calendar page.
   * @returns {Promise<Array<Array<string>>>} - A promise that resolves to an array of arrays containing available days for each person.
   */
  async checkAvailability (calendarLink) {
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
}

// SCRAPE START URL

// SCRAPE AVAILABLE DAYS

// SCRAPE AVAILABLE MOVIES

// SCRAPE RESTAURANT

// ANALYZE DATA

// OUTPUT PROPOSAL
