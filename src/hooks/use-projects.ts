"use client";

import { keepPreviousData, queryOptions, useInfiniteQuery, useQuery } from "@tanstack/react-query";

import {
  getPopularProjects,
  getProjectById,
  getProjectRatings,
  getProjectSuggestions,
  getSimilarProjects,
  getTopDiscussions,
  searchProjects,
  type SearchParams,
} from "@/lib/api/projects";

export const PAGE_SIZE = 12;

export const projectKeys = {
  all: ["projects"] as const,
  search: (params: SearchParams) => [...projectKeys.all, "search", params] as const,
  similar: (id: string) => [...projectKeys.all, id, "similar"] as const,
  suggestions: (q: string) => [...projectKeys.all, "suggestions", q.toLowerCase()] as const,
  detail: (id: string) => [...projectKeys.all, id] as const,
  ratings: (id: string) => [...projectKeys.all, id, "ratings"] as const,
  topDiscussions: (id: string) => [...projectKeys.all, id, "top-discussions"] as const,
};

export function useProjectSearch(params: SearchParams, enabled = true) {
  return useInfiniteQuery({
    queryKey: projectKeys.search(params),
    queryFn: ({ pageParam }) => searchProjects({ ...params, page: pageParam, limit: PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: (last) => last.next ?? undefined,
    enabled,
    staleTime: 60 * 1000,
  });
}

export function useProject(id: string, enabled = true) {
  return useQuery({
    queryKey: projectKeys.detail(id),
    queryFn: () => getProjectById(id),
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}

export const projectRatingsQuery = (id: string) =>
  queryOptions({
    queryKey: projectKeys.ratings(id),
    queryFn: () => getProjectRatings(id),
    staleTime: 5 * 60 * 1000,
  });

/** `enabled` lets cards defer the request until they scroll into view. */
export function useProjectRatings(id: string, enabled = true) {
  return useQuery({ ...projectRatingsQuery(id), enabled });
}

export function useTopDiscussions(id: string, enabled = true) {
  return useQuery({
    queryKey: projectKeys.topDiscussions(id),
    queryFn: () => getTopDiscussions(id),
    enabled,
    staleTime: 2 * 60 * 1000,
  });
}

/** The 10 most popular projects (GET popularity/popular?limit=10) for the home "Top 10" strip. */
export function useTopPopularProjects(count = 10) {
  return useQuery({
    queryKey: ["projects", "popular-top", count] as const,
    queryFn: () => getPopularProjects({ limit: count }).then((p) => p.items),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Type-ahead for the search bar. Pass the debounced text; while the next result loads the
 * previous list stays up so the dropdown doesn't flicker. Cached briefly per query.
 */
export function useProjectSuggestions(q: string, enabled = true) {
  const term = q.trim();
  return useQuery({
    queryKey: projectKeys.suggestions(term),
    queryFn: ({ signal }) => getProjectSuggestions(term, signal),
    enabled: enabled && term.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
    retry: false,
  });
}

/** "Similar projects" at the end of a project page; loads once the section is near the screen. */
export function useSimilarProjects(id: string, enabled = true) {
  return useQuery({
    queryKey: projectKeys.similar(id),
    queryFn: () => getSimilarProjects(id, 6),
    enabled,
    staleTime: 10 * 60 * 1000,
  });
}
