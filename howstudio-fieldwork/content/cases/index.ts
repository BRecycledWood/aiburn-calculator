import type { BusinessCase } from "@/lib/types";
import { ridgelineHome } from "./ridgeline-home";
import { northlightPost } from "./northlight-post";
import { cascadeSupply } from "./cascade-supply";
import { bayviewPT, hollisBookkeeping } from "./judgment-cases";

// To add a sample case: create a file in this folder that exports a BusinessCase,
// then add it to this list. The curriculum doesn't need to change.
export const SAMPLE_CASES: BusinessCase[] = [ridgelineHome, northlightPost, cascadeSupply, bayviewPT, hollisBookkeeping];
