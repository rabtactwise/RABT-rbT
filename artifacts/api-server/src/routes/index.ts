import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import providersRouter from "./providers";
import servicesRouter from "./services";
import requestsRouter from "./requests";
import bookingsRouter from "./bookings";
import reviewsRouter from "./reviews";
import messagesRouter from "./messages";
import notificationsRouter from "./notifications";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/users", usersRouter);
router.use("/providers", providersRouter);
router.use("/services", servicesRouter);
router.use("/service-requests", requestsRouter);
router.use("/bookings", bookingsRouter);
router.use("/reviews", reviewsRouter);
router.use("/messages", messagesRouter);
router.use("/notifications", notificationsRouter);
router.use("/admin", usersRouter);
router.use("/admin/providers", providersRouter);

export default router;
