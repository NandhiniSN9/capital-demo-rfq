import { serviceProvider } from '@/services/ServiceProvider.ts'
import { ServiceResultStatusENUM } from '@/types/service/ServiceResultBO.ts'

export async function exportBlackRockLostRfqsCsv(): Promise<void> {
  try {
    const result = await serviceProvider.tradeService.getAllTrades()

    if (result.statusCode !== ServiceResultStatusENUM.OK || !result.data) {
      console.error('Failed to export CSV:', result.message)
      return
    }

    const cutoff = new Date(2026, 1, 26)
    cutoff.setDate(cutoff.getDate() - 5)

    const trades = result.data.filter(
      t => t.counterparty === 'BlackRock' && t.status === 'LOST' && new Date(t.timestamp) >= cutoff
    )

    const headers = ['Trade ID', 'Date', 'Security', 'CUSIP', 'Side', 'Notional', 'Price', 'Spread', 'Spread vs Market', 'Venue', 'Response Time (ms)']
    const rows = trades.map(t => [
      t.tradeId, t.timestamp, t.security, t.cusip, t.side,
      t.notional.toString(), t.price.toString(), t.spread.toFixed(2),
      t.spreadVsMarket.toFixed(2), t.venue, t.responseTimeMs.toString()
    ])

    const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'blackrock-lost-rfqs.csv'
    a.click()
    URL.revokeObjectURL(url)
  } catch (error) {
    console.error('Unexpected error exporting CSV:', error)
  }
}
