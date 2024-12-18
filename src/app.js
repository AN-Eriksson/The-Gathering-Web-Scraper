/**
 * The starting point of the application.
 *
 * @author Andreas Eriksson <ae225ak@student.lnu.se>
 * @version 1.0.0
 */

import { Application } from './application.js'

// ADD COMMAND LINE ARGUMENT HANDLING

try {
  console.log('Scraping site 1')
  // The URL to scrape.
  const url1 = 'https://courselab.lnu.se/scraper-site-1/'

  // Run the application.
  const application = new Application(url1)
  await application.run()
} catch (error) {
  console.error(error.message)
}

// try {
//   console.log('Scraping site 2')
//   // The URL to scrape.
//   const url2 = 'https://courselab.lnu.se/scraper-site-2/'

//   // Run the application.
//   const application = new Application(url2)
//   await application.run()
// } catch (error) {
//   console.error(error.message)
// }
