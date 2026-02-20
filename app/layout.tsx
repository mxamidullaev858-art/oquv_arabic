import type { Metadata } from 'next'
import './globals.css'
import 'react-toastify/dist/ReactToastify.css'
import { ThemeProvider } from './theme-provider'
import { ToastContainer } from 'react-toastify'

export const metadata: Metadata = {
  title: 'Tajveed Davomat | Qur\'on Darslari',
  description: 'Tajveed talabalari uchun davomat va xato kuzatish tizimi',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="uz">
      <body>
        <ThemeProvider>
          <nav>
            <h1>📖 Tajveed Davomat Tizimi</h1>
          </nav>
          {children}
          <ToastContainer
            position="bottom-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={true}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
          />
        </ThemeProvider>
      </body>
    </html>
  )
}
