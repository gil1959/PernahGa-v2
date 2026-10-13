import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getUserFromSession } from '@/lib/auth';
import bcrypt from 'bcryptjs';

export async function PUT(req: Request, context: any) {
  try {
    const sessionUser = await getUserFromSession();
    if (!sessionUser || sessionUser.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await context.params;
    const { name, email, password, phone, role, businessName, plan, emailVerified } = await req.json();

    const dataToUpdate: any = {
      name,
      email,
      phone,
      role,
      emailVerified,
      business: {
        update: {
          name: businessName,
          plan
        }
      }
    };

    // Update password only if provided
    if (password && password.trim() !== '') {
      const salt = await bcrypt.genSalt(10);
      dataToUpdate.passwordHash = await bcrypt.hash(password, salt);
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: dataToUpdate,
      include: { business: true }
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}

export async function DELETE(req: Request, context: any) {
  try {
    const sessionUser = await getUserFromSession();
    if (!sessionUser || sessionUser.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await context.params;
    await prisma.user.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
  }
}
