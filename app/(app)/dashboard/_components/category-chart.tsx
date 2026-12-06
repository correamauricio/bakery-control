"use client";

import Link from "next/link";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { ROUTES } from "@/constants/routes";
import type { DashboardCategoryPoint } from "@/services/dashboard.service";

interface CategoryChartProps {
  data: DashboardCategoryPoint[];
}

const chartConfig = {
  count: {
    label: "Produtos",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

export function CategoryChart({ data }: CategoryChartProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Produtos por categoria</CardTitle>
        <CardDescription>
          Distribuição dos itens cadastrados nas principais categorias da
          padaria.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex min-h-60 flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-6 text-center">
            <p className="text-sm text-muted-foreground">
              Cadastre categorias e produtos para visualizar a distribuição do
              catálogo.
            </p>
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href={ROUTES.products.list} />}
            >
              Cadastrar produtos
            </Button>
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="h-64 w-full">
            <BarChart
              accessibilityLayer
              data={data}
              margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="category"
                tickLine={false}
                tickMargin={8}
                axisLine={false}
                tickFormatter={(value: string) =>
                  value.length > 12 ? `${value.slice(0, 12)}…` : value
                }
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Bar dataKey="count" fill="var(--color-count)" radius={6} />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
