export type GiveawayStepT = 1 | 2 | 3;

export type GiveawayCaptureT = {
  file: File;
  previewUrl: string;
};

export type GiveawayConsentT = {
  privacyAgreed: boolean;
  marketingAgreed: boolean;
};

export type PostGiveawayEntryRequestT = {
  instagramId: string;
  email: string;
  captureImageKey: string;
} & GiveawayConsentT;

export type PostGiveawayEntryResponseT = {
  instagramId: string;
  email: string;
};
