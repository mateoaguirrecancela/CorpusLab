import { type ReactNode } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

type AuthCardProps = {
  title: string;
  children: ReactNode;
};

export function AuthCard({ title, children }: Readonly<AuthCardProps>) {
  return (
    <Card className="w-full max-w-lg [--card-spacing:--spacing(6)] sm:[--card-spacing:--spacing(8)]">
      <CardHeader>
        <h1 className="text-center text-title">{title}</h1>
      </CardHeader>

      <CardContent>{children}</CardContent>
    </Card>
  );
}
