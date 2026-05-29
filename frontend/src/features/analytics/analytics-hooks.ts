"use client";

import { useQuery } from "@tanstack/react-query";
import { analyticsService } from "@/lib/services";

export function useMyStats() {
  return useQuery({
    queryKey: ["analytics", "my-stats"],
    queryFn: analyticsService.myStats
  });
}

export function useMyScores() {
  return useQuery({
    queryKey: ["analytics", "my-scores"],
    queryFn: analyticsService.myScores
  });
}
