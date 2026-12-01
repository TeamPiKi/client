import { Header } from '@/components/header';
import Spacing from '@/components/spacing';
import { getIsGuest } from '@/utils/auth';

import AccountInfoSection from './_components/AccountInfoSection';
import AppVersionFooter from './_components/AppVersionFooter';
import MypageGuestBanner from './_components/MypageGuestBanner';
import ProfileSection from './_components/ProfileSection';
import ProfileVisibilitySection from './_components/ProfileVisibilitySection';

async function MypagePage() {
  const isGuest = await getIsGuest();

  return (
    <main className="flex h-dvh flex-col bg-bg-layer-basement px-5 pt-padding-top">
      <Header left={<h1 className="heading-1-bold text-text-neutral-primary">마이페이지</h1>} />
      <Spacing size={20} />

      <div className="hide-scrollbar flex flex-1 flex-col overflow-y-auto pb-32">
        {isGuest && (
          <>
            <MypageGuestBanner />
            <Spacing size={20} />
          </>
        )}

        <ProfileSection />

        <Spacing size={32} />

        {!isGuest && (
          <>
            <ProfileVisibilitySection />
            <Spacing size={24} />
          </>
        )}

        <AccountInfoSection />

        <Spacing size={24} />

        <AppVersionFooter />
      </div>
    </main>
  );
}

export default MypagePage;
