import { Hono } from 'hono'
import { renderer } from './renderer'

const app = new Hono()

app.use(renderer)

app.get('/', (c) => {
  return c.render(
    <main class="game-wrap">
      <header class="game-header">
        <h1>Mexican Adventure</h1>
        <p>A platformer adventure with three Mexican animal heroes!</p>
      </header>

      <canvas id="game" width="960" height="544" aria-label="Mexican Adventure game screen"></canvas>

      <section class="controls" aria-label="Touch controls">
        <button type="button" data-act="left" class="ctrl-btn" aria-label="Move left">&#9664;</button>
        <button type="button" data-act="right" class="ctrl-btn" aria-label="Move right">&#9654;</button>
        <button type="button" data-act="jump" class="ctrl-btn ctrl-jump" aria-label="Jump">JUMP!</button>
        <button type="button" data-act="fire" class="ctrl-btn ctrl-fire" aria-label="Main action: chomp, icicle or throw">FIRE</button>
        <button type="button" data-act="power" class="ctrl-btn ctrl-power" aria-label="Power: vanish (Fizz)">POWER</button>
      </section>

      <section class="help" aria-label="How to play">
        <h2>How to play</h2>
        <ul>
          <li><strong>Move:</strong> Arrow keys or A / D</li>
          <li><strong>Jump:</strong> Arrow Up, W or Space (hold to jump higher)</li>
          <li><strong>Stomp</strong> the scorpions from above; touching them from the side hurts you</li>
          <li><strong>Hit ? blocks</strong> from below for coins, and <strong>&#9733; blocks</strong> for the Sun power (invincible)</li>
          <li><strong>Left click</strong> (or F / J, or the FIRE button): Rex chomps monsters, Pip shoots an icicle that freezes them and throws the ice cube he carries</li>
          <li><strong>Power</strong> (E / Shift, right click, or the POWER button): Fizz vanishes for 5 seconds (30 second cooldown)</li>
          <li><strong>Heroes:</strong> Fizz the Fox (double jump + vanish), Rex the Dino (super jump + chomp), Pip the Penguin (glide + icicle)</li>
          <li><strong>Pick a hero:</strong> click a card or press 1 / 2 / 3, then Enter or Space</li>
        </ul>
      </section>

      <script src="/static/game.js?v=3"></script>
    </main>
  )
})

export default app
