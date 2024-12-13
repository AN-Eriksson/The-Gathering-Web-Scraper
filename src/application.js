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
   * Initializes an instance of the application.
   *
   * @param {string} url - The URL to scrape.
   */
  constructor (url) {
    this.url = url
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
   *
   */
  async run () {
    const webScraper = new WebScraper(this.#url)

    const links = await webScraper.scrape(this.#url, 'a')

    console.log(links)
  }
}

// SCRAPE START URL

// SCRAPE AVAILABLE DAYS

// SCRAPE AVAILABLE MOVIES

// SCRAPE RESTAURANT

// ANALYZE DATA

// OUTPUT PROPOSAL
