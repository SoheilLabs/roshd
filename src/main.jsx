import './i18n'
try{document.documentElement.dataset.theme=localStorage.getItem('theme')||'light'}catch{}
import {createRoot} from 'react-dom/client'
import './index.css'
import App from './App'
createRoot(document.getElementById('root')).render(<App/>)
