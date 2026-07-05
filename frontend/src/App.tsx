import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AppLayout } from './components/AppLayout'
import { LoginPage } from './features/auth/LoginPage'
import { RegisterPage } from './features/auth/RegisterPage'
import { ForgotPasswordPage } from './features/auth/ForgotPasswordPage'
import { ResetPasswordPage } from './features/auth/ResetPasswordPage'
import { DashboardPage } from './features/dashboard/DashboardPage'
import { ClientsListPage } from './features/clients/ClientsListPage'
import { ClientFormPage } from './features/clients/ClientFormPage'
import { ClientDetailPage } from './features/clients/ClientDetailPage'
import { OpportunitiesListPage } from './features/opportunities/OpportunitiesListPage'
import { OpportunityFormPage } from './features/opportunities/OpportunityFormPage'
import { KanbanBoardPage } from './features/opportunities/KanbanBoardPage'
import { PipelineStagesPage } from './features/pipeline/PipelineStagesPage'
import { InvoicesListPage } from './features/invoices/InvoicesListPage'
import { InvoiceFormPage } from './features/invoices/InvoiceFormPage'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/pipeline" element={<KanbanBoardPage />} />
                <Route path="/pipeline/stages" element={<PipelineStagesPage />} />
                <Route path="/clients" element={<ClientsListPage />} />
                <Route path="/clients/new" element={<ClientFormPage />} />
                <Route path="/clients/:id" element={<ClientDetailPage />} />
                <Route path="/clients/:id/edit" element={<ClientFormPage />} />
                <Route path="/leads" element={<OpportunitiesListPage />} />
                <Route path="/leads/new" element={<OpportunityFormPage />} />
                <Route path="/leads/:id/edit" element={<OpportunityFormPage />} />
                <Route path="/invoices" element={<InvoicesListPage />} />
                <Route path="/invoices/new" element={<InvoiceFormPage />} />
                <Route path="/invoices/:id/edit" element={<InvoiceFormPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </AppLayout>
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}

export default App
