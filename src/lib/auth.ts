import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

export async function getUserFromSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get('pg_token')?.value;

  if (!token) return null;

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    return decoded; // { userId, role, email }
  } catch (error) {
    return null;
  }
}
