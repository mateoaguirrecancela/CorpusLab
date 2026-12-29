import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { type ProfileResponse } from '@/modules/auth/types/profile';
import { formatProfileValue } from '@/modules/auth/profile/utils/profileFormatters';

type ProfileUserCardProps = Readonly<{
  profile: ProfileResponse;
  userInitials: string;
}>;

export function ProfileUserCard({ profile, userInitials }: ProfileUserCardProps) {
  const fullName = `${profile.firstName ?? ''} ${profile.lastName ?? ''}`.trim();

  return (
    <div className="flex items-center gap-3.5 pb-2 md:gap-5">
      <Avatar className="size-14 md:size-19">
        <AvatarFallback className="bg-linear-135 from-[#4B3BFF] to-[#C2410C] text-xl text-white md:text-[1.625rem]">
          {userInitials}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0">
        <h2 className="text-2xl leading-tight font-semibold tracking-[-0.035em] wrap-anywhere md:text-[2rem]">
          {formatProfileValue(fullName)}
        </h2>
        <p className="truncate text-[0.9375rem] text-muted-foreground">
          {formatProfileValue(profile.email)}
        </p>
      </div>
    </div>
  );
}
