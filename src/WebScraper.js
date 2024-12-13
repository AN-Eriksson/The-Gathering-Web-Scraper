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
  // /**
  //  * Extracts links from a given URL.
  //  *
  //  * @param {string} url - The URL to scrape.
  //  * @returns {string[]} - The unique extracted links.
  //  */
  // async extractLinks (url) {
  //   const html = await this.#getHtml(url)

  //   const dom = new JSDOM(html)

  //   const links = Array.from(dom.window.document.querySelectorAll('a'))
  //     .map(link => link.href)

  //   return [...new Set(links)].sort()
  // }

  /**
   * Scrapes from a given URL and selector.
   *
   * @param {string} url - The URL to scrape.
   * @param {string} selector - The selector to use.
   * @returns {string[]} - The unique extracted links.
   */
  async scrape (url, selector) {
    const html = await this.#getHtml(url)

    const dom = new JSDOM(html)

    return Array.from(dom.window.document.querySelectorAll(selector))
  }

  /**
   * Gets the HTML content of a given URL.
   *
   * @param {string} url - The URL to scrape.
   * @returns {string} - The HTML content of the URL.
   */
  async #getHtml (url) {
    const response = await fetch(url)

    if (!response.ok) {
      throw new Error(`Failed to fetch page: ${response.status}`)
    }
    return response.text()
  }
}
