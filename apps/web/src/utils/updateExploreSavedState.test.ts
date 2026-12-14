import type { InfiniteData } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';

import type {
  ExploreDetailViewT,
  ExploreFolderT,
  ExploreItemT,
  ExplorePickCandidatesT,
  ExplorePickDetailT,
  ExploreWishDetailT,
  RecentWishesT,
  WinnerWishT,
} from '@/app/explore/_common/_types/explore';
import type { ApiResponseT } from '@/types/api';

import { updateExploreSavedState } from './updateExploreSavedState';

const SAVED = { isInMyWish: true, savedWishId: 999 };
const UNSAVED = { isInMyWish: false, savedWishId: null };

const item: ExploreItemT = { name: '상품', price: 10000, discountRate: null, imageUrl: null };

const detail: Omit<ExploreDetailViewT, 'isInMyWish' | 'savedWishId'> = {
  item: {
    name: '상품',
    price: 10000,
    originalPrice: null,
    discountRate: null,
    imageUrl: '',
    sourceUrl: null,
  },
  savedCount: 0,
  owner: null,
  folder: null,
  winnerTournament: null,
};

const toInfiniteData = <T>(data: T): InfiniteData<ApiResponseT<T>, string | null> => ({
  pages: [{ data, code: null, pageResponse: { nextCursor: null, hasNext: false } }],
  pageParams: [null],
});

describe('updateExploreSavedState', () => {
  it('1위 목록에서 후보 id 가 같은 카드만 담은 상태로 바꾼다', () => {
    const createWinner = (pickId: number, candidateId: number): WinnerWishT => ({
      pickId,
      candidateId,
      item,
      tournament: { id: 1, title: '토너먼트' },
      ...UNSAVED,
    });
    const data = toInfiniteData([createWinner(1, 10), createWinner(2, 10), createWinner(3, 20)]);

    expect(updateExploreSavedState(data, node => node.candidateId === 10, SAVED)).toEqual(
      toInfiniteData([
        { ...createWinner(1, 10), ...SAVED },
        { ...createWinner(2, 10), ...SAVED },
        createWinner(3, 20),
      ])
    );
  });

  it('방금 담긴 위시 목록에서 위시 id 가 같은 카드만 담은 상태로 바꾼다', () => {
    const createRecent = (wishId: number): RecentWishesT['wishes'][number] => ({
      wishId,
      item,
      savedAt: '2026-12-14T00:00:00Z',
      ...UNSAVED,
    });
    const data = toInfiniteData<RecentWishesT>({
      updatedAt: null,
      wishes: [createRecent(1), createRecent(2)],
    });

    expect(updateExploreSavedState(data, node => node.wishId === 1, SAVED)).toEqual(
      toInfiniteData<RecentWishesT>({
        updatedAt: null,
        wishes: [{ ...createRecent(1), ...SAVED }, createRecent(2)],
      })
    );
  });

  it('1위 후보 목록에서 후보 id 가 같은 후보만 담은 상태로 바꾼다', () => {
    const createCandidate = (
      candidateId: number
    ): ExplorePickCandidatesT['candidates'][number] => ({
      candidateId,
      item,
      isWinner: false,
      ...UNSAVED,
    });
    const data: ExplorePickCandidatesT = {
      pickId: 1,
      tournament: { id: 1, title: '토너먼트' },
      candidates: [createCandidate(10), createCandidate(20)],
    };

    expect(updateExploreSavedState(data, node => node.candidateId === 10, SAVED)).toEqual({
      ...data,
      candidates: [{ ...createCandidate(10), ...SAVED }, createCandidate(20)],
    });
  });

  it('1위 상세에서 후보 id 가 같으면 담은 상태로 바꾼다', () => {
    const data: ExplorePickDetailT = { ...detail, pickId: 1, candidateId: 10, ...UNSAVED };

    expect(updateExploreSavedState(data, node => node.candidateId === 10, SAVED)).toEqual({
      ...data,
      ...SAVED,
    });
  });

  it('탐색 위시 상세에서 위시 id 가 같으면 담은 상태로 바꾼다', () => {
    const data: ExploreWishDetailT = { ...detail, wishId: 1, ...UNSAVED };

    expect(updateExploreSavedState(data, node => node.wishId === 1, SAVED)).toEqual({
      ...data,
      ...SAVED,
    });
  });

  it('공개 폴더에서 지운 내 위시를 담은 카드만 빈 하트로 바꾼다', () => {
    const createFolderWish = (
      wishId: number,
      savedWishId: number | null
    ): ExploreFolderT['wishes'][number] => ({
      wishId,
      item,
      isInMyWish: savedWishId !== null,
      savedWishId,
    });
    const data: ExploreFolderT = {
      folderId: 1,
      name: '폴더',
      wishes: [createFolderWish(1, 100), createFolderWish(2, 200)],
    };

    expect(updateExploreSavedState(data, node => node.savedWishId === 100, UNSAVED)).toEqual({
      ...data,
      wishes: [createFolderWish(1, null), createFolderWish(2, 200)],
    });
  });

  it('볼 수 없는 화면으로 저장된 null 캐시는 그대로 둔다', () => {
    expect(updateExploreSavedState(null, () => true, SAVED)).toBeNull();
  });
});
