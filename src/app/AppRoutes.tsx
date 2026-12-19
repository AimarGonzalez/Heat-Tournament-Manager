import { Route, Routes } from 'react-router-dom'
import { AdminPage } from '../modules/admin'
import { ChampionshipDetail, History } from '../modules/history'
import { Home } from '../modules/home'
import { Results } from '../modules/results'
import { Tables } from '../modules/tables'
import { Trophies } from '../modules/trophies'
import { Profile } from '../modules/profile'
import { Confirmation, Registration } from '../modules/registration'
import { Layout } from './Layout'

export const AppRoutes = () => (
  <Routes>
    <Route element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="inscripcion" element={<><Home /><Registration /></>} />
      <Route path="inscripcion/confirmada" element={<><Home /><Confirmation /></>} />
      <Route path="perfil" element={<Profile />} />
      <Route path="mesas" element={<Tables />} />
      <Route path="resultados" element={<Results />} />
      <Route path="trofeos" element={<Trophies />} />
      <Route path="historial" element={<History />} />
      <Route path="historial/:championshipId" element={<ChampionshipDetail />} />
      <Route path="admin" element={<AdminPage />} />
    </Route>
  </Routes>
)
