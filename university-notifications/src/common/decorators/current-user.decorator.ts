import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Extracts the authenticated user (attached by JwtAuthGuard/JwtStrategy)
 * from the request.
 *
 * Usage:
 *   @CurrentUser() user: UserEntity            -> full user object
 *   @CurrentUser('id') userId: string          -> just the id field
 */
export const CurrentUser = createParamDecorator(
  (field: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;
    return field ? user?.[field] : user;
  },
);
