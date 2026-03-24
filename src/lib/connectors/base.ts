import { ConnectorCapabilities, PublishResult } from "@/types";

export interface SnsConnector {
  provider: string;
  capabilities(): ConnectorCapabilities;
  publishPost(params: {
    body: string;
    assets?: string[];
  }): Promise<PublishResult>;
}
