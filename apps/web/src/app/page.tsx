import { WEBVIEW_UA_TOKEN } from '@piki/core';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';

import SplashScreen from '@/components/common/splash-screen';
import { ROUTES } from '@/consts/route';
import { getRoleFromToken } from '@/utils/auth';

import SplashRedirect from './_components/SplashRedirect';

async function Page() {
  const userAgent = (await headers()).get('user-agent') ?? '';
  if (userAgent.includes(WEBVIEW_UA_TOKEN)) redirect(ROUTES.LOGIN);

  const accessToken = (await cookies()).get('access_token')?.value;

  return (
    <main>
      <SplashScreen />
      <SplashRedirect isMember={getRoleFromToken(accessToken) === 'MEMBER'} />
    </main>
  );
}

export default Page;
