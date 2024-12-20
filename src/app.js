/**
 * The starting point of the application.
 *
 * @module src/app
 * @author Andreas Eriksson <ae225ak@student.lnu.se>
 * @version 1.0.0
 */

import { Application } from './application.js'

try {
  // Parse command line argument for URL.
  const url = process.argv[2]
  if (!url) {
    throw new Error('No URL provided')
  }

  // Initialize the application and run it.
  const application = new Application(url)
  await application.run()
} catch (error) {
  console.error(error.message)
}
