/**
 * The starting point of the application.
 *
 * @author Andreas Eriksson <ae225ak@student.lnu.se>
 * @version 1.0.0
 */

// import { resolve } from 'path'
// import { Application } from './application.js'
import { WebScraper } from './webScraper.js'

// try {
//   // Parse the command-line (skip the first two arguments).
//   const [,, path, ...urls] = process.argv

//   // Get the absolute path to the data source.
//   const dataSource = resolve(process.cwd(), path)

//   // Begin to run the actual application.
//   const application = new Application(dataSource, urls)
//   await application.run()

//   console.log(`Done writing links to '${dataSource}'.`)
// } catch (error) {
//   console.error(error.message)
// }

const url = 'https://courselab.lnu.se/scraper-site-1/'

const webScraper = new WebScraper(url)

const links = await webScraper.extractLinks(url)
console.log(links)

const calendarLink = links[0]

const calendar = await webScraper.extractLinks(calendarLink)
console.log(calendar)
