import '../styles/global.css';
import { SWRConfig } from 'swr'
import fetcher from '@/lib/fetcher'
import { Toaster } from 'react-hot-toast'
import { useRouter } from 'next/router'
// Switch both to their '/next' entry points once on Next >= 13.3 (they need next/navigation's useParams)
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'

function MyApp({ Component, pageProps }) {
  const router = useRouter();

  return (
    <>
      <SWRConfig value={{ fetcher: fetcher }}>
        <Toaster
          position="top-center"
          reverseOrder={false}
          gutter={8}
          containerClassName=""
          containerStyle={{}}
          toastOptions={{
            // Define default options
            className: '',
            duration: 5000,
            style: {
              background: '#fff',
              color: '#141414',
            },
            // Default options for specific types
            success: {
              duration: 3500,
              iconTheme: {
                primary: 'green',
                secondary: 'white',
              }
            },
          }}
        />
        <Component {...pageProps} />
        <Analytics />
        <SpeedInsights route={router.pathname} />
      </SWRConfig>
    </>
  );
}

export default MyApp;
