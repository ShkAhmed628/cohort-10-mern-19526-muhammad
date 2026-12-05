import { ApiError } from '../utils/ApiError.js';
export const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse({
    body: req.body,
    query: req.query,
    params: req.params,
  });
  if (!result.success)
    return next(
      new ApiError(
        422,
        'Validation failed',
        result.error.issues.map((issue) => ({
          field: issue.path.slice(1).join('.'),
          message: issue.message,
        })),
      ),
    );
  req.validated = result.data;
  next();
};
