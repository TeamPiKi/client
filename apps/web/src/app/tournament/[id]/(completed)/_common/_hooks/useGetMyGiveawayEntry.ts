import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/consts/queryKeys';

import { getMyGiveawayEntry } from '../_apis/getMyGiveawayEntry';

export const useGetMyGiveawayEntry = () => {
  const { data: myGiveawayEntryData, isError: isMyGiveawayEntryError } = useQuery({
    queryKey: QUERY_KEYS.GIVEAWAY.MY_ENTRY,
    queryFn: getMyGiveawayEntry,
  });

  return { myGiveawayEntryData, isMyGiveawayEntryError };
};
