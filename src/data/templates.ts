import type { CategoryKey } from "@/lib/category-key";

export interface TemplateMetric {
  name: string;
  unit?: string;
  valueType: "NUMBER" | "CURRENCY" | "PERCENTAGE" | "DURATION";
  aggregation: "LATEST" | "SUM";
  goal?: number;
  goalPeriod?: "TOTAL" | "DAILY" | "WEEKLY" | "MONTHLY";
}

export interface DashboardTemplate {
  id: string;
  title: string;
  description: string;
  category: string;
  categorySlug: CategoryKey;
  metrics: TemplateMetric[];
}

export const dashboardTemplates: DashboardTemplate[] = [
  {
    id: "fitness",
    title: "Acompanhamento fitness",
    description: "Passos, peso, calorias, treinos e metas semanais.",
    category: "Fitness",
    categorySlug: "fitness",
    metrics: [
      {
        name: "Passos",
        valueType: "NUMBER",
        aggregation: "SUM",
        goal: 10000,
        goalPeriod: "DAILY",
      },
      {
        name: "Calorias",
        unit: "kcal",
        valueType: "NUMBER",
        aggregation: "LATEST",
      },
      {
        name: "Peso",
        unit: "kg",
        valueType: "NUMBER",
        aggregation: "LATEST",
      },
      {
        name: "Treinos concluídos",
        unit: "treinos",
        valueType: "NUMBER",
        aggregation: "SUM",
        goal: 4,
        goalPeriod: "WEEKLY",
      },
    ],
  },
  {
    id: "finance",
    title: "Orçamento mensal",
    description: "Receitas, despesas, saldo e evolução financeira.",
    category: "Finanças",
    categorySlug: "financas",
    metrics: [
      {
        name: "Receitas",
        valueType: "CURRENCY",
        aggregation: "SUM",
        goal: 5000,
        goalPeriod: "MONTHLY",
      },
      {
        name: "Despesas",
        valueType: "CURRENCY",
        aggregation: "SUM",
      },
      {
        name: "Saldo",
        valueType: "CURRENCY",
        aggregation: "LATEST",
      },
      {
        name: "Taxa de poupança",
        valueType: "PERCENTAGE",
        aggregation: "LATEST",
        goal: 20,
        goalPeriod: "TOTAL",
      },
    ],
  },
  {
    id: "productivity",
    title: "Metas semanais",
    description: "Tarefas, objetivos e acompanhamento de produtividade.",
    category: "Produtividade",
    categorySlug: "produtividade",
    metrics: [
      {
        name: "Tarefas concluídas",
        unit: "tarefas",
        valueType: "NUMBER",
        aggregation: "SUM",
        goal: 20,
        goalPeriod: "WEEKLY",
      },
      {
        name: "Foco profundo",
        unit: "hrs",
        valueType: "DURATION",
        aggregation: "SUM",
        goal: 10,
        goalPeriod: "WEEKLY",
      },
      {
        name: "Hábitos cumpridos",
        valueType: "PERCENTAGE",
        aggregation: "LATEST",
        goal: 80,
        goalPeriod: "TOTAL",
      },
    ],
  },
  {
    id: "study",
    title: "Rotina de estudos",
    description: "Horas estudadas, matérias e progresso semanal.",
    category: "Estudos",
    categorySlug: "estudos",
    metrics: [
      {
        name: "Horas estudadas",
        unit: "hrs",
        valueType: "DURATION",
        aggregation: "SUM",
        goal: 10,
        goalPeriod: "WEEKLY",
      },
      {
        name: "Exercícios resolvidos",
        unit: "exercícios",
        valueType: "NUMBER",
        aggregation: "SUM",
        goal: 50,
        goalPeriod: "WEEKLY",
      },
      {
        name: "Páginas lidas",
        unit: "páginas",
        valueType: "NUMBER",
        aggregation: "SUM",
      },
    ],
  },
];

export function getTemplateById(id: string) {
  return dashboardTemplates.find((template) => template.id === id) ?? null;
}