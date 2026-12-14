import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard, PassportModule } from '@nestjs/passport';
import { FirebaseAuthStrategy } from './firebase-auth.strategy';

@Global()
@Module({
  imports: [PassportModule.register({ defaultStrategy: 'firebase-jwt' })],
  providers: [
    FirebaseAuthStrategy,
    { provide: APP_GUARD, useClass: AuthGuard() },
  ],
  exports: [PassportModule],
})
export class AuthModule {}
