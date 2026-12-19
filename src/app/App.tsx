import { HashRouter, Route, Routes } from 'react-router-dom'
import { Home } from './Home'
import { Layout } from './Layout'

export const App = () => (
  <HashRouter>
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
      </Route>
    </Routes>
  </HashRouter>
)
