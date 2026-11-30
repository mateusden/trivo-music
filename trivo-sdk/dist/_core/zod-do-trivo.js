import { z } from "zod";
if ("document" in globalThis)
    z.config({ jitless: true });
export { z };
