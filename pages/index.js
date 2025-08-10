import Head from 'next/head'
import FatLossCalculator from '../components/FatLossCalculator'

export default function Home() {
  return (
    <>
      <Head>
        <title>Fat Loss & Weight and Muscle Gain Calorie Calculator</title>
        <meta name="description" content="Calculate your TDEE and fat loss intake" />
      </Head>
      <main className="min-h-screen bg-gray-50 p-4">
        <FatLossCalculator />
      </main>
    </>
  )
}
