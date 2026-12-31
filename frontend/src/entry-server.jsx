import React from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.jsx'
import { monitor } from './monitorText.js'
import { ui, projects, SITE, LINKEDIN, GITHUB, EMAIL } from './content.js'

export { ui, projects, monitor, SITE, LINKEDIN, GITHUB, EMAIL }
export const render = route => renderToString(<React.StrictMode><App initial={route} /></React.StrictMode>)
