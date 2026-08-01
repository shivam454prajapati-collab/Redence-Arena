import { useQuery } from '@tanstack/react-query';
import * as gamesApi from '../api/gamesApi.js';

export const useHomepageData = () =>
  useQuery({
    queryKey: ['homepage'],
    queryFn: () => gamesApi.getHomepageData().then((r) => r.data.data),
    staleTime: 5 * 60 * 1000,
  });

export const useGames = (params = {}) =>
  useQuery({
    queryKey: ['games', params],
    queryFn: () => gamesApi.getGames(params).then((r) => r.data.data),
    keepPreviousData: true,
  });

export const useGame = (slug) =>
  useQuery({
    queryKey: ['game', slug],
    queryFn: () => gamesApi.getGameBySlug(slug).then((r) => r.data.data),
    enabled: !!slug,
  });

export const useTrending = (limit = 12) =>
  useQuery({
    queryKey: ['trending', limit],
    queryFn: () => gamesApi.getTrending(limit).then((r) => r.data.data.games),
    staleTime: 5 * 60 * 1000,
  });

export const usePopular = (limit = 12) =>
  useQuery({
    queryKey: ['popular', limit],
    queryFn: () => gamesApi.getPopular(limit).then((r) => r.data.data.games),
    staleTime: 5 * 60 * 1000,
  });

export const useNewReleases = (limit = 12) =>
  useQuery({
    queryKey: ['new-releases', limit],
    queryFn: () => gamesApi.getNewReleases(limit).then((r) => r.data.data.games),
    staleTime: 5 * 60 * 1000,
  });

export const useFeatured = () =>
  useQuery({
    queryKey: ['featured'],
    queryFn: () => gamesApi.getFeatured().then((r) => r.data.data.games),
    staleTime: 10 * 60 * 1000,
  });
