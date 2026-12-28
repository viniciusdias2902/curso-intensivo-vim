import '@fontsource/iosevka/latin-400.css'
import '@fontsource/iosevka/latin-700.css'
import '../styles/index.css'
import { RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { router } from './router'

createRoot(document.getElementById('app')!).render(<StrictMode><RouterProvider router={router} /></StrictMode>)
