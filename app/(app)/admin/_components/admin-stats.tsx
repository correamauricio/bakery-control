import {
  IconBuildingStore,
  IconUserOff,
  IconUserShield,
  IconUsers,
} from "@tabler/icons-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { AdminOverviewStats } from "@/services/admin.service";

interface AdminStatsProps {
  stats: AdminOverviewStats;
}

export function AdminStats({ stats }: AdminStatsProps) {
  const cards = [
    {
      title: "Total de usuários",
      value: stats.totalUsers,
      description: "Contas cadastradas na plataforma",
      icon: IconUsers,
    },
    {
      title: "Administradores",
      value: stats.totalAdmins,
      description: "Usuários com acesso total",
      icon: IconUserShield,
    },
    {
      title: "Usuários banidos",
      value: stats.bannedUsers,
      description: "Contas com acesso suspenso",
      icon: IconUserOff,
    },
    {
      title: "Organizações",
      value: stats.totalOrganizations,
      description: `${stats.totalProducts} produtos • ${stats.totalQuotations} orçamentos`,
      icon: IconBuildingStore,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.title} size="sm">
            <CardHeader className="flex flex-row items-center justify-between pb-1">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <Icon className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="flex flex-col gap-0.5">
              <span className="text-2xl font-bold tracking-tight">
                {card.value}
              </span>
              <span className="text-xs text-muted-foreground">
                {card.description}
              </span>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
