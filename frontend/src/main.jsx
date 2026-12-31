import '@fontsource-variable/schibsted-grotesk'
import '@fontsource-variable/jetbrains-mono'
import React from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App.jsx'
import { current, navigate } from './router.js'
import './styles.css'

const root = document.getElementById('root')
const app = <React.StrictMode><App initial={current()} /></React.StrictMode>
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)

// Links from before the pages had their own addresses (#/projects/glossub) still work.
const old = window.location.hash.match(/^#\/projects\/([\w-]+)/)
if (old) navigate({ slug: old[1] }, { replace: true })
