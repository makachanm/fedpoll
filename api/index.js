import { AutoRouter, error } from "itty-router";
import { doPoll } from "./poll";

const router = AutoRouter({
  base: "/apiv1",
  catch: (err) => error(err.status ?? 500, { error: err.message ?? "internal error" }),
});

router.post("/poll", doPoll);

export default router;
