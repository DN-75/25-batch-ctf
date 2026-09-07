import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import SuccessClientView from './SuccessClientView'

export const dynamic = 'force-dynamic'

export default async function SuccessPage() {
  const cookieStore = await cookies()
  const session = cookieStore.get('session')

  if (!session || session.value !== 'valid') {
    redirect('/')
  }

  return <SuccessClientView />
}
