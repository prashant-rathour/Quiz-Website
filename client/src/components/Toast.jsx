import { Toaster } from 'sonner'

export default function Toast() {
  return (
    <Toaster
      theme="dark"
      position="top-right"
      richColors
      toastOptions={{
        style: {
          background: '#1e293b',
          border: '1px solid rgba(148, 163, 184, 0.1)',
          color: '#f8fafc',
          fontFamily: "'Syne', sans-serif",
        },
      }}
    />
  )
}
