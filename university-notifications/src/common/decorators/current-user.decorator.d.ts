/**
 * Extracts the authenticated user (attached by JwtAuthGuard/JwtStrategy)
 * from the request.
 *
 * Usage:
 *   @CurrentUser() user: UserEntity            -> full user object
 *   @CurrentUser('id') userId: string          -> just the id field
 */
export declare const CurrentUser: (...dataOrPipes: (string | import("@nestjs/common").PipeTransform<any, any> | import("@nestjs/common").Type<import("@nestjs/common").PipeTransform<any, any>> | undefined)[]) => ParameterDecorator;
//# sourceMappingURL=current-user.decorator.d.ts.map