/**
 * Web scraper module
 *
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
   * @returns {string[]} - The scraped content.
   */
  async scrape (url, selector) {
    const html = await this.fetchURL(url)

    const dom = new JSDOM(html)

    return dom.window.document.querySelectorAll(selector)
  }

  /**
   * Gets the HTML content of a given URL.
   *
   * @param {string} url - The URL to scrape.
   * @returns {Promise<string>} - The HTML content of the URL.
   */
  async fetchURL (url) {
    const response = await fetch(url)

    if (!response.ok) {
      throw new Error(`Failed to fetch page: ${response.status}`)
    }
    return response.text()
  }
}
