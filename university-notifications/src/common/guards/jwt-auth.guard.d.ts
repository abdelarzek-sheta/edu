import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
declare const JwtAuthGuard_base: import("@nestjs/passport").Type<import("@nestjs/passport").IAuthGuard>;
/**
 * Standard JWT guard used across the API.
 * Validates the `Authorization: Bearer <token>` header via the
 * `jwt` Passport strategy registered in the Auth module.
 *
 * Routes can opt out using the @Public() decorator.
 */
export declare class JwtAuthGuard extends JwtAuthGuard_base {
    private readonly reflector;
    constructor(reflector: Reflector);
    canActivate(context: ExecutionContext): boolean | Promise<boolean> | import("rxjs").Observable<boolean>;
}
export {};
//# sourceMappingURL=jwt-auth.guard.d.ts.map