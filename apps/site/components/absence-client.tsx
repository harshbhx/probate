'use client';
import { Certificate, usePath } from './absence';

export function NotFoundCard() {
  return <Certificate path={usePath()} />;
}
