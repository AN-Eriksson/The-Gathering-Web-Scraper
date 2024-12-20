/**
 * Web scraper module
 *
 * @module src/webScraper
 * @author Andreas Eriksson <ae225ak@student.lnu.se>
 * @version 1.0.0
 */

import { JSDOM } from 'jsdom'
/**
 * Encapsulates a Web scraper.
 */
export class WebScraper {
  /**
   * Scrapes from a given URL and selector.
   *
   * @param {string} url - The URL to scrape.
   * @param {string} selector - The selector to use.
   * @param {object} options - The options to pass to the fetch function.
   * @returns {NodeList} - A NodeList of elements that match the specified selector.
   */
  async scrape (url, selector, options = {}) {
    const response = await this.fetchURL(url, options)

    const dom = new JSDOM(await response.text())

    return dom.window.document.querySelectorAll(selector)
  }

  /**
   * Fetches the URL and returns the response.
   * If an optional options object is provided, it will be passed to the fetch function.
   *
   * @param {string} url - The URL to scrape.
   * @param {object} options - The options to pass to the fetch function.
   * @throws {Error} - If the response status is not ok.
   * @returns {Promise<object>} - A promise that resolves with the response object.
   */
  async fetchURL (url, options = {}) {
    const response = await fetch(url, options)

    // If the response is a redirect, return the response.
    if (response.status === 302) {
      return response
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch page: ${response.status}`)
    }
    return response
  }
}
