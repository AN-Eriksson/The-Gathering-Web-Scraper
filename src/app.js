/**
 * The starting point of the application.
 *
 * @author Andreas Eriksson <ae225ak@student.lnu.se>
 * @version 1.0.0
 */

import { Application } from './application.js'

try {
  // The URL to scrape.
  const url = 'https://courselab.lnu.se/scraper-site-1/'

  // Run the application.
  const application = new Application(url)
  await application.run()
} catch (error) {
  console.error(error.message)
}
