import {
	createCsrfMiddleware,
	createMiddleware,
	createStart,
} from "@tanstack/react-start";
import { validateProductionEnvironment } from "./server/config.ts";

const csrfMiddleware = createCsrfMiddleware({
	filter: (ctx) => ctx.handlerType === "serverFn",
});

let environmentValidated = false;

const validateEnvironment = createMiddleware().server(({ next }) => {
	if (!environmentValidated) {
		try {
			validateProductionEnvironment();
			environmentValidated = true;
		} catch (error) {
			console.error(error);
			return Response.json(
				{ error: "Server environment is not configured correctly" },
				{ status: 500 },
			);
		}
	}
	return next();
});

export const startInstance = createStart(() => ({
	requestMiddleware: [csrfMiddleware, validateEnvironment],
}));
