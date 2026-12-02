import { Hono } from 'hono'
import { renderer } from './renderer'

const app = new Hono()

app.use(renderer)

app.get('/', (c) => {
  return c.render(
    <main class="game-wrap">
      <header class="game-header">
        <h1>Critter Quest</h1>
        <p>A side-scrolling platformer with three original heroes.</p>
      </header>

      <canvas id="game" width="960" height="544" aria-label="Critter Quest game screen"></canvas>

      <section class="controls" aria-label="Touch controls">
        <button type="button" data-act="left" class="ctrl-btn" aria-label="Move left">&#9664;</button>
        <button type="button" data-act="right" class="ctrl-btn" aria-label="Move right">&#9654;</button>
        <button type="button" data-act="jump" class="ctrl-btn ctrl-jump" aria-label="Jump">JUMP</button>
      </section>

      <section class="help" aria-label="How to play">
        <h2>How to play</h2>
        <ul>
          <li><strong>Move:</strong> Arrow keys or A / D</li>
          <li><strong>Jump:</strong> Arrow Up, W or Space (hold to jump higher)</li>
          <li><strong>Stomp</strong> purple Gloops from above; touching them from the side hurts you</li>
          <li><strong>Hit ? blocks</strong> from below for coins, <strong>&#9733; blocks</strong> for a star (invincible)</li>
          <li><strong>Heroes:</strong> Fizz (double jump), Rex (super jump), Pip (glide while holding jump)</li>
          <li><strong>Pick a hero:</strong> click a card or press 1 / 2 / 3, then Enter or Space</li>
        </ul>
      </section>

      <script src="/static/game.js"></script>
    </main>
  )
})

export default app
