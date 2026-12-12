import { CHRISTMAS_EVENT_END_AT } from '@/consts/christmasEvent';

export const getIsChristmasEventOpen = () => Date.now() < CHRISTMAS_EVENT_END_AT.getTime();
