import type { CategoryKey } from "@/data/overview-mock";

export interface TemplateMetric {
  name: string;
  unit?: string;
  valueType: "NUMBER" | "CURRENCY" | "PERCENTAGE" | "DURATION";
  goal?: number;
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
      { name: "Passos", valueType: "NUMBER", goal: 10000 },
      { name: "Calorias", unit: "kcal", valueType: "NUMBER" },
      { name: "Peso", unit: "kg", valueType: "NUMBER" },
      { name: "Treinos concluídos", unit: "treinos", valueType: "NUMBER" },
    ],
  },
  {
    id: "finance",
    title: "Orçamento mensal",
    description: "Receitas, despesas, saldo e evolução financeira.",
    category: "Finanças",
    categorySlug: "financas",
    metrics: [
      { name: "Receitas", valueType: "CURRENCY" },
      { name: "Despesas", valueType: "CURRENCY" },
      { name: "Saldo", valueType: "CURRENCY" },
      { name: "Taxa de poupança", valueType: "PERCENTAGE" },
    ],
  },
  {
    id: "productivity",
    title: "Metas semanais",
    description: "Tarefas, objetivos e acompanhamento de produtividade.",
    category: "Produtividade",
    categorySlug: "produtividade",
    metrics: [
      { name: "Tarefas concluídas", unit: "tarefas", valueType: "NUMBER" },
      { name: "Foco profundo", unit: "hrs", valueType: "DURATION" },
      { name: "Hábitos cumpridos", valueType: "PERCENTAGE" },
    ],
  },
  {
    id: "study",
    title: "Rotina de estudos",
    description: "Horas estudadas, matérias e progresso semanal.",
    category: "Estudos",
    categorySlug: "estudos",
    metrics: [
      { name: "Horas estudadas", unit: "hrs", valueType: "DURATION", goal: 2 },
      { name: "Exercícios resolvidos", unit: "exercícios", valueType: "NUMBER" },
      { name: "Páginas lidas", unit: "páginas", valueType: "NUMBER" },
    ],
  },
];

export function getTemplateById(id: string) {
  return dashboardTemplates.find((template) => template.id === id) ?? null;
}