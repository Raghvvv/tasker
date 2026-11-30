import { API_URL } from "@/config/env";
import { useAuth } from "@clerk/clerk-react";
import { apiContract } from "@task_app/openapi/contracts";
import { initClient } from "@ts-rest/core";
import axios, {
  type Method,
  AxiosError,
  isAxiosError,
  type AxiosResponse,
} from "axios";
import { useMemo } from "react";

type Headers = Awaited<
  ReturnType<NonNullable<Parameters<typeof initClient>[1]["api"]>>
>["headers"];

export type TApiClient = ReturnType<typeof useApiClient>;

export const useApiClient = ({ isBlob = false }: { isBlob?: boolean } = {}) => {
  const { getToken } = useAuth();

  return useMemo(
    () =>
      initClient(apiContract, {
        baseUrl: "",
        api: async ({ path, method, headers, body }) => {
          const isFormData =
            typeof FormData !== "undefined" && body instanceof FormData;

          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const makeRequest = async (retryCount = 0): Promise<any> => {
            // Fetch the token per attempt so a 401 retry can pick up a fresh
            // token instead of reusing the expired one.
            // Prefer the "custom" Clerk JWT template if configured; fall back
            // to the default session token. Cover both a rejected template
            // (template does not exist) and a null result.
            const token =
              (await getToken({ template: "custom" }).catch(() => null)) ??
              (await getToken());

            const requestHeaders: Record<string, string> = {
              ...(isFormData ? {} : { "Content-Type": "application/json" }),
              ...headers,
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            };

            // Let Axios + browser generate the multipart boundary for FormData
            if (isFormData) {
              delete requestHeaders["Content-Type"];
              delete requestHeaders["content-type"];
            }

            try {
              const result = await axios.request({
                method: method as Method,
                url: `${API_URL}/api${path}`,
                headers: requestHeaders,
                data: body,
                ...(isBlob ? { responseType: "blob" } : {}),
              });
              return {
                status: result.status,
                body: result.data,
                headers: result.headers as unknown as Headers,
              };
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
            } catch (e: Error | AxiosError | any) {
              if (isAxiosError(e)) {
                const error = e as AxiosError;
                const response = error.response as AxiosResponse;

                // If unauthorized and we haven't retried yet, retry
                if (response?.status === 401 && retryCount < 2) {
                  return makeRequest(retryCount + 1);
                }

                return {
                  status: response?.status || 500,
                  body: response?.data || { message: "Internal server error" },
                  headers: (response?.headers as unknown as Headers) || {},
                };
              }
              throw e;
            }
          };

          return makeRequest();
        },
      }),
    [getToken, isBlob],
  );
};
