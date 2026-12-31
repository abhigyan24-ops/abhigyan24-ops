import { valley } from "./valley.js";
import { casenexus, hunch, metgo, orchestrator } from "./places.js";

/** Every picture on the page, by the name in its address. */
export default {
  valley: (m, months) => valley(m, months),
  "valley-phone": (m, months) => valley(m, months, true),
  orchestrator, metgo, casenexus, hunch,
};
