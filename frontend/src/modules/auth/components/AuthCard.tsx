import { type ReactNode } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

type AuthCardProps = {
  title: string;
  children: ReactNode;
};

export function AuthCard({ title, children }: Readonly<AuthCardProps>) {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <h1 className="text-center text-title">{title}</h1>
      </CardHeader>

      <CardContent>{children}</CardContent>
    </Card>
  );
}
