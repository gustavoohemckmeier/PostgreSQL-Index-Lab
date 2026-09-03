export function asyncHandler(controllerAction) {
  return async function handleAsyncRoute(request, response, next) {
    try {
      await controllerAction(request, response, next);
    } catch (error) {
      next(error);
    }
  };
}
