import { WEBVIEW_UA_TOKEN } from '@piki/core';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import SplashScreen from '@/components/common/splash-screen';
import { ROUTES } from '@/consts/route';

import SplashRedirect from './_components/SplashRedirect';

async function Page() {
  const userAgent = (await headers()).get('user-agent') ?? '';
  if (userAgent.includes(WEBVIEW_UA_TOKEN)) redirect(ROUTES.LOGIN);

  return (
    <main>
      <SplashScreen />
      <SplashRedirect />
    </main>
  );
}

export default Page;
