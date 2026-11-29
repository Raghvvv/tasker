import { QUERY_KEYS } from "@/api/utils";
import { API_URL } from "@/config/env";
import { ZHealthResponse } from "@task_app/zod";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

/**
 * Queries the backend's root /status endpoint directly because the backend
 * registers system health routes at /status rather than under /api.
 */
export function useHealthCheck() {
  return useQuery({
    queryKey: QUERY_KEYS.HEALTH,
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/status`, { timeout: 4000 });
      return ZHealthResponse.parse(data);
    },
    refetchInterval: 30_000,
    retry: false,
  });
}
