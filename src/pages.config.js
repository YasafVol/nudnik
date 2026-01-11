import Dashboard from './pages/Dashboard';
import Calendar from './pages/Calendar';
import Activities from './pages/Activities';
import People from './pages/People';
import Logs from './pages/Logs';
import Stats from './pages/Stats';
import Settings from './pages/Settings';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Dashboard": Dashboard,
    "Calendar": Calendar,
    "Activities": Activities,
    "People": People,
    "Logs": Logs,
    "Stats": Stats,
    "Settings": Settings,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: __Layout,
};