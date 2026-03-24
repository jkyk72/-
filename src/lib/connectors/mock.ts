import { SnsConnector } from "./base";
import { ConnectorCapabilities, PublishResult } from "@/types";

export class MockConnector implements SnsConnector {
  provider: string;

  constructor(provider: string) {
    this.provider = provider;
  }

  capabilities(): ConnectorCapabilities {
    return { canPublish: true, canSchedule: true };
  }

  async publishPost(params: {
    body: string;
    assets?: string[];
  }): Promise<PublishResult> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    const id = `mock_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    return {
      providerPostId: id,
      providerPostUrl: `https://${this.provider}.example.com/post/${id}`,
    };
  }
}
