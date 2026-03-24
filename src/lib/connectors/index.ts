import { SnsConnector } from "./base";
import { MockConnector } from "./mock";
import { Provider } from "@/types";

// Registry of connectors. MVP: all use MockConnector.
// Set canPublish=false for SNS without real API integration.
class DraftOnlyConnector extends MockConnector {
  capabilities() {
    return { canPublish: false, canSchedule: false };
  }
}

export function getConnector(provider: Provider): SnsConnector {
  switch (provider) {
    case "x":
      // MVP: use mock. Replace with real XConnector when ready.
      return new MockConnector("x");
    case "instagram":
      return new DraftOnlyConnector("instagram");
    case "tiktok":
      return new DraftOnlyConnector("tiktok");
    case "linkedin":
      return new DraftOnlyConnector("linkedin");
    default:
      return new DraftOnlyConnector(provider);
  }
}
