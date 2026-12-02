import { Hono } from 'hono'
import { renderer } from './renderer'

const app = new Hono()

app.use(renderer)

app.get('/', (c) => {
  return c.render(
    <main class="game-wrap">
      <header class="game-header">
        <h1>Aventura Mexicana</h1>
        <p>¡Un juego de plataformas con héroes mexicanos!</p>
      </header>

      <canvas id="game" width="960" height="544" aria-label="Aventura Mexicana game screen"></canvas>

      <section class="controls" aria-label="Touch controls">
        <button type="button" data-act="left" class="ctrl-btn" aria-label="Mover a la izquierda">&#9664;</button>
        <button type="button" data-act="right" class="ctrl-btn" aria-label="Mover a la derecha">&#9654;</button>
        <button type="button" data-act="jump" class="ctrl-btn ctrl-jump" aria-label="Saltar">¡SALTA!</button>
      </section>

      <section class="help" aria-label="Cómo jugar">
        <h2>Cómo jugar</h2>
        <ul>
          <li><strong>Moverse:</strong> flechas o A / D</li>
          <li><strong>Saltar:</strong> flecha arriba, W o Espacio (mantén para saltar más alto)</li>
          <li><strong>Aplasta</strong> a los alacranes desde arriba; si los tocas de lado, te dañan</li>
          <li><strong>Golpea los bloques ¿?</strong> desde abajo para monedas, y los bloques <strong>&#9733;</strong> para el Sol (invencible)</li>
          <li><strong>Héroes:</strong> Lupita la Ajolote (doble salto), Pancho el Armadillo (salto súper), Quetzi el Quetzal (planea manteniendo salto)</li>
          <li><strong>Elegir héroe:</strong> haz clic en una tarjeta o pulsa 1 / 2 / 3, luego Enter o Espacio</li>
        </ul>
      </section>

      <script src="/static/game.js"></script>
    </main>
  )
})

export default app
