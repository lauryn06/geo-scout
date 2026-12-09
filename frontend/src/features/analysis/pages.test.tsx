import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AnalysisProvider } from './AnalysisContext'
import AnalysisPage from './AnalysisPage'
import TargetsPage from '../targets/TargetsPage'

function wrap(ui: React.ReactNode) {
  render(
    <MemoryRouter>
      <AnalysisProvider>{ui}</AnalysisProvider>
    </MemoryRouter>
  )
}

describe('AnalysisPage', () => {
  it('blocks running until layers and weights are valid', async () => {
    wrap(<AnalysisPage />)
    expect(screen.getByRole('button', { name: 'Run analysis' })).toBeDisabled()

    await userEvent.click(screen.getByLabelText('Provisional layer A'))
    await userEvent.type(screen.getByLabelText('Weight %'), '50')
    expect(screen.getByText(/must total 100%/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Run analysis' })).toBeDisabled()
  })

  it('does not allow selecting an ineligible layer', () => {
    wrap(<AnalysisPage />)
    expect(screen.getByLabelText('Provisional layer C')).toBeDisabled()
  })
})

describe('TargetsPage', () => {
  it('shows an empty state before any run completes', () => {
    wrap(<TargetsPage />)
    expect(screen.getByText('No completed analysis run yet.')).toBeInTheDocument()
  })
})