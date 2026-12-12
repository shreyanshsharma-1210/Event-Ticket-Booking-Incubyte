import { ConflictError, UnauthorizedError } from '../../common/errors.js';
import type { LoginInput, RegisterInput } from './auth.validation.js';
import { getJwtConfig, signAuthToken } from './jwt.js';
import { hashPassword, verifyPassword } from './password.js';
import type { SafeUser, UsersRepository } from './users.repository.js';

export class AuthService {
  constructor(private readonly usersRepo: UsersRepository) {}

  async register(input: RegisterInput): Promise<{ user: SafeUser }> {
    const existing = await this.usersRepo.findByEmail(input.email);
    if (existing) {
      throw new ConflictError('An account with this email already exists.', 'EMAIL_ALREADY_EXISTS');
    }

    const passwordHash = await hashPassword(input.password);
    const user = await this.usersRepo.createUser({
      name: input.name,
      email: input.email,
      passwordHash,
    });

    return { user };
  }

  async login(input: LoginInput): Promise<{ token: string; user: SafeUser }> {
    const user = await this.usersRepo.findByEmail(input.email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password.', 'INVALID_CREDENTIALS');
    }

    const valid = await verifyPassword(input.password, user.password_hash);
    if (!valid) {
      throw new UnauthorizedError('Invalid email or password.', 'INVALID_CREDENTIALS');
    }

    const { secret, expiresIn } = getJwtConfig();
    const token = signAuthToken(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
      },
      secret,
      expiresIn,
    );

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }
}
