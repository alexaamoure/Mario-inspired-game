import { jsxRenderer } from 'hono/jsx-renderer'

export const renderer = jsxRenderer(({ children }) => {
  return (
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Mexican Adventure</title>
        <link href="/static/style.css?v=3" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  )
})
