import { createDataSDK } from "@salesforce/platform-sdk";
import { handleApiResponse } from "../features/authentication/utils/helpers";

type ApexRestOptions = {
    method?: "GET" | "POST" | "PUT" | "DELETE";
    body?: unknown;
}

export async function callApexRest<T>(
    path: string,
    options: ApexRestOptions = {},
    fallbackError = "An unknown error occurred",
): Promise<T> {
    try {
        const sdk = await createDataSDK();
        const response = await sdk.fetch!(`/services/apexrest${path}`, {
            method: options.method ?? "POST",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
            },
            body: options.body != null ? JSON.stringify(options.body) : undefined,
        });
        const result = await handleApiResponse<unknown>(response);
        // Apex가 JSON.serialize(String) 반환하는 경우
        return typeof result === "string" ? JSON.parse(result) : (result as T);
    } catch (error) {
        throw new Error(error instanceof Error ? error.message : fallbackError);
    }
}
