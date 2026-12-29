import square from './entries/square.js'
import colors from './entries/colors.js'
import pipes from './entries/pipes.js'
import tracks from './entries/tracks.js'
import races from './entries/races.js'
import wheels from './entries/wheels.js'
import games from './entries/games.js'
import vehicles from './entries/vehicles.js'
import play from './entries/play.js'
import rail from './entries/rail.js'
import projects from './entries/projects.js'

// One record per work, including all source citations and its photo sequence.
// IDs are used by saved links and favorites. Never reuse one for another work.
// book.captions[n] describes thumbs/<id>-p<n+1>.jpg. Only mode "steps"
// represents a build sequence. "views" contains views of a completed model.
// presentation.card selects <id>-card.jpg; position sets the vertical crop.
export const entries = [
  ...square,
  ...colors,
  ...pipes,
  ...tracks,
  ...races,
  ...wheels,
  ...games,
  ...vehicles,
  ...play,
  ...rail,
  ...projects,
]
